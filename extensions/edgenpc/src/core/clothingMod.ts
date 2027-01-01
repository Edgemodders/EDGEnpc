// NMa, Read a clothing mod (docs/plan.md, "Clothes from mods"): an ArchiveXL clothing mod's pieces, colors, slots, sizes
// and body refits, from its download, its folder or EDGEdeck's library. Reads only: the mod is never changed.
//
// Ported in part from CyberTrim by ratstick (https://github.com/ratstick/CyberTrim), with the author's permission: the
// archive index's layout, how a path with {body} and {gender} in it finds its files, one piece per entity, and the
// files a color needs of its meshes. Different here: TweakXL's yaml is read by a yaml parser, so colors written over
// several lines count; the files' own structure is read through REDbridge, so one entity holding several pieces is told
// apart, and so are refits chosen by "body=" and which component asks a mesh for which color.

import { execFile } from "node:child_process";
import { createHash } from "node:crypto";
import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";
import { promisify } from "node:util";
import { parseDocument } from "yaml";
import { dataDir, slug } from "./common/config";
import { BaseSlots, slotOfArea } from "./wardrobe";

type Call = (method: string, params: Record<string, unknown>) => Promise<unknown>;
type Json = any; // eslint-disable-line @typescript-eslint/no-explicit-any

export class ClothingModError extends Error {}

export interface ModColor {
  /** The TweakDB record, such as Items.my_boots_red. */
  record: string;
  /** Its name in the game, when the mod gives one. */
  name?: string;
  /** The color in the mod's own words, such as "red" or "red / gold". */
  label: string;
  appearance: string;
  /** With `files`: every file this color needs, for every body. */
  fileHashes?: string[];
}

export interface ModRefit {
  /** The body as the mod's files name it, such as base_body or ebb. */
  body: string;
  files: number;
  bytes: number;
  /** With `files`, on a piece: every file the piece needs on this body, in every color; base_body's where it has none of its own. */
  fileHashes?: string[];
}

export interface ModPiece {
  name: string;
  /** A Wardrobe slot's id; none when the item's place on the body isn't one of them. */
  slot?: string;
  /** The Equipment-EX slots it asks for. */
  placement: string[];
  entity: string;
  colors: ModColor[];
  refits: ModRefit[];
  files: number;
  /** What its files take in the archives, files shared with other pieces counted too. */
  bytes: number;
  notes: string[];
  /** With `files`: all its files, and those it needs on a body it has no refit for. */
  fileHashes?: string[];
  otherBodyHashes?: string[];
  /** With `files`: something it uses couldn't be read or told, so it may need files of the mod that its lists don't have. */
  unsure?: boolean;
}

/**
 * Which files hang on what, asked for with `readClothingMod(call, sources, { files: true })`. Files are their hashes, in
 * decimal. A file is needed when `always` has it, or when a kept piece has a kept color AND a kept body that both list it
 * (a body the piece has no refit for: its otherBodyHashes). Every other listed file can go; `unplaced` can't be told.
 */
export interface ModFileLists {
  /** Each file's path, where it is known. */
  paths: Record<string, string>;
  /** Needed whatever is worn: what the .xl files name, and what the yaml names outside its clothes (icons, other items). */
  always: string[];
  /** Files nothing here was seen to use, and files without a name that nothing leads to. */
  unplaced: string[];
}

export interface ClothingMod {
  format: typeof Format;
  id: string;
  name: string;
  /** What was read: files and folders. */
  sources: string[];
  /** Their sizes and times when read, to tell a changed mod. */
  stamp: string;
  archives: { name: string; files: number; bytes: number }[];
  pieces: ModPiece[];
  /** Every refit in the mod, over all its pieces. */
  refits: ModRefit[];
  /** Files no piece here uses. Another mod may, and those at the game's own paths replace the game's. */
  unused: { files: number; bytes: number; replacing: number };
  notes: string[];
  lists?: ModFileLists;
}

const Format = 1;

// ---- the archive's index ------------------------------------------------------------------------------------------

/** Each file's hash (decimal) and the bytes it takes in an .archive, from the archive's index alone. */
export function archiveSizes(file: string): Map<string, number> {
  const fd = fs.openSync(file, "r");
  try {
    const read = (at: number, size: number) => {
      const b = Buffer.alloc(size);
      if (fs.readSync(fd, b, 0, size, at) !== size) throw new ClothingModError(`${path.basename(file)} ends too soon: the download may be damaged.`);
      return b;
    };
    const head = read(0, 40);
    if (head.toString("latin1", 0, 4) !== "RDAR") throw new ClothingModError(`${path.basename(file)} is not a game archive.`);
    const index = read(Number(head.readBigUInt64LE(8)), head.readUInt32LE(16));
    const files = index.readUInt32LE(16);
    const segments = index.readUInt32LE(20);
    const firstSegment = 28 + files * 56;
    if (firstSegment + segments * 16 > index.length) throw new ClothingModError(`${path.basename(file)}'s list of files doesn't add up: the download may be damaged.`);
    const sizes = new Map<string, number>();
    for (let i = 0; i < files; i++) {
      const at = 28 + i * 56;
      let bytes = 0;
      for (let s = index.readUInt32LE(at + 20); s < Math.min(index.readUInt32LE(at + 24), segments); s++) bytes += index.readUInt32LE(firstSegment + s * 16 + 8);
      sizes.set(index.readBigUInt64LE(at).toString(), bytes);
    }
    return sizes;
  } finally {
    fs.closeSync(fd);
  }
}

