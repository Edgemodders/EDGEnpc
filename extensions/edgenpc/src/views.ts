// EDGEnpc's four side bar views, the EDGE tools' standard set: Desk (characters in progress), Project (the characters
// the open REDcode project holds), Library (character items in the EDGE Library) and Game Assets (the game's own
// character creator presets and clothes, read once and kept). Each row's click opens its editor tab, so there is no
// Properties view: the Character tab is where a character's properties are.

import * as path from "node:path";
import * as vscode from "vscode";
import {
  choicesOf, clothesOf, changedControls, describeCharacter, findItem, keptCreator, keptWardrobe, libraryFolder, libraryRoot, listCharacters,
  projectCharacters, projectFolders, slotItems, BaseSlots, CharacterGenders, genderWord,
  type CharacterGender, type CharacterItem, type LibraryAsset, type ProjectCharacter,
} from "./core";
import { redcode, redcodeActivated } from "./redcode";

type Line = { kind: "line"; label: string; detail?: string; icon: string; tooltip?: string };
const line = (label: string, icon: string, detail?: string, tooltip?: string): Line => ({ kind: "line", label, icon, detail, tooltip });

function lineItem(l: Line): vscode.TreeItem {
  const t = new vscode.TreeItem(l.label, vscode.TreeItemCollapsibleState.None);
  t.description = l.detail;
  t.iconPath = new vscode.ThemeIcon(l.icon);
  t.tooltip = l.tooltip;
  return t;
}

// ---- Desk ---------------------------------------------------------------------------------------------------------

export type DeskNode = { kind: "character"; item: CharacterItem } | Line;

export class DeskView implements vscode.TreeDataProvider<DeskNode> {
  private readonly changed = new vscode.EventEmitter<void>();
  readonly onDidChangeTreeData = this.changed.event;

  refresh(): void {
    this.changed.fire();
  }

  getChildren(node?: DeskNode): DeskNode[] {
    if (!node) return listCharacters().map((item) => ({ kind: "character", item }));
    if (node.kind !== "character") return [];
    const c = node.item;
    const d = describeCharacter(c);
    const kept = choicesOf(c);
    const creator = keptCreator(c.record.gender);
    const changed = creator ? changedControls(creator, kept) : Object.keys(kept).length;
    const clothes = Object.entries(clothesOf(c));
    const w = keptWardrobe();
    const names = clothes.map(([slot, id]) => `${BaseSlots.find((s) => s.id === slot)?.label ?? slot}: ${(w && findItem(w, id)?.name) ?? id}`);
    const lib = (c.asset as { library?: { path: string; version: number } }).library;
    return [
      line(d.doll.body, "person", d.gender, d.doll.plays),
      line(changed ? `Body and Face: ${changed} changed` : "Body and Face: the game's defaults", "smiley"),
      line(clothes.length ? `Wears ${clothes.length} item${clothes.length === 1 ? "" : "s"}` : "No clothes yet", "tag", names.join("; "), names.join("\n") || undefined),
      ...(lib ? [line(`In the Library, version ${lib.version}`, "library", lib.path)] : []),
    ];
  }

  getTreeItem(node: DeskNode): vscode.TreeItem {
    if (node.kind === "line") return lineItem(node);
    const c = node.item;
    const t = new vscode.TreeItem(c.title, vscode.TreeItemCollapsibleState.Collapsed);
    t.description = genderWord(c.record.gender);
    t.iconPath = new vscode.ThemeIcon("person");
    t.tooltip = new vscode.MarkdownString(`**${c.title}**\n\nA character, ${c.record.gender}\n\n${c.folder}`);
    t.contextValue = "character";
    t.command = { command: "edgenpc.openCharacter", title: "Open", arguments: [node] };
    return t;
  }
}

/** A Desk row's character folder. */
export const deskFolderOf = (item: unknown): string | undefined =>
  item && typeof item === "object" && (item as DeskNode).kind === "character" ? (item as { item: CharacterItem }).item.folder : undefined;

// ---- Project ------------------------------------------------------------------------------------------------------

export type ProjectNode = { kind: "projchar"; character: ProjectCharacter } | Line;

export class ProjectView implements vscode.TreeDataProvider<ProjectNode> {
  private readonly changed = new vscode.EventEmitter<void>();
  readonly onDidChangeTreeData = this.changed.event;
  private watcher?: vscode.FileSystemWatcher;

  constructor(context: vscode.ExtensionContext) {
    void redcodeActivated().then((api) => {
      if (api?.onDidChangeProject) context.subscriptions.push(api.onDidChangeProject(() => this.watch()));
      this.watch();
    });
    context.subscriptions.push({ dispose: () => this.watcher?.dispose() });
  }

