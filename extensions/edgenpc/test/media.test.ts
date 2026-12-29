// The Character tab reads media/buttons.css and goes on without it when it is missing, so a build without it looks whole
// and only its pointed-at buttons are wrong (EDGEweb's script run, 2026-12-28). Checked here, and that it is packaged.
import assert from "node:assert/strict";
import * as fs from "node:fs";
import * as path from "node:path";
import { test } from "node:test";

const extension = path.resolve(import.meta.dirname, "..");

test("media/buttons.css is there, styles a pointed-at button, and is packaged", () => {
  const css = fs.readFileSync(path.join(extension, "media", "buttons.css"), "utf8");
  assert.match(css, /button:hover:not\(:disabled\)/);
  const ignored = fs.readFileSync(path.join(extension, ".vscodeignore"), "utf8").split(/\r?\n/);
  assert.ok(!ignored.some((l) => l.startsWith("media")));
});

test("the filled magnifier: its font is there, and Search shows it only while a search is on", () => {
  const { contributes: c } = JSON.parse(fs.readFileSync(path.join(extension, "package.json"), "utf8"));
  const font = c.icons["edgenpc-search-filled"].default;
  assert.equal(font.fontCharacter, "\\E001");
  assert.equal(fs.readFileSync(path.join(extension, font.fontPath)).readUInt32BE(0), 0x00010000, "a TrueType font");
  const command = (id: string) => c.commands.find((x: { command: string }) => x.command === id);
  assert.equal(command("edgenpc.gameAssets.searchOn").icon, "$(edgenpc-search-filled)");
  const title = (id: string) => c.menus["view/title"].find((x: { command: string }) => x.command === id);
  const [off, on] = [title("edgenpc.gameAssets.search"), title("edgenpc.gameAssets.searchOn")];
  assert.equal(off.group, on.group);
  assert.match(off.when, /!edgenpc\.gameAssetsSearched/);
  assert.match(on.when, /&& edgenpc\.gameAssetsSearched/);
  assert.equal(c.menus.commandPalette.find((x: { command: string }) => x.command === "edgenpc.gameAssets.searchOn").when, "false");
});
