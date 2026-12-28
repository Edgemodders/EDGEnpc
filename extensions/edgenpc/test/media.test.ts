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
