// A WolvenKit (REDcode) project's folders, and game paths on disk. From EDGEfab's core/addToProject.ts.

import * as fs from "node:fs";
import * as path from "node:path";
import { randomUUID } from "node:crypto";
import { projectAt, type BridgeCall } from "@edgemodders/edgemat-core";
import { slug } from "./config";

type Json = any; // eslint-disable-line @typescript-eslint/no-explicit-any

export interface ProjectFolders {
  /** The project folder (holding the .cpmodproj). */
  dir: string;
  /** Its name, the default mod folder. */
  name: string;
  archive: string;
  raw: string;
}

/** A WolvenKit project's folders, from its folder, its .cpmodproj or its source\archive. */
export function projectFolders(p: string): ProjectFolders | undefined {
  const found = projectAt(p);
  return found ? { dir: found.dir, name: found.name, archive: found.archive, raw: path.join(found.dir, "source", "raw") } : undefined;
}

export const toGame = (...parts: string[]) => parts.join("\\");
export const onDisk = (root: string, gamePath: string) => path.join(root, ...gamePath.split("\\"));

export class GameFileError extends Error {}

/** A game file as WolvenKit JSON, read through REDbridge into `work` and deleted after. */
export async function readGameJson(call: BridgeCall, gamefile: string, work: string): Promise<Json> {
  const out = path.join(work, `${slug(path.basename(gamefile), "file")}_${randomUUID().slice(0, 8)}.json`);
  fs.mkdirSync(work, { recursive: true });
  try {
    await call("cr2w.toJson", { path: gamefile, outFile: out });
  } catch (e) {
    throw new GameFileError(`The game has no ${gamefile} to read (${e instanceof Error ? e.message : String(e)}).`);
  }
  try {
    return JSON.parse(fs.readFileSync(out, "utf8"));
  } finally {
    fs.rmSync(out, { force: true });
  }
}

/** Every handle in a WolvenKit JSON document, by its HandleId. */
export function handlesOf(j: Json): Map<string, Json> {
  const map = new Map<string, Json>();
  const walk = (x: unknown) => {
    if (!x || typeof x !== "object") return;
    const o = x as Json;
    if (o.HandleId != null && o.Data) map.set(String(o.HandleId), o.Data);
    for (const k of Object.keys(o)) walk(o[k]);
  };
  walk(j);
  return map;
}