/** The game's hash of a path, in decimal as REDbridge gives it. */
export function pathHash(gamePath: string): string {
  let h = 0xcbf29ce484222325n;
  for (const c of Buffer.from(gamePath.toLowerCase().replace(/\//g, "\\"), "utf8")) h = ((h ^ BigInt(c)) * 0x100000001b3n) & 0xffffffffffffffffn;
  return h.toString();
}

// ---- TweakXL's yaml -------------------------------------------------------------------------------------------------

/** A yaml file as plain maps, lists and strings. Every value stays the text it is: 01 is "01", not 1. */
export function readYaml(text: string): Json {
  const doc = parseDocument(text.replace(/^\uFEFF/, ""), { schema: "failsafe", strict: false, uniqueKeys: false, logLevel: "silent" });
  return doc.toJS({ maxAliasCount: 1000 }) ?? {};
}

const keysIn = (x: Json): string[] => (Array.isArray(x) ? x.flatMap(keysIn) : isMap(x) ? [...Object.keys(x), ...Object.values(x).flatMap(keysIn)] : []);

type Values = Record<string, string>;
const isMap = (x: unknown): x is Record<string, Json> => !!x && typeof x === "object" && !Array.isArray(x);
const listOf = (x: unknown): Json[] => (Array.isArray(x) ? x : x === undefined || x === null || x === "" ? [] : [x]);
/** ${color} and $(color) filled in. */
export const fillIn = (s: string, values: Values) => s.replace(/\$[({]([\w.]+)[)}]/g, (all, key: string) => values[key] ?? all);
const fillAll = (x: Json, values: Values): Json =>
  typeof x === "string" ? fillIn(x, values) : Array.isArray(x) ? x.map((v) => fillAll(v, values)) : isMap(x) ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, fillAll(v, values)])) : x;
const templated = (s: string) => /\$[({]/.test(s);

interface Block {
  record: string;
  map: Record<string, Json>;
  /** One per color; one empty when the block is a single item. */
  instances: Values[];
}

function blocksOf(text: string): Block[] {
  const top = readYaml(text);
  if (!isMap(top)) return [];
  return Object.entries(top)
    .filter((e): e is [string, Record<string, Json>] => isMap(e[1]))
    .map(([record, map]) => {
      const instances = listOf(map.$instances)
        .filter(isMap)
        .map((i) => Object.fromEntries(Object.entries(i).filter(([, v]) => typeof v === "string")) as Values);
      return { record, map, instances: instances.length ? instances : [{}] };
    });
}

// ---- paths with {body} and {gender} in them ---------------------------------------------------------------------------

/** The files an ArchiveXL path such as *mod\{body}\{gender}_boots.mesh stands for, each with its {body} and its other parts. */
export function expandPath(template: string, names: Iterable<string>): { name: string; body?: string; rest: string }[] {
  let body = false;
  const rx = template
    .replace(/^\*/, "")
    .toLowerCase()
    .replace(/\//g, "\\")
    .split(/(\{[^}]*\})/)
    .map((part) => {
      if (part === "{body}") {
        const again = body;
        body = true;
        return again ? "\\k<body>" : "(?<body>[^\\\\]+?)";
      }
      if (part === "{gender}") return "([mw])";
      return part.startsWith("{") ? "([^\\\\]*?)" : part.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    })
    .join("");
  const match = new RegExp(`^${rx}$`);
  const out: { name: string; body?: string; rest: string }[] = [];
  for (const name of names) {
    const m = match.exec(name);
    if (!m) continue;
    const of = m.groups?.body;
    const parts = m.slice(1);
    if (of) parts.splice(parts.indexOf(of), 1);
    out.push({ name, ...(of ? { body: of } : {}), rest: parts.join("|") });
  }
  return out;
}

const FilePath = /^\*?[^\x00-\x1f"<>|]*\\[^\x00-\x1f"<>|]*\.[a-z0-9]{2,14}$/i;

/**
 * Every game path in a piece of WolvenKit JSON, lowercase. A path WolvenKit has only the number of (an .app saves its
 * components' paths so) comes as "#" and the number.
 */
function pathsIn(x: unknown, out = new Set<string>()): Set<string> {
  if (typeof x === "string") {
    if (x.length < 400 && FilePath.test(x)) out.add(x.toLowerCase());
  } else if (Array.isArray(x)) for (const v of x) pathsIn(v, out);
  else if (isMap(x) && x.$type === "ResourcePath" && x.$storage === "uint64") {
    if (x.$value !== "0") out.add(`#${x.$value}`);
  }
  else if (x && typeof x === "object") for (const v of Object.values(x)) pathsIn(v, out);
  return out;
}

/** An appearance's name without its color and conditions: boots_!red and boots_&Male are both boots_. */
const lookKey = (name: string) => name.split(/[!&?]/)[0].toLowerCase();
const bodyIn = (name: string) => /[&?]body=([\w.-]+)/i.exec(name)?.[1].toLowerCase();
const cname = (x: Json): string => (typeof x === "string" ? x : typeof x?.$value === "string" ? x.$value : "");

/** A component's mesh and the mesh appearance it asks for, such as *{variant}; without a mesh, an override of a component's. */
interface Use {
  component: string;
  meshes: string[];
  look: string;
}

interface FileRefs {
  always: Set<string>;
  uses?: Use[];
  /** A root .ent's or an .app's appearances. */
  looks?: { name: string; refs: Set<string>; uses: Use[]; /** The .app's appearance a root .ent's leads to. */ to?: string }[];
  /** A mesh's own paths and each of its appearances', when they can be told apart. */
  mesh?: { fixed: Set<string>; colors: Map<string, Set<string>> };
}

function usesIn(x: Json, out: Use[] = []): Use[] {
  if (Array.isArray(x)) for (const v of x) usesIn(v, out);
  else if (x && typeof x === "object") {
    const look = cname(x.meshAppearance).toLowerCase();
    if (x.meshAppearance !== undefined) {
      const meshes = [...pathsIn(x)].filter((p) => p.startsWith("#") || /\.(mesh|morphtarget)$/.test(p));
      if (meshes.length || (look && look !== "none")) out.push({ component: cname(x.componentName ?? x.name).toLowerCase(), meshes, look });
    }
    for (const v of Object.values(x)) usesIn(v, out);
  }
  return out;
}

/** What each of a mesh's appearances needs by itself. Nothing when that can't be told: then the mesh counts as a whole. */
function meshColors(json: Json): FileRefs["mesh"] {
  const { appearances, localMaterialBuffer, localMaterialInstances, preloadLocalMaterialInstances, externalMaterials, preloadExternalMaterials, ...rest } = json?.Data?.RootChunk ?? {};
  const local = [localMaterialBuffer?.materials, localMaterialInstances, preloadLocalMaterialInstances].map(listOf);
  const outside = [externalMaterials, preloadExternalMaterials].map(listOf);
  const materials = new Map<string, Set<string>>();
  for (const e of listOf(rest.materialEntries)) {
    const held = (Number(e?.isLocalInstance) ? local : outside).map((l) => l[e?.index]).filter((m) => m !== undefined && m !== null);
    const paths = pathsIn(held);
    // ArchiveXL's own material templates, filled in for each color as the game runs, are not told apart.
    if (!held.length || [...paths].some((p) => p.startsWith("*") || p.includes("{"))) return undefined;
    const name = cname(e.name).toLowerCase();
    materials.set(name, new Set([...(materials.get(name) ?? []), ...paths]));
  }
  const spare = new Set(materials.keys());
  const colors = new Map<string, Set<string>>();
  for (const a of listOf(appearances)) {
    const d = a?.Data ?? a;
    const name = cname(d?.name).toLowerCase();
    const chunks = listOf(d?.chunkMaterials).map((c) => cname(c).toLowerCase());
    if (!name || !chunks.length || chunks.some((c) => !materials.has(c))) return undefined;
    const needs = colors.get(name) ?? new Set<string>();
    for (const c of chunks) {
      spare.delete(c);
      for (const p of materials.get(c)!) needs.add(p);
    }
    colors.set(name, needs);
  }
  const fixed = pathsIn({ rest, more: json?.Data?.EmbeddedFiles });
  for (const m of spare) for (const p of materials.get(m)!) fixed.add(p);
  // Anything else the file names, wherever it is, goes with every color.
  const told = new Set([...materials.values()].flatMap((m) => [...m]));
  for (const p of pathsIn(json)) if (!told.has(p)) fixed.add(p);
  return colors.size ? { fixed, colors } : undefined;
}

/** The mesh appearances a name such as *{variant.1}_dark asks for, for an item's appearance such as boots_!red+gold. */
function asksFor(look: string, appearance: string, names: Iterable<string>): string[] {
  if (!look.startsWith("*")) return [...names].filter((n) => n === look);
  const variant = /!([^&?]*)/.exec(appearance.toLowerCase())?.[1] ?? "";
  if (look.includes("{variant") && (!variant || templated(variant))) return [];
  const parts = variant.split("+");
  const plain = (t: string) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const rx = look.slice(1).split(/(\{[^}]*\})/).map((p) => {
    if (!p.startsWith("{")) return plain(p);
    if (p === "{variant}") return plain(variant);
    const n = /^\{variant\.(\d+)\}$/.exec(p);
    const part = n ? parts[Number(n[1]) - 1] : undefined;
    return part === undefined ? ".*" : plain(part);
  });
  const match = new RegExp(`^${rx.join("")}$`);
  return [...names].filter((n) => match.test(n));
}

function refsOf(json: Json, ext: string): FileRefs {
  const root = json?.Data?.RootChunk ?? {};
  if (ext === "mesh") return { always: pathsIn(json), mesh: meshColors(json) };
  if (ext !== "ent" && ext !== "app") return { always: pathsIn(json) };
  const { appearances, ...rest } = root;
  const looks = listOf(appearances).map((a) => {
    const d = a?.Data ?? a;
    const name = cname(d?.name);
    // An entity's look that names none leads to the .app's look of its own name.
    const to = cname(d?.appearanceName);
    return { name, refs: pathsIn(d), uses: usesIn(d), ...(ext === "ent" ? { to: to && to !== "None" ? to : name } : {}) };
  });
  return { always: pathsIn({ rest, more: json?.Data?.EmbeddedFiles }), uses: usesIn(rest), ...(looks.length ? { looks } : {}) };
}

// ---- the mod's files ------------------------------------------------------------------------------------------------

function filesUnder(dir: string, out: string[] = []): string[] {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) filesUnder(p, out);
    else if (e.isFile()) out.push(p);
  }
  return out;
}