  private watch(): void {
    this.watcher?.dispose();
    const p = redcode()?.project?.();
    if (p) {
      this.watcher = vscode.workspace.createFileSystemWatcher(new vscode.RelativePattern(p.dir, "source/raw/**/*.edgenpc.json"));
      const fire = () => this.refresh();
      this.watcher.onDidCreate(fire);
      this.watcher.onDidChange(fire);
      this.watcher.onDidDelete(fire);
    }
    void vscode.commands.executeCommand("setContext", "edgenpc.projectState", !p ? "none" : this.rows().length ? "rows" : "empty");
    this.refresh();
  }

  refresh(): void {
    this.changed.fire();
  }

  private rows(): ProjectCharacter[] {
    const open = redcode()?.project?.();
    const p = open ? projectFolders(open.dir) : undefined;
    try {
      return p ? projectCharacters(p) : [];
    } catch {
      return [];
    }
  }

  getChildren(node?: ProjectNode): ProjectNode[] {
    if (node) return [];
    return this.rows().map((character) => ({ kind: "projchar", character }));
  }

  getTreeItem(node: ProjectNode): vscode.TreeItem {
    if (node.kind === "line") return lineItem(node);
    const c = node.character;
    const t = new vscode.TreeItem(c.title, vscode.TreeItemCollapsibleState.None);
    t.description = c.record;
    t.iconPath = new vscode.ThemeIcon("person");
    t.tooltip = new vscode.MarkdownString([`**${c.title}**, an NPC${c.gender ? ` (${c.gender})` : ""}`, `Spawns by: \`${c.record}\``, `Entity: \`${c.ent}\``, `Appearance: \`${c.app}\``, c.baked ? `Face: ${c.baked} parts baked` : ""].filter(Boolean).join("\n\n"));
    t.contextValue = "projchar";
    t.resourceUri = vscode.Uri.file(c.entFile);
    t.command = { command: "edgenpc.revealInRedcode", title: "Reveal in REDcode", arguments: [node] };
    return t;
  }
}

/** The file a Project row stands for. */
export const projectFileOf = (item: unknown): string | undefined =>
  item && typeof item === "object" && (item as ProjectNode).kind === "projchar" ? (item as { character: ProjectCharacter }).character.entFile : undefined;

/** A Project row's record name. */
export const projectRecordOf = (item: unknown): string | undefined =>
  item && typeof item === "object" && (item as ProjectNode).kind === "projchar" ? (item as { character: ProjectCharacter }).character.record : undefined;

// ---- Library ------------------------------------------------------------------------------------------------------

export type LibraryNode = { kind: "folder"; rel: string; name: string } | { kind: "libchar"; asset: LibraryAsset };

export class LibraryView implements vscode.TreeDataProvider<LibraryNode> {
  private readonly changed = new vscode.EventEmitter<void>();
  readonly onDidChangeTreeData = this.changed.event;

  refresh(): void {
    void vscode.commands.executeCommand("setContext", "edgenpc.libraryState", libraryRoot() ? "rows" : "none");
    this.changed.fire();
  }

  getChildren(node?: LibraryNode): LibraryNode[] {
    const root = libraryRoot();
    if (!root || node?.kind === "libchar") return [];
    const f = libraryFolder(root, node?.rel ?? "");
    // Folders, and this tool's own items: characters. Other tools' items show in their own views.
    return [
      ...f.folders.map((x) => ({ kind: "folder" as const, rel: x.rel, name: x.name })),
      ...f.assets.filter((a) => a.kind === "character").map((asset) => ({ kind: "libchar" as const, asset })),
    ];
  }

  getTreeItem(node: LibraryNode): vscode.TreeItem {
    if (node.kind === "folder") {
      const t = new vscode.TreeItem(node.name, vscode.TreeItemCollapsibleState.Collapsed);
      t.iconPath = vscode.ThemeIcon.Folder;
      t.contextValue = "libfolder";
      return t;
    }
    const a = node.asset;
    const t = new vscode.TreeItem(a.title, vscode.TreeItemCollapsibleState.None);
    t.description = a.version ? `version ${a.version}` : undefined;
    t.iconPath = new vscode.ThemeIcon("person");
    t.tooltip = `${a.title}, a character in the Library\n${a.rel}`;
    t.contextValue = "libchar";
    t.resourceUri = vscode.Uri.file(a.folder);
    t.command = { command: "edgenpc.openCharacter", title: "Open", arguments: [a.folder] };
    return t;
  }
}

