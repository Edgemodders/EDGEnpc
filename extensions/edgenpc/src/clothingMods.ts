// Clothes from mods, its commands (docs/plan.md, NMa): Add a Clothing Mod, its refits, read again, off the list. Reading
// is core's (clothingMod.ts), which the MCP server shares; the rows are in Game Assets (views.ts).

import * as fs from "node:fs";
import * as path from "node:path";
import * as vscode from "vscode";
import type { BridgeCall } from "@edgemodders/edgemat-core";
import { forgetClothingMod, keepClothingMod, readClothingMod, type ClothingMod } from "./core";
import { clothingModOf } from "./views";

export interface ClothingModDeps {
  refresh(): void;
  log(line: string): void;
  withBridge<T>(title: string, run: (call: BridgeCall, step: (m: string) => void) => Promise<T>): Promise<T>;
}

const say = (e: unknown) => (e instanceof Error ? e.message : String(e));
const count = (n: number, one: string) => `${n} ${one}${n === 1 ? "" : "s"}`;

export function registerClothingMods(context: vscode.ExtensionContext, deps: ClothingModDeps): void {
  /** Files or a folder; undefined when the modder closes either question. */
  const ask = async (title: string, many: string): Promise<string[] | undefined> => {
    const from = await vscode.window.showQuickPick(
      [
        { label: "$(file-zip) A download", description: ".zip, .7z, .rar or .archive", detail: many, folder: false },
        { label: "$(folder) A folder", description: "an unpacked mod, or one from EDGEdeck's library", folder: true },
      ],
      { title, placeHolder: "Where is it? It is only read, never changed." },
    );
    if (!from) return undefined;
    const picked = await vscode.window.showOpenDialog({
      title, canSelectFolders: from.folder, canSelectFiles: !from.folder, canSelectMany: !from.folder, openLabel: "Read",
      ...(from.folder ? {} : { filters: { "Mods": ["zip", "7z", "rar", "archive"] } }),
    });
    return picked?.length ? picked.map((u) => u.fsPath) : undefined;
  };

  const read = async (sources: string[]): Promise<ClothingMod | undefined> => {
    try {
      const mod = await deps.withBridge(`EDGEnpc: reading ${path.basename(sources[0])}`, (call, step) => readClothingMod(call, sources, { log: step }));
      keepClothingMod(mod);
      deps.log(`Read ${mod.name}: ${count(mod.pieces.length, "piece")}${mod.refits.length ? `, refits ${mod.refits.map((r) => r.body).join(", ")}` : ""}${mod.notes.map((n) => `\n  ${n}`).join("")}`);
      deps.refresh();
      return mod;
    } catch (e) {
      deps.log(`${path.basename(sources[0])}: ${say(e)}`);
      void vscode.window.showErrorMessage(`EDGEnpc: ${say(e)}`);
      return undefined;
    }
  };

  context.subscriptions.push(
    vscode.commands.registerCommand("edgenpc.addClothingMod", async () => {
      let sources = await ask("EDGEnpc: Add a Clothing Mod", "Pick its refit downloads with it, if it has any");
      if (!sources) return;
      if (sources.length > 1) {
        // The dialog doesn't say which was picked first: a refit read as the main mod would find no clothes.
        const main = await vscode.window.showQuickPick(sources.map((file) => ({ label: path.basename(file), file })), { title: "EDGEnpc: Which one is the main mod?", placeHolder: "The others are read as its refits" });
        if (!main) return;
        sources = [main.file, ...sources.filter((s) => s !== main.file)];
      }
      const mod = await read(sources);
      if (mod) void vscode.window.showInformationMessage(`EDGEnpc: ${mod.name} has ${count(mod.pieces.length, "piece")} to wear. See them in Game Assets, under Clothes from mods.`);
    }),
    vscode.commands.registerCommand("edgenpc.addModRefits", async (item: unknown) => {
      const mod = clothingModOf(item);
      if (!mod) return;
      const more = await ask(`EDGEnpc: Refits for ${mod.name}`, "One or more refit downloads");
      const now = more && (await read([...mod.sources, ...more.filter((f) => !mod.sources.includes(f))]));
      if (!now) return;
      const added = now.refits.map((r) => r.body).filter((body) => !mod.refits.some((r) => r.body === body));
      void vscode.window.showInformationMessage(added.length ? `EDGEnpc: ${mod.name} now fits ${added.join(", ")} too.` : `EDGEnpc: no new body for ${mod.name} was found in what you added.`);
    }),
    vscode.commands.registerCommand("edgenpc.readModAgain", async (item: unknown) => {
      const mod = clothingModOf(item);
      if (mod) await read(mod.sources);
    }),
    vscode.commands.registerCommand("edgenpc.revealClothingMod", (item: unknown) => {
      const file = clothingModOf(item)?.sources[0];
      if (!file) return;
      if (fs.existsSync(file)) void vscode.commands.executeCommand("revealFileInOS", vscode.Uri.file(file));
      else void vscode.window.showWarningMessage(`EDGEnpc: ${file} isn't there any more.`);
    }),
    vscode.commands.registerCommand("edgenpc.forgetClothingMod", (item: unknown) => {
      const mod = clothingModOf(item);
      if (!mod) return;
      forgetClothingMod(mod.id);
      deps.refresh();
      void vscode.window.setStatusBarMessage(`EDGEnpc: ${mod.name} is off the list. Its files are where they were.`, 6000);
    }),
  );
}