const Packed = /\.(zip|7z|rar)$/i;

async function filesOf(source: string, work: string): Promise<string[]> {
  if (!fs.existsSync(source)) throw new ClothingModError(`There is no ${source}.`);
  if (fs.statSync(source).isDirectory()) return filesUnder(source);
  if (/\.archive$/i.test(source)) return [source];
  if (!Packed.test(source)) throw new ClothingModError(`${path.basename(source)} is not a .zip, .7z, .rar or .archive, or a mod's folder.`);
  // Windows' own tar opens all three, and keeps every file under the folder it is given.
  const tar = process.platform === "win32" ? path.join(process.env.SystemRoot ?? "C:\\Windows", "System32", "tar.exe") : "tar";
  fs.mkdirSync(work, { recursive: true });
  try {
    await promisify(execFile)(tar, ["-xf", source, "-C", work], { windowsHide: true, maxBuffer: 1 << 24 });
  } catch {
    throw new ClothingModError(`${path.basename(source)} could not be unpacked. Unpack it yourself and choose the folder.`);
  }
  return filesUnder(work);
}

const stampOf = (sources: string[]) =>
  sources
    .map((s) => {
      const st = fs.statSync(s, { throwIfNoEntry: false });
      return st ? `${st.isDirectory() ? 0 : st.size}:${Math.round(st.mtimeMs)}` : "gone";
    })
    .join("|");

/** The files a piece's textures and meshes hang on; the rest hold no paths worth following. */
const Readable = /\.(ent|app|mesh|morphtarget|mi|mlsetup|mltemplate|remt|mt|inkatlas|csv|effect|particle)$/;