/** A Library row's folder. */
export const libraryFolderOf = (item: unknown): string | undefined =>
  item && typeof item === "object" && (item as LibraryNode).kind === "libchar" ? (item as { asset: LibraryAsset }).asset.folder : undefined;

// ---- Game Assets --------------------------------------------------------------------------------------------------

export type GameNode =
  | { kind: "group"; group: "presets" | "clothes" }
  | { kind: "gender"; group: "presets"; gender: CharacterGender }
  | { kind: "preset"; gender: CharacterGender; name: string }
  | { kind: "slot"; slot: string; label: string }
  | { kind: "item"; id: string; name: string }
  | { kind: "read"; what: "creator" | "wardrobe" };

export class GameAssetsView implements vscode.TreeDataProvider<GameNode> {
  private readonly changed = new vscode.EventEmitter<void>();
  readonly onDidChangeTreeData = this.changed.event;

  refresh(): void {
    this.changed.fire();
  }

  getChildren(node?: GameNode): GameNode[] {
    if (!node) return [{ kind: "group", group: "presets" }, { kind: "group", group: "clothes" }];
    if (node.kind === "group" && node.group === "presets") return CharacterGenders.map((gender) => ({ kind: "gender", group: "presets", gender }));
    if (node.kind === "gender") {
      const c = keptCreator(node.gender);
      return c ? c.presets.map((p) => ({ kind: "preset", gender: node.gender, name: p.name })) : [{ kind: "read", what: "creator" }];
    }
    if (node.kind === "group" && node.group === "clothes") {
      return keptWardrobe() ? BaseSlots.map((s) => ({ kind: "slot", slot: s.id, label: s.label })) : [{ kind: "read", what: "wardrobe" }];
    }
    if (node.kind === "slot") {
      const w = keptWardrobe();
      return w ? slotItems(w, node.slot).map((i) => ({ kind: "item", id: i.id, name: i.name })) : [];
    }
    return [];
  }

  getTreeItem(node: GameNode): vscode.TreeItem {
    const C = vscode.TreeItemCollapsibleState;
    switch (node.kind) {
      case "group": {
        const t = new vscode.TreeItem(node.group === "presets" ? "Character creator presets" : "Clothes", C.Collapsed);
        t.iconPath = new vscode.ThemeIcon(node.group === "presets" ? "account" : "tag");
        t.tooltip = node.group === "presets" ? "The game's own presets from its character creator: New Character from one starts a design from it." : "The game's clothes in the nine base slots.";
        return t;
      }
      case "gender": {
        const t = new vscode.TreeItem(genderWord(node.gender), C.Collapsed);
        t.iconPath = new vscode.ThemeIcon("person");
        return t;
      }
      case "preset": {
        const t = new vscode.TreeItem(node.name, C.None);
        t.iconPath = new vscode.ThemeIcon("account");
        t.contextValue = "gamepreset";
        t.tooltip = `The game's ${node.name} preset (${node.gender}). Click to start a new character from it.`;
        t.command = { command: "edgenpc.newFromPreset", title: "New Character from This Preset", arguments: [node] };
        return t;
      }
      case "slot": {
        const t = new vscode.TreeItem(node.label, C.Collapsed);
        t.iconPath = new vscode.ThemeIcon("tag");
        return t;
      }
      case "item": {
        const t = new vscode.TreeItem(node.name, C.None);
        t.description = node.id;
        t.iconPath = new vscode.ThemeIcon("symbol-misc");
        t.contextValue = "gameitem";
        t.tooltip = `${node.name}\n${node.id}`;
        return t;
      }
      case "read": {
        const t = new vscode.TreeItem(node.what === "creator" ? "Read the game's character creator" : "Read the game's clothes", C.None);
        t.iconPath = new vscode.ThemeIcon("cloud-download");
        t.tooltip = "Reads it once from the game's files through REDbridge, then keeps it.";
        t.command = { command: "edgenpc.readGame", title: "Read", arguments: [node.what] };
        return t;
      }
    }
  }
}

export const gamePresetOf = (item: unknown): { gender: CharacterGender; name: string } | undefined =>
  item && typeof item === "object" && (item as GameNode).kind === "preset" ? (item as { gender: CharacterGender; name: string }) : undefined;

export const gameItemOf = (item: unknown): { id: string; name: string } | undefined =>
  item && typeof item === "object" && (item as GameNode).kind === "item" ? (item as { id: string; name: string }) : undefined;

export const basename = (p: string) => path.basename(p);
