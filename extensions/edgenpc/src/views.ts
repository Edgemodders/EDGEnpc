// EDGEnpc's four side bar views, the EDGE tools' standard set: Desk (characters in progress), Project (the characters
// the open REDcode project holds), Library (character items in the EDGE Library) and Game Assets (the game's own
// character creator presets and clothes, read once and kept). Each row's click opens its editor tab, so there is no
// Properties view: the Character tab is where a character's properties are.
//
// Every view has Filter (names and paths, in place) and Game Assets has Search too (the clothes by loose words, through
// edgemat-core's item search), as every EDGE tool's views do (viewQuery.ts). A row folded by hand stays folded.

import * as vscode from "vscode";
import {
  choicesOf, clothesOf, changedControls, describeCharacter, findItem, keptCreator, keptWardrobe, libraryAssets, libraryFolder, libraryRoot, listCharacters,
  projectCharacters, projectFolders, slotItems, BaseSlots, CharacterGenders, genderWord,
  type CharacterGender, type CharacterItem, type LibraryAsset, type ProjectCharacter,
} from "./core";
import { redcode, redcodeActivated } from "./redcode";
import { OpenRows } from "./openRows";
import { ViewQuery } from "./viewQuery";

type Line = { kind: "line"; label: string; detail?: string; icon: string; tooltip?: string };
type Note = { kind: "note"; text: string; tip?: string };
const line = (label: string, icon: string, detail?: string, tooltip?: string): Line => ({ kind: "line", label, icon, detail, tooltip });

function lineItem(l: Line): vscode.TreeItem {
  const t = new vscode.TreeItem(l.label, vscode.TreeItemCollapsibleState.None);
  t.description = l.detail;
  t.iconPath = new vscode.ThemeIcon(l.icon);
  t.tooltip = l.tooltip;
  return t;
}

function noteItem(n: Note): vscode.TreeItem {
  const t = new vscode.TreeItem(n.text, vscode.TreeItemCollapsibleState.None);
  t.iconPath = new vscode.ThemeIcon("info");
  t.tooltip = n.tip;
  return t;
}

/** A row that opens: open or folded as OpenRows keeps it, under an id that lets VS Code take that. */
function folding<T>(open: OpenRows<T>, node: T, label: string): vscode.TreeItem {
  const t = new vscode.TreeItem(label, open.isOpen(node) ? vscode.TreeItemCollapsibleState.Expanded : vscode.TreeItemCollapsibleState.Collapsed);
  t.id = open.id(node);
  return t;
}

/**
 * The rows a query left, or a note saying which of the two emptied the view. `count` of `total` is what the line above
 * the rows says; `hits` is what the search found, before the filter.
 */
function shown<T>(q: ViewQuery, rows: T[], count: number, total: number, hits = total): (T | Note)[] {
  q.mark(count, total);
  if (!rows.length && total) {
    const text = q.emptyNote(hits);
    if (text) return [{ kind: "note", text, tip: q.emptyTip(hits) }];
  }
  return rows;
}

// ---- Desk ---------------------------------------------------------------------------------------------------------

export type DeskNode = { kind: "character"; item: CharacterItem } | Line | Note;

export class DeskView implements vscode.TreeDataProvider<DeskNode> {
  private readonly changed = new vscode.EventEmitter<void>();
  readonly onDidChangeTreeData = this.changed.event;
  readonly query = new ViewQuery("desk", "Desk", () => this.refresh());
  readonly open = new OpenRows<DeskNode>((n) => (n.kind === "character" ? n.item.folder : undefined), this.query, false);

  refresh(): void {
    this.changed.fire();
  }