interface Walk {
  files: Set<string>;
  refits: Map<string, Set<string>>;
  notes: Set<string>;
  uses: Use[];
  unsure: boolean;
}

/** The looks a body gets: its own "body=" look where there is one, otherwise the one without. */
function looksOn<T extends { name: string }>(looks: T[], body: string): T[] {
  const groups = new Map<string, T[]>();
  for (const l of looks) {
    const key = l.name.toLowerCase().replace(/[&?]body=[\w.-]+/, "");
    groups.set(key, [...(groups.get(key) ?? []), l]);
  }
  const out = [...groups.values()].flatMap((g) => {
    const own = g.filter((l) => bodyIn(l.name) === body);
    return own.length ? own : g.filter((l) => !bodyIn(l.name));
  });
  return out.length ? out : looks;
}

class ModFiles {
  /** Every file's hash by its path, lowercase. */
  readonly names = new Map<string, string>();
  readonly bytes = new Map<string, number>();
  readonly archives: ClothingMod["archives"] = [];
  private readonly archiveOf = new Map<string, string>();
  private readonly unnamed = new Set<string>();
  /** The mod's files by number, to know one that is only named so. */
  private readonly byHash = new Map<string, string>();
  private readonly refs = new Map<string, FileRefs>();

  constructor(private readonly call: Call, private readonly work: string) {}

  get unnamedCount(): number {
    return this.unnamed.size;
  }

  /** A file's hash; one the mod has without a name goes by "#" and its number. */
  hashOf(name: string): string {
    return name.startsWith("#") ? name.slice(1) : (this.names.get(name) ?? "");
  }

  hashes(names: Iterable<string>): string[] {
    return [...new Set([...names].map((n) => this.hashOf(n)).filter(Boolean))];
  }

  /** Every file in the mod, as a hash. */
  get all(): string[] {
    return [...this.bytes.keys()];
  }

  private readonly found = new Map<string, { name: string; body?: string; rest: string }[]>();
  private foundIn = -1;
  filesAt(p: string): { name: string; body?: string; rest: string }[] {
    if (!p.includes("{") && !p.startsWith("*")) return this.names.has(p) ? [{ name: p, rest: "" }] : [];
    if (this.foundIn !== this.names.size) this.found.clear(); // a file got its name since
    this.foundIn = this.names.size;
    const hits = this.found.get(p) ?? expandPath(p, this.names.keys());
    this.found.set(p, hits);
    return hits;
  }

  async add(archive: string): Promise<void> {
    const sizes = archiveSizes(archive);
    const { items } = (await this.call("archive.openMod", { path: archive })) as { items: { hash: string; name: string }[] };
    for (const i of items) {
      if (/^\d+(\.\w+)?$/.test(i.name)) this.unnamed.add(i.hash);
      else this.name(i.name.toLowerCase(), i.hash);
      this.archiveOf.set(i.hash, archive);
      this.bytes.set(i.hash, (this.bytes.get(i.hash) ?? 0) + (sizes.get(i.hash) ?? 0));
    }
    this.archives.push({ name: path.basename(archive), files: items.length, bytes: fs.statSync(archive).size });
  }

  private name(gamePath: string, hash: string): void {
    this.names.set(gamePath, hash);
    this.byHash.set(hash, gamePath);
  }

  /** Some packers leave the names out: a path met anywhere in the mod gives its file its name back. */
  meet(gamePath: string): void {
    if (!this.unnamed.size || gamePath.includes("{")) return;
    const hash = pathHash(gamePath);
    if (this.unnamed.delete(hash)) this.name(gamePath, hash);
  }

  /** The mod's files as WolvenKit JSON, those not read yet. */
  async json(names: string[]): Promise<Map<string, Json>> {
    const out = new Map<string, Json>();
    const byArchive = new Map<string, { name: string; file: string }[]>();
    for (const name of names) {
      const hash = this.names.get(name);
      const archive = hash && this.archiveOf.get(hash);
      if (!hash || !archive) continue;
      byArchive.set(archive, [...(byArchive.get(archive) ?? []), { name, file: path.join(this.work, `${hash}.bin`) }]);
    }
    for (const [archivePath, list] of byArchive) {
      await this.call("archive.extractFromMod", { archivePath, items: list.map((l) => ({ path: this.names.get(l.name), outFile: l.file })) });
      for (const { name, file } of list) {
        const outFile = `${file}.json`;
        try {
          await this.call("cr2w.fileToJson", { file, outFile });
          out.set(name, JSON.parse(fs.readFileSync(outFile, "utf8")));
        } catch {
          // Said by the piece that needs it (walk).
        }
        fs.rmSync(file, { force: true });
        fs.rmSync(outFile, { force: true });
      }
    }
    return out;
  }

  private async read(names: string[]): Promise<void> {
    const todo = names.filter((n) => !this.refs.has(n) && Readable.test(n));
    for (const [name, json] of await this.json(todo)) {
      const refs = refsOf(json, name.split(".").pop()!);
      for (const p of [...refs.always, ...(refs.looks ?? []).flatMap((l) => [...l.refs])]) this.meet(p);
      this.refs.set(name, refs);
    }
  }

