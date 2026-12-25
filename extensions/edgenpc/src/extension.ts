// EDGEnpc's VS Code side: the four views (Desk, Project, Library, Game Assets), the Character tab and its commands,
// and the MCP server for assistants. Designing and adding live in core (no VS Code), which the MCP server shares.

import * as fs from "node:fs";
import * as vscode from "vscode";
import { readCreator, readWardrobe, setLibraryRoot, newCharacter, usePreset, CharacterGenders, genderWord, type CharacterGender } from "./core";
import { closeCharactersUnder, openCharacter } from "./characterTab";
import { registerCharacter } from "./register";
import { connectAssistant, installServer, registerWithEditor } from "./mcp";
import { pickProject, quietBridge, revealInProject, withBridge } from "./redcode";
import { DeskView, GameAssetsView, LibraryView, ProjectView, deskFolderOf, gameItemOf, gamePresetOf, libraryFolderOf, projectFileOf, projectRecordOf } from "./views";

declare const __VERSION__: string;

let output: vscode.OutputChannel | undefined;
const log = (line: string) => output?.appendLine(`[${new Date().toLocaleTimeString()}] ${line}`);
const say = (e: unknown) => (e instanceof Error ? e.message : String(e));

export function activate(context: vscode.ExtensionContext): void {
  output = vscode.window.createOutputChannel("EDGEnpc");
  context.subscriptions.push(output);
  log(`EDGEnpc ${__VERSION__}`);

  const desk = new DeskView();
  const project = new ProjectView(context);
  const library = new LibraryView();
  const game = new GameAssetsView();
  context.subscriptions.push(
    vscode.window.createTreeView("edgenpc.desk", { treeDataProvider: desk, showCollapseAll: true }),
    vscode.window.createTreeView("edgenpc.project", { treeDataProvider: project }),
    vscode.window.createTreeView("edgenpc.library", { treeDataProvider: library, showCollapseAll: true }),
    vscode.window.createTreeView("edgenpc.gameAssets", { treeDataProvider: game, showCollapseAll: true }),
  );
  library.refresh();

  const bridged = <T>(title: string, run: Parameters<typeof withBridge<T>>[2]) => withBridge<T>(log, title, run);
  const folderOf = (item: unknown) => deskFolderOf(item) ?? libraryFolderOf(item) ?? (typeof item === "string" ? item : undefined);

  registerCharacter(context, {
    refreshDesk: () => {
      desk.refresh();
      library.refresh();
      game.refresh();
    },
    log,
    folderOf,
    withBridge: bridged,
    quietBridge: () => quietBridge(log),
    pickProject,
  });

  context.subscriptions.push(
    vscode.commands.registerCommand("edgenpc.showLog", () => output?.show()),
    vscode.commands.registerCommand("edgenpc.refresh", () => {
      desk.refresh();
      project.refresh();
      library.refresh();
      game.refresh();
    }),
    vscode.commands.registerCommand("edgenpc.reveal", (item: unknown) => {
      const file = folderOf(item) ?? projectFileOf(item);
      if (file) void vscode.commands.executeCommand("revealFileInOS", vscode.Uri.file(file));
    }),
    vscode.commands.registerCommand("edgenpc.delete", async (item: unknown) => {
      const folder = deskFolderOf(item);
      if (!folder) return;
      const go = await vscode.window.showWarningMessage(`Delete ${(item as { item: { title: string } }).item.title}?`, { modal: true, detail: `Its folder goes, with its design and clothes: ${folder}` }, "Delete");
      if (go !== "Delete") return;
      closeCharactersUnder(folder);
      fs.rmSync(folder, { recursive: true, force: true });
      desk.refresh();
    }),
    vscode.commands.registerCommand("edgenpc.revealInRedcode", async (item: unknown) => {
      const file = projectFileOf(item);
      if (file) await revealInProject(file);
    }),
    vscode.commands.registerCommand("edgenpc.copyRecord", async (item: unknown) => {
      const record = projectRecordOf(item) ?? gameItemOf(item)?.id;
      if (!record) return;
      await vscode.env.clipboard.writeText(record);
      void vscode.window.setStatusBarMessage(`EDGEnpc: copied ${record}`, 4000);
    }),
    vscode.commands.registerCommand("edgenpc.readGame", async (what: "creator" | "wardrobe") => {
      try {
        await bridged(what === "creator" ? "EDGEnpc: reading the game's character creator" : "EDGEnpc: reading the game's clothes", async (call, step) => {
          if (what === "creator") for (const g of CharacterGenders) await readCreator(call, g as CharacterGender, { log: step });
          else await readWardrobe(call, { log: step });
        });
        game.refresh();
        desk.refresh();
      } catch (e) {
        void vscode.window.showErrorMessage(`EDGEnpc: ${say(e)}`);
      }
    }),
    vscode.commands.registerCommand("edgenpc.newFromPreset", async (item: unknown) => {
      const preset = gamePresetOf(item);
      if (!preset) return;
      const name = (await vscode.window.showInputBox({ title: `EDGEnpc: a new character from the ${preset.name} preset`, prompt: "Its name", ignoreFocusOut: true, validateInput: (v) => (v.trim() ? null : "A name, please.") }))?.trim();
      if (!name) return;
      try {
        const made = newCharacter({ name, gender: preset.gender, version: __VERSION__ });
        await bridged(`EDGEnpc: ${name} from the ${preset.name} preset`, (call) => usePreset(call, made.folder, preset.name, __VERSION__));
        log(`New character ${name} (${genderWord(preset.gender).toLowerCase()}) from the ${preset.name} preset`);
        desk.refresh();
        openCharacter(made.folder, { changed: () => desk.refresh(), log, withBridge: bridged, quietBridge: () => quietBridge(log), icon: vscode.Uri.joinPath(context.extensionUri, "images", "icon.png") });
      } catch (e) {
        void vscode.window.showErrorMessage(`EDGEnpc: ${say(e)}`);
      }
    }),
    vscode.commands.registerCommand("edgenpc.library.setRoot", async () => {
      const picked = await vscode.window.showOpenDialog({ title: "The EDGE Library's folder, shared by every EDGE tool", canSelectFolders: true, canSelectFiles: false, openLabel: "Use This Folder" });
      if (!picked?.[0]) return;
      const root = setLibraryRoot(picked[0].fsPath);
      library.refresh();
      void vscode.window.showInformationMessage(`EDGEnpc: the EDGE Library is ${root}, for every EDGE tool.`);
    }),
    vscode.commands.registerCommand("edgenpc.connectAssistant", () => connectAssistant(context, log)),
  );

  installServer(context.extensionPath, log);
  context.subscriptions.push(...registerWithEditor(__VERSION__, log));
}

export function deactivate(): void {
  // Nothing to stop: REDbridge is REDcode's, or started and stopped per call.
}
