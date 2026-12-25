// The EDGE Library, EDGEnpc's part. The rules are EDGEbuilder's, shared by every EDGE tool (draft 8 adds the kind
// `character`): https://edgemodders.github.io/EDGEbuilder/library.html#shared-rules
// One root for every EDGE tool, in %APPDATA%\EDGE\library.json; the folders under it are the modder's. From EDGEfab's
// core/library.ts, the reading half. No VS Code imports: the MCP server uses this too.

import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";

export class LibraryError extends Error {}

/** Where the EDGE tools keep the Library's root: `%APPDATA%\EDGE\library.json`, `{ "root": ... }`. EDGE_LIBRARY_CONFIG for tests. */
export function libraryConfigFile(): string {
  if (process.env.EDGE_LIBRARY_CONFIG) return process.env.EDGE_LIBRARY_CONFIG;
  return path.join(process.env.APPDATA ?? path.join(os.homedir(), "AppData", "Roaming"), "EDGE", "library.json");
}

/** The Library's root, when one is set and its folder is there. */
export function libraryRoot(file = libraryConfigFile()): string | undefined {
  try {
    const root = (JSON.parse(fs.readFileSync(file, "utf8")) as { root?: unknown }).root;
    return typeof root === "string" && root.trim() && fs.existsSync(root.trim()) ? root.trim() : undefined;
  } catch {
    return undefined;
  }
}

/** Makes the root folder and records it for every EDGE tool, keeping any other fields the file has. */
export function setLibraryRoot(root: string, file = libraryConfigFile()): string {
  root = path.resolve(root);
  fs.mkdirSync(root, { recursive: true });
  let data: Record<string, unknown> = {};
  try {
    data = JSON.parse(fs.readFileSync(file, "utf8")) as Record<string, unknown>;
  } catch {
    // The first tool to set it.
  }
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify({ ...data, root }, null, 2));
  return root;
}

export function isInside(child: string, parent: string): boolean {
  const rel = path.relative(path.resolve(parent), path.resolve(child));
  return rel === "" || (!rel.startsWith("..") && !path.isAbsolute(rel));
}

const ItemEnding = /\.(asset|bake)$/i;
const toRel = (root: string, p: string) => path.relative(root, p).split(path.sep).join("/");

/** A folder under the root as the modder typed it, with `/`; throws on what could leave the root. "" is the root. */
export function safeFolder(folder: string | undefined): string {
  const parts = (folder ?? "").split(/[\\/]+/).filter((p) => p !== "");
  for (const p of parts) {
    if (p === "." || p === "..") throw new LibraryError(`A Library folder cannot go through "${p}": ${folder}`);
    if (/[<>:"|?*\u0000-\u001f]/.test(p) || /[. ]$/.test(p)) throw new LibraryError(`Not a folder name: "${p}"`);
    if (ItemEnding.test(p)) throw new LibraryError(`"${p}" is a Library item, not a folder.`);
  }
  return parts.join("/");
}

/** The modder's folders under the root, with `/`, leaving out items and hidden folders. */
export function libraryFolders(root: string, cap = 2000): string[] {
  const found: string[] = [];
  const walk = (dir: string, rel: string, depth: number): void => {
    let entries: fs.Dirent[];
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true });
    } catch {
      return;
    }
    for (const e of entries) {
      if (found.length >= cap) return;
      if (!e.isDirectory() || e.name.startsWith(".") || ItemEnding.test(e.name)) continue;
      const child = rel ? `${rel}/${e.name}` : e.name;
      found.push(child);
      if (depth < 16) walk(path.join(dir, e.name), child, depth + 1);
    }
  };
  walk(root, "", 0);
  return found.sort((a, b) => a.localeCompare(b, undefined, { sensitivity: "base" }));
}

export interface LibraryAsset {
  /** The item's folder. */
  folder: string;
  /** The same, under the root with `/`. */
  rel: string;
  /** The name in its folder name, before `.<kind>.asset`. */
  name: string;
  /** From the folder name, which wins over asset.json. */
  kind: string;
  /** asset.json's name, else the folder's. */
  title: string;
  id?: string;
  version?: number;
}

export interface LibraryFolder {
  /** This folder, under the root with `/`; "" for the root. */
  rel: string;
  folders: { name: string; rel: string }[];
  /** Every tool's asset items in this folder. */
  assets: LibraryAsset[];
}

const AssetName = /^(.+)\.([a-z0-9_]+)\.asset$/i;

export function readAsset(root: string, folder: string): LibraryAsset | undefined {
  const m = AssetName.exec(path.basename(folder));
  if (!m) return undefined;
  let asset: Record<string, unknown> = {};
  try {
    asset = JSON.parse(fs.readFileSync(path.join(folder, "asset.json"), "utf8"));
  } catch {
    // An item with no readable asset.json still shows, by its folder name.
  }
  return {
    folder,
    rel: toRel(root, folder),
    name: m[1],
    kind: m[2].toLowerCase(),
    title: typeof asset.name === "string" && asset.name.trim() ? asset.name : m[1],
    id: typeof asset.id === "string" ? asset.id : undefined,
    version: typeof asset.version === "number" ? asset.version : undefined,
  };
}

/** One folder of the Library: its sub-folders and its asset items (every tool's). */
export function libraryFolder(root: string, rel = ""): LibraryFolder {
  const dir = path.join(root, ...safeFolder(rel).split("/").filter(Boolean));
  const out: LibraryFolder = { rel: safeFolder(rel), folders: [], assets: [] };
  let entries: fs.Dirent[] = [];
  try {
    entries = fs.readdirSync(dir, { withFileTypes: true });
  } catch {
    return out;
  }
  const by = (a: string, b: string) => a.localeCompare(b, undefined, { sensitivity: "base" });
  for (const e of entries.sort((a, b) => by(a.name, b.name))) {
    if (e.name.startsWith(".") || !e.isDirectory()) continue;
    const full = path.join(dir, e.name);
    if (AssetName.test(e.name)) {
      const a = readAsset(root, full);
      if (a) out.assets.push(a);
    } else if (!ItemEnding.test(e.name)) out.folders.push({ name: e.name, rel: out.rel ? `${out.rel}/${e.name}` : e.name });
  }
  return out;
}

/** Every asset item in the Library of one kind (all kinds when none is given). */
export function libraryAssets(root: string, kind?: string, cap = 5000): LibraryAsset[] {
  const out: LibraryAsset[] = [];
  const walk = (dir: string, depth: number): void => {
    let entries: fs.Dirent[];
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true });
    } catch {
      return;
    }
    for (const e of entries) {
      if (out.length >= cap || !e.isDirectory() || e.name.startsWith(".")) continue;
      const full = path.join(dir, e.name);
      if (AssetName.test(e.name)) {
        const a = readAsset(root, full);
        if (a && (!kind || a.kind === kind)) out.push(a);
      } else if (!ItemEnding.test(e.name) && depth < 16) walk(full, depth + 1);
    }
  };
  walk(root, 0);
  return out;
}

export function assetById(root: string, id: string): LibraryAsset | undefined {
  return libraryAssets(root).find((a) => a.id === id);
}