  /**
   * Every file of the mod reached from a root .ent through the looks asked for, and each refit's own. A look that can't
   * be found counts every look, so nothing a piece needs is ever left out. `body`: only what that body needs. `only`: for
   * some meshes, the paths to follow instead of all of theirs.
   */
  async walk(root: string, looks?: string[], { body: on, only }: { body?: string; only?: Map<string, Set<string>> } = {}): Promise<Walk> {
    const uses: Use[] = [];
    let unsure = false;
    const files = new Set<string>();
    const refits = new Map<string, Set<string>>();
    const notes = new Set<string>();
    const lost = new Set<string>();
    const refit = (body: string, name: string) => refits.set(body, (refits.get(body) ?? new Set<string>()).add(name));
    // An .app is read again for each new look it is asked for.
    const asked = new Set<string>();
    let next: { name: string; looks?: string[] }[] = [{ name: root, looks }];
    while (next.length) {
      const now = next.filter((n) => {
        const key = `${n.name}|${(n.looks ?? ["*"]).join("|")}`;
        return this.names.has(n.name) && !asked.has(key) && asked.add(key);
      });
      next = [];
      await this.read(now.map((n) => n.name));
      for (const { name, looks: want } of now) {
        files.add(name);
        const refs = this.refs.get(name);
        if (!refs) {
          if (Readable.test(name)) unsure = true;
          if (Readable.test(name)) notes.add(`${path.win32.basename(name)} couldn't be read, so what it uses isn't counted.`);
          continue;
        }
        const follow = (paths: Iterable<string>, more: { looks?: string[]; body?: string } = {}) => {
          for (const said of paths) {
            const p = said.startsWith("#") ? this.byHash.get(said.slice(1)) : said;
            if (!p) {
              lost.add(said);
              if (this.unnamed.has(said.slice(1))) files.add(said);
              continue;
            }
            let hits = this.filesAt(p);
            if (on !== undefined && hits.some((h) => h.body)) {
              // A body without a file of its own gets base_body's; without that one too, which it gets can't be told.
              hits = hits.filter((h) => {
                const same = hits.filter((x) => x.rest === h.rest);
                const gets = [on, "base_body"].find((b) => same.some((x) => x.body === b));
                return !gets || h.body === gets;
              });
            }
            for (const hit of hits) {
              const body = hit.body ?? more.body;
              if (body && /\.(mesh|morphtarget|ent)$/.test(hit.name)) refit(body, hit.name);
              next.push({ name: hit.name, ...(more.looks && hit.name.endsWith(".app") ? { looks: more.looks } : {}) });
            }
          }
        };
        follow(only?.get(name) ?? refs.always);
        uses.push(...(refs.uses ?? []));
        if (!refs.looks) continue;
        const keys = new Set((want ?? []).map(lookKey));
        const mine = refs.looks.filter((l) => keys.has(lookKey(l.name)));
        if (want && !mine.length) notes.add(`${path.win32.basename(name)} has no look named ${[...keys].join(" or ")}: all its looks are counted.`);
        const worn = mine.length ? mine : refs.looks;
        for (const l of on === undefined ? worn : looksOn(worn, on)) {
          uses.push(...l.uses);
          follow(l.refs, { ...(l.to ? { looks: [l.to] } : {}), body: bodyIn(l.name) });
        }
      }
    }
    if (lost.size) notes.add(`${lost.size} ${lost.size === 1 ? "file" : "files"} it uses can't be told: another mod's, or saved without a name. Its refits and size may be more than shown.`);
    return { files, refits, notes, uses, unsure: unsure || lost.size > 0 };
  }

  /**
   * For an item's appearance, the paths to follow in each mesh it reaches that holds several colors. A mesh is left out of
   * the answer, so counted whole, whenever one of the components using it asks for a color the mesh doesn't have.
   */
  onlyFor({ files, uses }: Walk, appearance: string): Map<string, Set<string>> {
    const users = new Map<string, Use[]>();
    const components = new Set<string>();
    for (const u of uses) {
      if (!u.meshes.length) continue;
      components.add(u.component);
      for (const said of u.meshes) {
        const p = said.startsWith("#") ? this.byHash.get(said.slice(1)) : said;
        for (const { name } of p ? this.filesAt(p) : []) {
          // A morphtarget's look is its mesh's.
          const meshes = name.endsWith(".mesh") ? [name] : [...(this.refs.get(name)?.always ?? [])].flatMap((m) => (m.startsWith("#") ? (this.byHash.get(m.slice(1)) ?? []) : m)).filter((m) => m.endsWith(".mesh"));
          for (const m of meshes) users.set(m, [...(users.get(m) ?? []), u]);
        }
      }
    }
    const overrides = uses.filter((u) => !u.meshes.length);
    const out = new Map<string, Set<string>>();
    for (const mesh of files) {
      const own = users.get(mesh);
      const parts = this.refs.get(mesh)?.mesh;
      if (!own || !parts || parts.colors.size < 2) continue;
      const mine = new Set(own.map((u) => u.component));
      // An override left at "default" hides parts of the mesh and keeps the component's own color, unless the mesh has a
      // look of that name: a published mod's eight colors all have one.
      const asked = new Set([...own, ...overrides.filter((o) => mine.has(o.component) && (o.look !== "default" || parts.colors.has("default")))].map((u) => u.look));
      const kept = new Set<string>();
      let told = true;
      for (const look of asked) {
        const hits = asksFor(look, appearance, parts.colors.keys());
        if (!hits.length) told = false;
        for (const h of hits) kept.add(h);
      }
      if (!told) continue;
      // An override of a component that isn't here could mean any of them.
      for (const o of overrides) if (!components.has(o.component)) for (const h of asksFor(o.look, appearance, parts.colors.keys())) kept.add(h);
      out.set(mesh, new Set([...parts.fixed, ...[...kept].flatMap((k) => [...parts.colors.get(k)!])]));
    }
    return out;
  }

  sizeOf(names: Iterable<string>): number {
    let n = 0;
    for (const name of names) n += this.bytes.get(this.hashOf(name)) ?? 0;
    return n;
  }
}

// ---- reading a mod ------------------------------------------------------------------------------------------------------

/** "Items.my_boots_${color}" → "my boots". */
const recordWords = (record: string) => record.replace(/^\w+\./, "").replace(/\$[({][^)}]*[)}]/g, "").replace(/[_\s]+/g, " ").trim();

