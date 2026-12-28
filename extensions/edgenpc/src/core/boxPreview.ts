// NDa, a design made ready for the Shadow Box (docs/plan.md, "ND's shape"), with no project of the modder's needed: the
// NPC built as Add to Project builds it, its face baked, into a preview project of EDGEnpc's own, and packed as one
// archive the box swaps into the running game. EDGEfab's pattern for its props (its core/boxPreview.ts): one archive
// name for every preview, packed over each time, so previews don't pile up in the game; each character keeps its preview
// project between times. An unchanged design is used as it is, and a change that leaves the face alone (clothes, hair)
// uses the baked face again.

import * as fs from "node:fs";
import * as path from "node:path";
import { createHash } from "node:crypto";
import { dataDir } from "./common/config";
import type { ProjectFolders } from "./common/project";
import { choicesOf, clothesOf, readCharacter, type CharacterGender, type CharacterItem } from "./character";
import { addCharacterToProject } from "./npc";

type Call = (method: string, params: Record<string, unknown>) => Promise<unknown>;

export const PreviewMod = "edgenpc_preview";
/** Preview projects kept: the ones used longest ago go. */
const Keep = 6;
/** Raised when the build changes what it writes, so kept previews are built again. */
const PreviewFormat = 1;

export const previewDir = () => path.join(dataDir(), "preview");

export interface NpcPreview {
  /** The archive to swap in, its full path. */
  archive: string;
  /** The .ent to spawn: its one look is its default. */
  entity: string;
  /** The character's id, for its key in the box. */
  id: string;
  title: string;
  gender: CharacterGender;
  notes: string[];
  /** Nothing had changed: the kept build was used. */
  kept: boolean;
}

interface Built {
  design: string;
  entity: string;
  notes: string[];
}

/** The design in one short string: the same again means the same files. Its name isn't in it, since only the panel shows it. */
export function designKey(item: CharacterItem, version: string, game: { archives?: number; files?: number } = {}): string {
  const sorted = (o: Record<string, unknown>) => Object.entries(o).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
  const design = [PreviewFormat, version, game.archives ?? 0, game.files ?? 0, item.record.gender, sorted(choicesOf(item)), sorted(clothesOf(item))];
  return createHash("sha1").update(JSON.stringify(design)).digest("hex");
}

/** Its name in the game files comes from its id, so a rename on the Desk leaves nothing of the old name behind. */
export const previewName = (id: string) => `p_${id.replace(/[^a-z0-9]/gi, "").slice(0, 12).toLowerCase()}`;

const projectFile = (dir: string) => path.join(dir, `${PreviewMod}.cpmodproj`);

function projectFor(id: string): ProjectFolders {
  const dir = path.join(previewDir(), previewName(id));
  const folders = { dir, name: PreviewMod, archive: path.join(dir, "source", "archive"), raw: path.join(dir, "source", "raw") };
  fs.mkdirSync(folders.archive, { recursive: true });
  fs.mkdirSync(folders.raw, { recursive: true });
  if (!fs.existsSync(projectFile(dir)))
    fs.writeFileSync(projectFile(dir), `<?xml version="1.0" encoding="utf-8"?>\n<CP77Mod xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xmlns:xsd="http://www.w3.org/2001/XMLSchema">\n  <Name>${PreviewMod}</Name>\n  <ModName>${PreviewMod}</ModName>\n  <Version>1.0.0</Version>\n</CP77Mod>\n`);
  return folders;
}

/** Drops the preview projects used longest ago; a folder without EDGEnpc's own project file is never touched. */
export function prunePreviews(keep: string): void {
  const dirs = fs
    .readdirSync(previewDir(), { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => path.join(previewDir(), d.name))
    .filter((dir) => fs.existsSync(projectFile(dir)))
    .map((dir) => ({ dir, at: fs.statSync(dir).mtimeMs }))
    .sort((a, b) => b.at - a.at);
  for (const { dir } of dirs.slice(Keep)) if (dir !== keep) fs.rmSync(dir, { recursive: true, force: true });
}

const readJson = <T>(file: string): T | undefined => {
  try {
    return JSON.parse(fs.readFileSync(file, "utf8")) as T;
  } catch {
    return undefined;
  }
};

/** Takes out of a preview's own source\archive what this build didn't write (a makeup part of the design before). */
function dropLeftovers(project: ProjectFolders, files: string[]): void {
  const mine = new Set(files.map((f) => path.join(project.dir, f).toLowerCase()));
  for (const e of fs.readdirSync(project.archive, { recursive: true, withFileTypes: true })) {
    const file = path.join(e.parentPath, e.name);
    if (e.isFile() && !mine.has(file.toLowerCase())) fs.rmSync(file, { force: true });
  }
}

// One build at a time: every preview packs into the same archive.
let line: Promise<unknown> = Promise.resolve();

/** The design built as an NPC and packed for the box, or the kept one when nothing changed. */
export function packNpcPreview(req: { folder: string; call: Call; version: string; log?: (line: string) => void }): Promise<NpcPreview> {
  const run = line.then(() => build(req));
  line = run.catch(() => undefined);
  return run;
}

async function build(req: { folder: string; call: Call; version: string; log?: (line: string) => void }): Promise<NpcPreview> {
  const log = req.log ?? (() => undefined);
  const item = readCharacter(req.folder);
  const game = (await req.call("bridge.info", {}).catch(() => ({}))) as { archives?: number; files?: number };
  const design = designKey(item, req.version, game);
  const project = projectFor(item.asset.id);
  const builtFile = path.join(project.dir, "preview.json");
  const out = path.join(previewDir(), "packed");
  const archive = path.join(out, `${PreviewMod}.archive`);
  // Which character and design the one archive holds now.
  const packedFile = path.join(out, "packed.json");
  const same = (b?: { design: string }) => b?.design === design;

  let built = readJson<Built>(builtFile);
  const kept = same(built);
  if (!built || !kept) {
    fs.rmSync(builtFile, { force: true });
    const added = await addCharacterToProject({ folder: req.folder, project, call: req.call, version: req.version, mod: PreviewMod, as: previewName(item.asset.id), work: path.join(project.dir, "work"), keepFace: true, log });
    dropLeftovers(project, added.files);
    built = { design, entity: added.names.ent, notes: added.notes };
    fs.writeFileSync(builtFile, JSON.stringify(built, null, 2));
  } else log("Nothing changed since the last time: the kept NPC is used");

  const inArchive = readJson<{ id: string; design: string }>(packedFile);
  if (!(inArchive?.id === item.asset.id && same(inArchive) && fs.existsSync(archive))) {
    log("Packing the preview");
    fs.mkdirSync(out, { recursive: true });
    fs.rmSync(packedFile, { force: true });
    await req.call("project.pack", { dir: project.archive, outDir: out, modName: PreviewMod });
    if (!fs.existsSync(archive)) throw new Error("REDbridge didn't pack the preview.");
    fs.writeFileSync(packedFile, JSON.stringify({ id: item.asset.id, design }));
  }
  fs.utimesSync(project.dir, new Date(), new Date());
  prunePreviews(project.dir);
  return { archive, entity: built.entity, id: item.asset.id, title: item.title, gender: item.record.gender, notes: built.notes, kept };
}
