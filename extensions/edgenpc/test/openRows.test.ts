// The owner's folded-row rule (2026-12-25) on OpenRows, with a stand-in for VS Code's tree: it keeps the state of a row
// it still shows by the row's id, as VS Code does, and takes the view's state only for an id it hasn't seen.
import assert from "node:assert/strict";
import { test } from "node:test";
import { OpenRows } from "../src/openRows.ts";

type Listener = (e: { element: string }) => unknown;

function view() {
  const query = { querying: false, turns: 0 };
  const rows = new OpenRows<string>((r) => (r.startsWith("item") ? undefined : r), query);
  let expand: Listener = () => undefined;
  let collapse: Listener = () => undefined;
  rows.watch({
    onDidExpandElement: (l) => ((expand = l), { dispose: () => undefined }),
    onDidCollapseElement: (l) => ((collapse = l), { dispose: () => undefined }),
  });
  let onScreen = new Map<string, boolean>();
  let shown: string[] = [];
  const draw = (names: string[]) => {
    shown = names;
    onScreen = new Map(names.map((n) => [rows.id(n)!, onScreen.get(rows.id(n)!) ?? rows.isOpen(n)]));
  };
  return {
    rows,
    /** The filter's words set or cleared; the view shows `names` then. */
    filter(on: boolean, names: string[]) {
      if (on !== query.querying) query.turns++;
      query.querying = on;
      draw(names);
    },
    /** The modder's click on a row's arrow. */
    click(name: string, open: boolean) {
      onScreen.set(rows.id(name)!, open);
      (open ? expand : collapse)({ element: name });
      draw(shown);
    },
    draw,
    isOpen: (name: string) => onScreen.get(rows.id(name)!),
  };
}

test("a filter opens a row already on screen, and Clear folds it again", () => {
  const v = view();
  v.draw(["torso", "head"]);
  assert.equal(v.isOpen("torso"), false);
  v.filter(true, ["torso", "head"]);
  assert.equal(v.isOpen("torso"), true);
  assert.equal(v.isOpen("head"), true);
  v.filter(false, ["torso", "head"]);
  assert.equal(v.isOpen("torso"), false);
  assert.equal(v.isOpen("head"), false);
});

test("a row folded while filtering stays folded over new words and Clear, until a new filter", () => {
  const v = view();
  v.draw(["torso", "head"]);
  v.filter(true, ["torso", "head"]);
  v.click("torso", false);
  v.filter(true, ["torso"]);
  assert.equal(v.isOpen("torso"), false, "other words");
  v.filter(true, ["head"]);
  v.filter(true, ["torso", "head"]);
  assert.equal(v.isOpen("torso"), false, "hidden by some words and back");
  v.filter(false, ["torso", "head"]);
  assert.equal(v.isOpen("torso"), false, "Clear");
  v.filter(true, ["torso"]);
  assert.equal(v.isOpen("torso"), true, "a new filter that finds something inside");
  v.filter(false, ["torso", "head"]);
  assert.equal(v.isOpen("torso"), false, "folded again after its Clear");
});

test("a row the modder opened is open again after a filter hid it", () => {
  const v = view();
  v.draw(["torso", "head"]);
  v.click("torso", true);
  v.filter(true, ["head"]);
  v.filter(false, ["torso", "head"]);
  assert.equal(v.isOpen("torso"), true);
});

test("a filter cleared and set again while the view was not drawn is a new filter", () => {
  const query = { querying: true, turns: 1 };
  const rows = new OpenRows<string>((r) => r, query);
  let collapse: Listener = () => undefined;
  rows.watch({ onDidExpandElement: () => ({ dispose: () => undefined }), onDidCollapseElement: (l) => ((collapse = l), { dispose: () => undefined }) });
  collapse({ element: "torso" });
  assert.equal(rows.isOpen("torso"), false);
  query.turns = 3;
  assert.equal(rows.isOpen("torso"), true);
});

test("where the filter finds the rows themselves (the Desk), they stay as they were left", () => {
  const query = { querying: false, turns: 0 };
  const rows = new OpenRows<string>((r) => r, query, false);
  let expand: Listener = () => undefined;
  rows.watch({ onDidExpandElement: (l) => ((expand = l), { dispose: () => undefined }), onDidCollapseElement: () => ({ dispose: () => undefined }) });
  expand({ element: "night owl" });
  Object.assign(query, { querying: true, turns: 1 });
  assert.equal(rows.isOpen("night owl"), true);
  assert.equal(rows.isOpen("ripperdoc"), false);
});

test("a row that doesn't open has no id of ours", () => {
  assert.equal(view().rows.id("item 1"), undefined);
});