/** The words every name begins with: "Night Boots Red" and "Night Boots Blue" → "Night Boots"; night_boots_red's too. */
function sharedWords(names: string[]): string {
  const lists = names.map((n) => (/\s/.test(n) ? n : n.replace(/_+/g, " ").trim()).split(/\s+/));
  const out: string[] = [];
  for (let i = 0; lists.length && lists.every((l) => i < l.length && l[i] === lists[0][i]); i++) out.push(lists[0][i]);
  return out.join(" ").replace(/[\s\-–:,(]+$/, "");
}

const total = (refits: Map<string, Set<string>>, files: ModFiles): ModRefit[] =>
  [...refits].map(([body, names]) => ({ body, files: names.size, bytes: files.sizeOf(names) })).sort((a, b) => Number(b.body === "base_body") - Number(a.body === "base_body") || a.body.localeCompare(b.body));

const Clothing = /^Items\.Generic(\w+)Clothing$/;

/**
 * Reads a clothing mod: `sources` is its download or folder, and any separate refit downloads after it. The game's own
 * records say where an item built on one of them is worn. `files`: with the lists of which files hang on what (ModFileLists).
 */
export async function readClothingMod(call: Call, sources: string[], opts: { log?: (line: string) => void; files?: boolean } = {}): Promise<ClothingMod> {
  if (!sources.length) throw new ClothingModError("Name a mod's file or folder.");
  const from = sources.map((s) => path.resolve(s));
  const work = fs.mkdtempSync(path.join(os.tmpdir(), "edgenpc-mod-"));
  try {
    const all: string[] = [];
    for (const [i, s] of from.entries()) {
      opts.log?.(`Opening ${path.basename(s)}`);
      all.push(...(await filesOf(s, path.join(work, `source${i}`))));
    }
    const archives = all.filter((f) => /\.archive$/i.test(f));
    if (!archives.length) throw new ClothingModError(`${path.basename(from[0])} has no .archive in it: it isn't a mod with clothes.`);
    const files = new ModFiles(call, path.join(work, "read"));
    for (const a of archives) await files.add(a);

    const notes: string[] = [];
    if (all.some((f) => /[\\/]fomod[\\/]/i.test(f))) notes.push("This mod has an installer, so what it installs depends on your choices. Read its installed folder for exactly what you have.");

    const blocks: Block[] = [];
    for (const f of all.filter((x) => /\.ya?ml$/i.test(x) && /tweaks/i.test(x))) {
      try {
        blocks.push(...blocksOf(fs.readFileSync(f, "utf8")));
      } catch (e) {
        notes.push(`${path.basename(f)} couldn't be read: ${e instanceof Error ? e.message.split("\n")[0] : String(e)}`);
      }
    }
    const byRecord = new Map(blocks.map((b) => [b.record.toLowerCase(), b]));
    const inherited = (b: Block, key: string, depth = 0): Json => {
      if (b.map[key] !== undefined) return b.map[key];
      const base = typeof b.map.$base === "string" ? byRecord.get(b.map.$base.toLowerCase()) : undefined;
      return base && base !== b && depth < 12 ? inherited(base, key, depth + 1) : undefined;
    };
    /** Every path a record's yaml names, its own and those it takes over from the mod's other records. */
    const pathsOf = (b: Block, values: Values, depth = 0): Set<string> => {
      const base = typeof b.map.$base === "string" ? byRecord.get(b.map.$base.toLowerCase()) : undefined;
      return new Set([...pathsIn(fillAll(b.map, values)), ...(base && base !== b && depth < 12 ? pathsOf(base, { ...base.instances[0], ...values }, depth + 1) : [])]);
    };
    const gameBase = (b: Block, depth = 0): string | undefined => {
      const base = typeof b.map.$base === "string" ? b.map.$base : undefined;
      const mine = base && byRecord.get(base.toLowerCase());
      return mine && mine !== b && depth < 12 ? gameBase(mine, depth + 1) : base;
    };

    // The .xl files: where the mod's entities and its names in the game are listed.
    const factories = new Map<string, string>();
    const words = new Map<string, string>();
    const named = new Set<string>();
    for (const f of all.filter((x) => /\.xl$/i.test(x))) {
      let xl: Json;
      try {
        xl = readYaml(fs.readFileSync(f, "utf8"));
      } catch {
        notes.push(`${path.basename(f)} couldn't be read.`);
        continue;
      }
      // A path is a key too, where one file is put on others (resource: patch).
      const tables = [...pathsIn([xl, keysIn(xl)])];
      for (const p of tables) named.add(p);
      for (const p of tables) files.meet(p);
      const onscreens = xl?.localization?.onscreens;
      const english = pathsIn(isMap(onscreens) ? (onscreens["en-us"] ?? Object.values(onscreens)[0]) : onscreens);
      for (const [name, json] of await files.json(tables.filter((p) => p.endsWith(".csv") || english.has(p)))) {
        const root = json?.Data?.RootChunk;
        if (name.endsWith(".csv")) {
          const rows: string[][] = root?.compiledData?.length ? root.compiledData : (root?.data ?? []);
          for (const [entity, ent] of rows) if (entity && ent) factories.set(entity.toLowerCase(), ent.toLowerCase());
        } else {
          for (const e of (root?.root?.Data ?? root?.root)?.entries ?? []) {
            const key = cname(e.secondaryKey);
            const word = e.femaleVariant || e.maleVariant;
            if (key && word) words.set(key.toLowerCase(), word);
          }
        }
      }
    }
    for (const p of factories.values()) files.meet(p);

    const areas = new Map<string, Promise<string | undefined>>();
    const gameArea = (record: string) => {
      const kept = areas.get(record);
      if (kept) return kept;
      const asked = call("tweakdb.flat", { path: `${record}.equipArea` }).then((r) => (r as { value?: unknown }).value, () => undefined).then((v) => (typeof v === "string" ? v : undefined));
      areas.set(record, asked);
      return asked;
    };
    const nameOf = async (raw: unknown, values: Values): Promise<string | undefined> => {
      if (typeof raw !== "string" || !raw) return undefined;
      const key = fillIn(raw, values);
      const loc = /^LocKey#(\d+)$/i.exec(key);
      if (!loc) return words.get(key.toLowerCase());
      const said = (await call("loc.get", { keys: [key], language: "en-us", projectDir: null }).catch(() => ({}))) as Record<string, { female?: string; male?: string } | null>;
      return said[key]?.female || said[key]?.male || undefined;
    };

    interface Draft { entity: string; slot?: string; placement: Set<string>; colors: ModColor[]; blocks: Block[] }
    const drafts = new Map<string, Draft>();
    let borrowed = 0;
    for (const b of blocks) {
      const entity = inherited(b, "entityName");
      if (typeof entity !== "string" || !entity) {
        if (/^Items\./i.test(b.record) && inherited(b, "$base")) borrowed++;
        continue;
      }
      const base = gameBase(b);
      const own = inherited(b, "equipArea");
      const area = typeof own === "string" ? own : base ? await gameArea(base) : undefined;
      const slot = area ? slotOfArea(area.replace(/^EquipmentArea\./i, "")) : undefined;
      // A weapon or a piece of cyberware has an entity too.
      if (area && !slot && !(base && Clothing.test(base))) continue;
      const several = b.instances.length > 1 || Object.keys(b.instances[0]).length > 0;
      const key = several ? `block:${b.record}` : `entity:${entity.toLowerCase()}|${slot ?? ""}`;
      const d = drafts.get(key) ?? { entity, slot, placement: new Set<string>(), colors: [], blocks: [] };
      drafts.set(key, d);
      d.blocks.push(b);
      for (const s of listOf(inherited(b, "placementSlots"))) if (typeof s === "string" && s.startsWith("OutfitSlots.")) d.placement.add(s.slice("OutfitSlots.".length));
      for (const values of b.instances) {
        const record = fillIn(b.record, values);
        const name = await nameOf(inherited(b, "displayName"), values);
        const said = Object.entries(values).filter(([k]) => !/icon/i.test(k)).map(([, v]) => v);
        const look = inherited(b, "appearanceName");
        d.colors.push({ record, ...(name ? { name } : {}), label: said.join(" / ") || name || recordWords(record), appearance: typeof look === "string" ? fillIn(look, values) : "" });
      }
    }
    if (!drafts.size) {
      throw new ClothingModError(
        blocks.length
          ? `${path.basename(from[0])} adds no clothes: nothing in its yaml names an entity to wear.`
          : `${path.basename(from[0])} has no TweakXL yaml, so it adds no new clothes. A refit download is read together with its main mod.`,
      );
    }
    if (borrowed) notes.push(`${borrowed} more ${borrowed === 1 ? "item uses" : "items use"} the game's own clothes and ${borrowed === 1 ? "has" : "have"} no files here.`);

    const pieces: ModPiece[] = [];
    const used = new Set<string>();
    const everyRefit = new Map<string, Set<string>>();
    for (const d of drafts.values()) {
      const gameNames = d.colors.map((c) => c.name).filter((n): n is string => !!n);
      const name = (gameNames.length === d.colors.length && sharedWords(gameNames)) || sharedWords([...new Set(d.blocks.map((b) => recordWords(b.record)))]) || recordWords(d.blocks[0].record);
      opts.log?.(`Reading ${name}`);
      const said = new Set<string>();
      const reached = new Set<string>();
      const refits = new Map<string, Set<string>>();
      // An entity's name can hold the color too: each is its own root.
      const roots = new Map<string, Set<string>>();
      const worn: { color: ModColor; entity: string; extra: Set<string> }[] = [];
      for (const b of d.blocks) for (const values of b.instances) {
        const entity = fillIn(d.entity, values);
        const color = d.colors[worn.length];
        roots.set(entity, (roots.get(entity) ?? new Set<string>()).add(color.appearance));
        // The icon's atlas and anything else the yaml names by its path.
        const extra = new Set<string>();
        for (const p of pathsOf(b, values)) {
          files.meet(p);
          if (files.names.has(p)) for (const f of (await files.walk(p)).files) extra.add(f);
        }
        for (const f of extra) reached.add(f);
        worn.push({ color, entity, extra });
      }
      let unsure = false;
      for (const [entity, looks] of roots) {
        const ent = factories.get(entity.toLowerCase());
        if (templated(entity)) said.add(`Its entity ${entity} has a part the yaml doesn't fill in.`);
        else if (!ent) said.add(`Its entity ${entity} isn't listed by this mod: it may need another mod, or it wears the game's own.`);
        else if (!files.names.has(ent)) said.add(`Its entity's file ${ent} isn't in this mod.`);
        else {
          const w = await files.walk(ent, [...looks].filter(Boolean));
          for (const f of w.files) reached.add(f);
          for (const n of w.notes) said.add(n);
          unsure ||= w.unsure;
          for (const [body, names] of w.refits) {
            for (const n of names) {
              refits.set(body, (refits.get(body) ?? new Set<string>()).add(n));
              everyRefit.set(body, (everyRefit.get(body) ?? new Set<string>()).add(n));
            }
          }
        }
      }
      for (const f of reached) used.add(f);
      const piece: ModPiece = {
        name, ...(d.slot ? { slot: d.slot } : {}), placement: [...d.placement], entity: d.entity, colors: d.colors,
        refits: total(refits, files), files: reached.size, bytes: files.sizeOf(reached), notes: [...said],
      };
      pieces.push(piece);
      if (!opts.files) continue;
      for (const { color, entity, extra } of worn) {
        const mine = new Set(extra);
        const ent = factories.get(entity.toLowerCase());
        if (ent && files.names.has(ent)) {
          const looks = [color.appearance].filter(Boolean);
          const only = files.onlyFor(await files.walk(ent, looks), color.appearance);
          for (const f of (await files.walk(ent, looks, { only })).files) mine.add(f);
        }
        color.fileHashes = files.hashes(mine);
      }
      const on = async (body: string) => {
        const mine = new Set(worn.flatMap((w) => [...w.extra]));
        for (const [entity, looks] of roots) {
          const ent = factories.get(entity.toLowerCase());
          if (ent && files.names.has(ent)) for (const f of (await files.walk(ent, [...looks].filter(Boolean), { body })).files) mine.add(f);
        }
        return files.hashes(mine);
      };
      for (const r of piece.refits) r.fileHashes = await on(r.body);
      piece.otherBodyHashes = await on("");
      piece.fileHashes = files.hashes(reached);
      piece.unsure = unsure;
    }

    // What the mod needs whatever is worn. A factory's list of every entity is kept, not followed.
    const always = new Set<string>();
    const keep = async (p: string) => {
      files.meet(p);
      for (const { name } of files.filesAt(p)) for (const f of name.endsWith(".csv") ? [name] : (await files.walk(name)).files) always.add(f);
    };
    for (const p of named) await keep(p);
    const clothes = new Set([...drafts.values()].flatMap((d) => d.blocks));
    for (const b of blocks.filter((x) => !clothes.has(x))) for (const values of b.instances) {
      for (const p of pathsOf(b, values)) await keep(p);
      const entity = inherited(b, "entityName");
      const ent = typeof entity === "string" && factories.get(fillIn(entity, values).toLowerCase());
      if (ent) await keep(ent);
    }
    const order = (s?: string) => { const i = BaseSlots.findIndex((x) => x.id === s); return i < 0 ? BaseSlots.length : i; };
    pieces.sort((a, b) => order(a.slot) - order(b.slot) || a.name.localeCompare(b.name));

    if (files.unnamedCount) notes.push(`${files.unnamedCount} ${files.unnamedCount === 1 ? "file has" : "files have"} no name in the archive, so what ${files.unnamedCount === 1 ? "it is" : "they are"} for can't be told.`);
    const spare = [...files.names.keys()].filter((n) => !used.has(n) && !always.has(n));
    let lists: ModFileLists | undefined;
    if (opts.files) {
      const placed = new Set(files.hashes([...used, ...always]));
      lists = {
        paths: Object.fromEntries([...files.names].map(([n, hash]) => [hash, n])),
        always: files.hashes(always),
        unplaced: files.all.filter((h) => !placed.has(h)),
      };
    }
    return {
      format: Format,
      id: `${slug(path.basename(from[0]).replace(Packed, ""), "mod")}_${createHash("sha256").update(from[0].toLowerCase()).digest("hex").slice(0, 8)}`,
      name: path.basename(from[0]).replace(/\.(zip|7z|rar|archive)$/i, ""),
      sources: from,
      stamp: stampOf(from),
      archives: files.archives,
      pieces,
      refits: total(everyRefit, files),
      unused: { files: spare.length, bytes: files.sizeOf(spare), replacing: spare.filter((n) => /^(base|ep1|engine)\\/.test(n)).length },
      notes,
      ...(lists ? { lists } : {}),
    };
  } finally {
    fs.rmSync(work, { recursive: true, force: true });
  }
}

// ---- the mods kept in the Game Assets view --------------------------------------------------------------------------------

const modsDir = () => path.join(dataDir(), "clothing-mods");
const modFile = (id: string) => path.join(modsDir(), `${id}.json`);

/** Remembers a mod that was read. Only what was read of it: none of its files. */
export function keepClothingMod(mod: ClothingMod): void {
  fs.mkdirSync(modsDir(), { recursive: true });
  fs.writeFileSync(`${modFile(mod.id)}.tmp`, JSON.stringify(mod));
  fs.renameSync(`${modFile(mod.id)}.tmp`, modFile(mod.id));
}

/** The mods read so far, by name. */
export function keptClothingMods(): ClothingMod[] {
  if (!fs.existsSync(modsDir())) return [];
  return fs
    .readdirSync(modsDir())
    .filter((f) => f.endsWith(".json"))
    .flatMap((f) => {
      try {
        const m = JSON.parse(fs.readFileSync(path.join(modsDir(), f), "utf8")) as ClothingMod;
        return m.format === Format ? [m] : [];
      } catch {
        return [];
      }
    })
    .sort((a, b) => a.name.localeCompare(b.name));
}

/** Takes a mod off the list. The mod itself is not touched. */
export function forgetClothingMod(id: string): void {
  if (/^[a-z0-9_]+$/.test(id)) fs.rmSync(modFile(id), { force: true });
}

/** Whether a mod's file or folder changed, or went, since it was read. */
export const clothingModChanged = (mod: ClothingMod): boolean => stampOf(mod.sources) !== mod.stamp;

export const megabytes = (bytes: number) => (bytes >= 1048576 ? `${(bytes / 1048576).toFixed(1)} MB` : `${bytes ? Math.max(1, Math.round(bytes / 1024)) : 0} KB`);
export const slotWords = (slot?: string) => BaseSlots.find((s) => s.id === slot)?.label ?? "Slot not known";

/** A mod as an assistant reads it. */
export function describeClothingMod(mod: ClothingMod): Json {
  return {
    mod: mod.name,
    sources: mod.sources,
    size: megabytes(mod.archives.reduce((n, a) => n + a.bytes, 0)),
    pieces: mod.pieces.map((p) => ({
      piece: p.name,
      slot: slotWords(p.slot),
      ...(p.placement.length ? { equipmentEx: p.placement } : {}),
      colors: p.colors.map((c) => ({ item: c.record, color: c.label, ...(c.name && c.name !== c.label ? { name: c.name } : {}) })),
      refits: p.refits.map((r) => `${r.body} (${r.files} ${r.files === 1 ? "file" : "files"}, ${megabytes(r.bytes)})`),
      size: megabytes(p.bytes),
      ...(p.notes.length ? { notes: p.notes } : {}),
    })),
    refits: mod.refits.map((r) => r.body),
    ...(mod.unused.files ? { unused: `${mod.unused.files} files (${megabytes(mod.unused.bytes)}) no piece here uses; ${mod.unused.replacing} of them at the game's own paths. Another mod may use them.` } : {}),
    ...(mod.notes.length ? { notes: mod.notes } : {}),
  };
}
