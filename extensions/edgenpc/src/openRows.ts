// Which rows of a side bar view are open, kept by the view itself. No VS Code imports, so test/openRows.test.ts checks it.
//
// VS Code forgets a row's state once a filter or a search has hidden it, so a folder that was open came back folded
// after Clear the Filter (EDGEfx's finding, its efccda6). The owner's rule for every tool (2026-12-25, through EDGEweb):
// "a row you fold while filtering stays folded, even if you change the filter's words or clear it, until you start a new
// filter that finds something inside it." So every open and fold is kept (`open`, what Clear gives back), and those made
// while a filter or search is on are kept apart too (`now`), only until both are off: under a filter or search a row is
// as it was set since that one came on, else as the view opens it.
//
// VS Code also keeps the state of a row still on screen by the row's id, whatever state the view asks for: a new filter
// left Outer Torso folded, and a row a filter had opened stayed open after Clear (EDGEweb's script run, 2026-12-28). So
// each row gets an id that changes when querying starts or ends, and stays while only the words change.

/** What OpenRows.watch needs of a TreeView: its expand and collapse events. vscode.TreeView fits it. */
export interface ExpandEvents<T> {
  onDidExpandElement(listener: (e: { readonly element: T }) => unknown): { dispose(): unknown };
  onDidCollapseElement(listener: (e: { readonly element: T }) => unknown): { dispose(): unknown };
}

/** The view's filter and search, as OpenRows needs them: whether either is on, and how often that has changed. */
export interface Querying {
  readonly querying: boolean;
  /** One more each time querying starts or ends; the same while only the words change. */
  readonly turns: number;
}

export class OpenRows<T> {
  private readonly open = new Map<string, boolean>();
  /** Opens and folds made since the current filter or search came on. */
  private readonly now = new Map<string, boolean>();
  private turn: number;
  private readonly key: (row: T) => string | undefined;
  private readonly query: Querying;
  private readonly opens: boolean;

  /**
   * `key` names a row; undefined for rows that don't open. `opens`: whether a filter or search opens the rows by itself,
   * for a view where it finds what is inside them; false where it finds the rows themselves, as on the Desk.
   * (No parameter properties: node --test only strips types.)
   */
  constructor(key: (row: T) => string | undefined, query: Querying, opens = true) {
    this.key = key;
    this.query = query;
    this.opens = opens;
    this.turn = query.turns;
  }

  /** Listens to a tree's expand and collapse; answers what to dispose. VS Code tells of the modder's own only. */
  watch(tree: ExpandEvents<T>): { dispose(): unknown }[] {
    return [tree.onDidExpandElement((e) => this.set(e.element, true)), tree.onDidCollapseElement((e) => this.set(e.element, false))];
  }

  /** What was set under a filter or search that has gone counts no more for the next one. */
  private follow(): void {
    if (this.turn === this.query.turns) return;
    this.turn = this.query.turns;
    this.now.clear();
  }

  private set(row: T, open: boolean): void {
    this.follow();
    const k = this.key(row);
    if (k === undefined) return;
    this.open.set(k, open);
    if (this.query.querying) this.now.set(k, open);
  }

  /** Whether a row is open: under a filter or search that opens rows, as set since it came on, else open; otherwise as left, else folded. */
  isOpen(row: T): boolean {
    this.follow();
    const k = this.key(row);
    if (k === undefined) return false;
    return this.query.querying && this.opens ? this.now.get(k) ?? true : this.open.get(k) ?? false;
  }

  /** The row's id for its TreeItem: a new one each time querying starts or ends, so VS Code takes the state asked for. */
  id(row: T): string | undefined {
    const k = this.key(row);
    return k === undefined ? undefined : `${this.query.turns}:${k}`;
  }
}
