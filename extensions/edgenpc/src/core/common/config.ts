// Where EDGEnpc keeps its own files. The MCP server cannot read VS Code's settings, so a setting both need lives in a
// small file here. No VS Code imports.

import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";

/** EDGEnpc's own folder: %LOCALAPPDATA%\EDGEnpc on Windows. EDGENPC_DATA for tests. */
export function dataDir(): string {
  if (process.env.EDGENPC_DATA) return process.env.EDGENPC_DATA;
  const base = process.platform === "win32" ? (process.env.LOCALAPPDATA ?? path.join(os.homedir(), "AppData", "Local")) : path.join(os.homedir(), ".cache");
  return path.join(base, "EDGEnpc");
}

/** The Desk: EDGEnpc's own scratch workspace, kept across restarts, where characters wait until they go into a
 *  project or the Library. Its items have the Library's asset shape, so moving one is a copy. */
export function deskDir(): string {
  return path.join(dataDir(), "desk");
}

/** A name as a file or record name: lowercase, letters, digits and _. */
export function slug(words: string, fallback = "character"): string {
  const s = words.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "").slice(0, 40).replace(/_+$/, "");
  return s || fallback;
}

/** Settings the extension and the MCP server share, in EDGEnpc's folder. */
export interface SharedSettings {
  /** The modder's own folder for game paths in the Library, once asked. */
  modder?: string;
}

const settingsFile = () => path.join(dataDir(), "settings.json");

export function readSettings(): SharedSettings {
  try {
    return JSON.parse(fs.readFileSync(settingsFile(), "utf8")) as SharedSettings;
  } catch {
    return {};
  }
}

export function writeSettings(change: Partial<SharedSettings>): SharedSettings {
  const next = { ...readSettings(), ...change };
  fs.mkdirSync(dataDir(), { recursive: true });
  fs.writeFileSync(settingsFile(), JSON.stringify(next, null, 2));
  return next;
}