  getChildren(node?: DeskNode): DeskNode[] {
    if (!node) {
      const all = listCharacters();
      const rows = all.filter((c) => this.query.passes([c.title, c.name])).map((item) => ({ kind: "character" as const, item }));
      return shown(this.query, rows, rows.length, all.length);
    }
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
    if (node.kind === "note") return noteItem(node);
    const c = node.item;
    const t = folding(this.open, node, c.title);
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

export type ProjectNode = { kind: "projchar"; character: ProjectCharacter } | Note;

export class ProjectView implements vscode.TreeDataProvider<ProjectNode> {
  private readonly changed = new vscode.EventEmitter<void>();
  readonly onDidChangeTreeData = this.changed.event;
  readonly query = new ViewQuery("project", "project's characters", () => this.refresh());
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
    this.refresh();
  }

  refresh(): void {
    const p = redcode()?.project?.();
    void vscode.commands.executeCommand("setContext", "edgenpc.projectState", !p ? "none" : this.rows().length ? "rows" : "empty");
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
    const all = this.rows();
    const rows = all.filter((c) => this.query.passes([c.title, c.name, c.record, c.ent])).map((character) => ({ kind: "projchar" as const, character }));
    return shown(this.query, rows, rows.length, all.length);
  }

  getTreeItem(node: ProjectNode): vscode.TreeItem {
    if (node.kind === "note") return noteItem(node);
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

export type LibraryNode = { kind: "folder"; rel: string; name: string } | { kind: "libchar"; asset: LibraryAsset } | Note;

export class LibraryView implements vscode.TreeDataProvider<LibraryNode> {
  private readonly changed = new vscode.EventEmitter<void>();
  readonly onDidChangeTreeData = this.changed.event;
  readonly query = new ViewQuery("library", "Library's characters", () => this.refresh());
  readonly open = new OpenRows<LibraryNode>((n) => (n.kind === "folder" ? n.rel : undefined), this.query);

  refresh(): void {
    void vscode.commands.executeCommand("setContext", "edgenpc.libraryState", libraryRoot() ? "rows" : "none");
    this.changed.fire();
  }

  /** The folders holding a character that passes the filter (every folder up from it), when a filter is on. */
  private passingFolders(root: string): { folders: Set<string>; shown: number; total: number } | undefined {
    if (!this.query.filter) return undefined;
    const all = libraryAssets(root, "character");
    const passing = all.filter((a) => this.query.passes([a.title, a.name, a.rel]));
    const folders = new Set<string>();
    for (const a of passing) {
      const parts = a.rel.split("/").slice(0, -1);
      for (let i = 1; i <= parts.length; i++) folders.add(parts.slice(0, i).join("/"));
    }
    return { folders, shown: passing.length, total: all.length };
  }

  getChildren(node?: LibraryNode): LibraryNode[] {
    const root = libraryRoot();
    if (!root || (node && node.kind !== "folder")) return [];
    const f = libraryFolder(root, node?.kind === "folder" ? node.rel : "");
    const pass = this.passingFolders(root);
    // Folders, and this tool's own items: characters. Other tools' items show in their own views.
    const rows: LibraryNode[] = [
      ...f.folders.filter((x) => !pass || pass.folders.has(x.rel)).map((x) => ({ kind: "folder" as const, rel: x.rel, name: x.name })),
      ...f.assets.filter((a) => a.kind === "character" && this.query.passes([a.title, a.name, a.rel])).map((asset) => ({ kind: "libchar" as const, asset })),
    ];
    if (node) return rows;
    if (pass) return shown(this.query, rows, pass.shown, pass.total) as LibraryNode[];
    this.query.mark();
    return rows;
  }

  getTreeItem(node: LibraryNode): vscode.TreeItem {
    if (node.kind === "note") return noteItem(node);
    if (node.kind === "folder") {
      const t = folding(this.open, node, node.name);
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
  | { kind: "gender"; gender: CharacterGender }
  | { kind: "preset"; gender: CharacterGender; name: string }
  | { kind: "slot"; slot: string; label: string }
  | { kind: "item"; id: string; name: string }
  | { kind: "read"; what: "creator" | "wardrobe" }
  | Note;

export class GameAssetsView implements vscode.TreeDataProvider<GameNode> {
  private readonly changed = new vscode.EventEmitter<void>();
  readonly onDidChangeTreeData = this.changed.event;
  readonly query = new ViewQuery("gameAssets", "game's presets and clothes", () => this.refresh());
  readonly open = new OpenRows<GameNode>(
    (n) => (n.kind === "group" ? n.group : n.kind === "gender" ? `presets/${n.gender}` : n.kind === "slot" ? `clothes/${n.slot}` : undefined),
    this.query,
  );

  refresh(): void {
    this.changed.fire();
  }

  private presets(gender: CharacterGender): string[] {
    const c = keptCreator(gender);
    // A search is about clothes; the presets pass the filter only.
    if (this.query.search) return [];
    return (c?.presets ?? []).map((p) => p.name).filter((name) => this.query.passes([name]));
  }

  /** A slot's clothes the search found, before the filter. */
  private found(slot: string): { id: string; name: string }[] {
    const w = keptWardrobe();
    return w ? slotItems(w, slot, this.query.search?.text) : [];
  }

  private items(slot: string): { id: string; name: string }[] {
    return this.found(slot).filter((i) => this.query.passes([i.name, i.id])).map((i) => ({ id: i.id, name: i.name }));
  }

  getChildren(node?: GameNode): GameNode[] {
    const querying = this.query.querying;
    if (!node) {
      const groups: GameNode[] = [{ kind: "group", group: "presets" }, { kind: "group", group: "clothes" }];
      if (!querying) {
        this.query.mark();
        return groups;
      }
      const presets = CharacterGenders.reduce((n, g) => n + this.presets(g as CharacterGender).length, 0);
      const clothes = BaseSlots.reduce((n, s) => n + this.items(s.id).length, 0);
      const rows = groups.filter((g) => (g.kind === "group" && g.group === "presets" ? presets : clothes) > 0);
      const total = CharacterGenders.reduce((n, g) => n + (keptCreator(g as CharacterGender)?.presets.length ?? 0), 0) + (keptWardrobe()?.items.length ?? 0);
      // Without a search everything is there for the filter; a search is about clothes only.
      const hits = this.query.search ? BaseSlots.reduce((n, s) => n + this.found(s.id).length, 0) : total;
      return shown(this.query, rows, presets + clothes, total, hits) as GameNode[];
    }
    if (node.kind === "group" && node.group === "presets") {
      return CharacterGenders.filter((g) => !querying || this.presets(g as CharacterGender).length).map((gender) => ({ kind: "gender" as const, gender: gender as CharacterGender }));
    }
    if (node.kind === "gender") {
      return keptCreator(node.gender) ? this.presets(node.gender).map((name) => ({ kind: "preset" as const, gender: node.gender, name })) : [{ kind: "read", what: "creator" }];
    }
    if (node.kind === "group" && node.group === "clothes") {
      if (!keptWardrobe()) return [{ kind: "read", what: "wardrobe" }];
      return BaseSlots.filter((s) => !querying || this.items(s.id).length).map((s) => ({ kind: "slot" as const, slot: s.id, label: s.label }));
    }
    if (node.kind === "slot") return this.items(node.slot).map((i) => ({ kind: "item" as const, ...i }));
    return [];
  }

  getTreeItem(node: GameNode): vscode.TreeItem {
    const C = vscode.TreeItemCollapsibleState;
    switch (node.kind) {
      case "note":
        return noteItem(node);
      case "group": {
        const t = folding(this.open, node as GameNode, node.group === "presets" ? "Character creator presets" : "Clothes");
        t.iconPath = new vscode.ThemeIcon(node.group === "presets" ? "account" : "tag");
        t.tooltip = node.group === "presets" ? "The game's own presets from its character creator: New Character from one starts a design from it." : "The game's clothes in the nine base slots.";
        return t;
      }
      case "gender": {
        const t = folding(this.open, node as GameNode, genderWord(node.gender));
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
        const t = folding(this.open, node as GameNode, node.label);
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
