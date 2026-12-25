// REDcode for EDGEnpc: its REDbridge (so game files are read through the one bridge REDcode already runs), its open
// project, and its views. Each call checks what this REDcode has (EDGEfab's docs/tools-together.md, rule 2).

import * as vscode from "vscode";
import type { BridgeCall } from "@edgemodders/edgemat-core";
import { callOf, projectFolders, startBridge, type ProjectFolders } from "./core";

export const RedcodeId = "edgemodders.redcode-cyberpunk";

export interface OpenProject {
  name: string;
  dir: string;
  archive: string;
  raw?: string;
}

/** The part of REDcode's API (version 1) EDGEnpc uses. */
export interface REDcodeApi {
  readonly apiVersion: 1;
  bridge(): unknown;
  project?(): OpenProject | undefined;
  onDidChangeProject?: vscode.Event<OpenProject | undefined>;
  revealInProject?(file: string): Promise<boolean>;
}

/** REDcode's API, only when REDcode is already active (activating it here could race its own start). */
export function redcode(): REDcodeApi | undefined {
  const ext = vscode.extensions.getExtension<REDcodeApi>(RedcodeId);
  const api = ext?.isActive ? ext.exports : undefined;
  return api?.apiVersion === 1 ? api : undefined;
}

/** REDcode's API, activating REDcode when it is installed. */
export async function redcodeActivated(): Promise<REDcodeApi | undefined> {
  const ext = vscode.extensions.getExtension<REDcodeApi>(RedcodeId);
  if (!ext) return undefined;
  const api = ext.isActive ? ext.exports : await ext.activate().then((a) => a, () => undefined);
  return api?.apiVersion === 1 ? api : undefined;
}

let noBridge = false;

/** REDcode's running REDbridge, waiting up to 15 s for it once: REDcode starts it as it activates. */
export async function redcodeBridge(log: (line: string) => void): Promise<unknown> {
  const now = redcode()?.bridge();
  const ext = vscode.extensions.getExtension<REDcodeApi>(RedcodeId);
  if (now || !ext || noBridge) return now;
  try {
    if (!ext.isActive) await ext.activate();
    const until = Date.now() + 15000;
    while (!redcode()?.bridge() && Date.now() < until) await new Promise((r) => setTimeout(r, 250));
  } catch (e) {
    log(`REDcode: ${e instanceof Error ? e.message : String(e)}`);
  }
  const bridge = redcode()?.bridge();
  noBridge = !bridge;
  return bridge;
}

/** Runs `run` with REDbridge's call function and a progress line: REDcode's REDbridge when REDcode has one, else one of our own for this run. */
export async function withBridge<T>(log: (line: string) => void, title: string, run: (call: BridgeCall, step: (m: string) => void) => Promise<T>): Promise<T> {
  const shared = await redcodeBridge(log);
  let own: Awaited<ReturnType<typeof startBridge>> | undefined;
  try {
    return await vscode.window.withProgress({ location: vscode.ProgressLocation.Notification, title }, async (progress) => {
      const step = (m: string) => {
        log(m);
        progress.report({ message: m.trim() });
      };
      let call: BridgeCall;
      if (shared) call = callOf(shared);
      else {
        step("Starting REDbridge");
        own = await startBridge(log);
        call = own.call;
      }
      return run(call, step);
    });
  } finally {
    own?.client.stop();
  }
}

/** REDcode's running REDbridge for small reads with no progress note; undefined without one. */
export async function quietBridge(log: (line: string) => void): Promise<BridgeCall | undefined> {
  const shared = await redcodeBridge(log);
  return shared ? callOf(shared) : undefined;
}

/** The project to add to: REDcode's open one, else one the modder picks. */
export async function pickProject(): Promise<ProjectFolders | undefined> {
  const open = redcode()?.project?.();
  const fromRedcode = open ? projectFolders(open.dir) : undefined;
  if (fromRedcode) return fromRedcode;
  const picked = await vscode.window.showOpenDialog({
    title: "Add to which WolvenKit project?",
    openLabel: "Add to This Project",
    filters: { "WolvenKit projects": ["cpmodproj"] },
    canSelectMany: false,
  });
  if (!picked?.[0]) return undefined;
  const p = projectFolders(picked[0].fsPath);
  if (!p) void vscode.window.showErrorMessage(`EDGEnpc: ${picked[0].fsPath} is not a WolvenKit project.`);
  return p;
}

/** Shows a project file in REDcode's Project view when REDcode can, else in the file explorer. */
export async function revealInProject(file: string): Promise<void> {
  const api = redcode();
  const shown = typeof api?.revealInProject === "function" ? await api.revealInProject(file).catch(() => false) : false;
  if (!shown) void vscode.commands.executeCommand("revealFileInOS", vscode.Uri.file(file));
}
