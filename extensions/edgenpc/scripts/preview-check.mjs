// ND, See in Game (docs/testing.md, "ND: See in Game", part A): the view for each control and slot, the design's key, the
// previews kept, and what the Shadow Box is asked, against a stand-in for REDnode's editor channel made here (the real
// game is never asked, running or not). With --bridge: a design built and packed as the box gets it, with the game's
// files read through REDbridge (reads only; the game need not run).
// Usage (after node esbuild.mjs): node scripts/preview-check.mjs [--bridge]
import { createRequire } from "node:module";
import * as fs from "node:fs";
import * as http from "node:http";
import * as os from "node:os";
import * as path from "node:path";

const require = createRequire(import.meta.url);
const withBridge = process.argv.includes("--bridge");
const data = fs.mkdtempSync(path.join(os.tmpdir(), "edgenpc-preview-check-"));
process.env.EDGENPC_DATA = data; // never the modder's Desk
process.env.EDGE_REDNODE_EDITOR = path.join(data, "editor.json"); // never the player's game
const core = require("../dist/core.js");

let failed = 0;
const check = (what, ok, detail = "") => {
  console.log(`${ok ? "ok  " : "FAIL"} ${what}${detail ? `: ${detail}` : ""}`);
  if (!ok) failed++;
};

// ---- the view for each control and slot ------------------------------------------------------------------------------
const views = { eyes: "face", nose: "face", mouth: "face", jaw: "face", eyes_color: "face", eyebrows: "face", makeupLips_color: "face", teeth: "face", scars: "face", beard: "face", skin_type_switcher: "face", ear: "head", hairstyle: "head", hair_color: "head", piercings: "head", cyberware_switcher: "head", nails_l: "hands", nails_color: "hands", body_tattoo_switcher: "torso", nipples_switcher: "torso", skin_color: "whole", genitals_switcher: "whole", pubic_hair: "whole" };
const wrong = Object.entries(views).filter(([slot, v]) => core.viewOfControl(slot) !== v);
check("each control's view", !wrong.length, wrong.map(([s]) => `${s} ${core.viewOfControl(s)}`).join(", "));
check("each wardrobe slot's view", core.BaseSlots.map((s) => core.viewOfClothes(s.id)).join(",") === "head,face,torso,torso,legs,feet,whole,torso,whole", core.BaseSlots.map((s) => core.viewOfClothes(s.id)).join(","));
check("every view a place the box can take, the man's higher", core.BoxViews.every((v) => {
  const w = core.boxPlace(v, "female");
  const m = core.boxPlace(v, "male");
  return w.distance >= 0.05 && w.distance <= 6.7 && w.above >= -60 && w.above <= 90 && m.height >= w.height;
}));
check("the lamp down for the face, and never the box's own 4,000", core.boxLamp("face") < core.boxLamp("whole") && core.boxLamp("whole") < 1200);
check("the man's face not looked over", core.boxPlace("face", "male").height - core.boxPlace("face", "female").height < 0.08);

// ---- the design's key, and the previews kept ---------------------------------------------------------------------------
const made = core.newCharacter({ name: "Night market fixer", gender: "female", version: "check" });
const key = () => core.designKey(core.readCharacter(made.folder), "check");
const plain = key();
core.setClothes(made.folder, { legs: "Items.Pants_01_basic_01", feet: "Items.Boots" }, "x", "check");
const dressed = key();
core.setClothes(made.folder, { feet: "Items.Boots", legs: "Items.Pants_01_basic_01" }, "x", "check");
check("the key changes with the clothes, not with their order", plain !== dressed && key() === dressed);
core.setChoices(made.folder, { eyes: 4 }, "x", "check");
const eyes = key();
core.setGender(made.folder, "male", "check");
check("and with a choice and the body", eyes !== dressed && key() !== eyes);
core.setGender(made.folder, "female", "check");
check("back to the first body, the first key", key() === eyes);
check("another version or other game files, another key", core.designKey(core.readCharacter(made.folder), "2") !== eyes && core.designKey(core.readCharacter(made.folder), "check", { archives: 1, files: 2 }) !== eyes);
{
  const dir = core.previewDir();
  for (let i = 0; i < 9; i++) {
    const d = path.join(dir, `p_${i}`);
    fs.mkdirSync(d, { recursive: true });
    // The first two carry no project file of EDGEnpc's: someone else's folders.
    if (i > 1) fs.writeFileSync(path.join(d, `${core.PreviewMod}.cpmodproj`), "x");
    fs.utimesSync(d, 1000 + i, 1000 + i);
  }
  core.prunePreviews(path.join(dir, "p_8"));
  check("the six newest previews kept, a folder that isn't EDGEnpc's left alone", fs.readdirSync(dir).sort().join(",") === "p_0,p_1,p_3,p_4,p_5,p_6,p_7,p_8", fs.readdirSync(dir).join(","));
  fs.rmSync(dir, { recursive: true });
}

// ---- what the Shadow Box is asked ------------------------------------------------------------------------------------
const asked = [];
const box = { open: false, by: "", title: "", objects: [], time: "stopped", note: "", light: { around: 65, above: 45, brightness: 4000 } };
const server = http.createServer((req, res) => {
  let body = "";
  req.on("data", (d) => (body += d));
  req.on("end", () => {
    const { call, args, editor } = JSON.parse(body);
    asked.push({ call, args, editor });
    if (call === "show") Object.assign(box, { open: true, objects: args[0].map((o) => ({ key: o.key, title: o.title, by: editor, entityId: "1" })), time: args[1].time });
    if (call === "light") Object.assign(box.light, args[0]);
    res.end(JSON.stringify({ ok: true, result: box }));
  });
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const names = () => asked.splice(0).map((a) => a.call).join(",");
const npc = { archive: "C:\\x\\edgenpc_preview.archive", entity: "edgenpc_preview\\characters\\p_1\\p_1.ent", id: "one", title: "Night market fixer", gender: "female", notes: [], kept: false };
const none = await core.showNpcInBox(npc);
check("with no game it says so", !none.ok && /Start the game with REDnode/.test(none.say), none.say);
fs.writeFileSync(process.env.EDGE_REDNODE_EDITOR, JSON.stringify({ port: server.address().port, token: "t", pid: process.pid }));
await core.showNpcInBox(npc);
const show = asked.find((a) => a.call === "show");
check("shown as EDGEnpc's, by the .ent, its archive swapped in, time running", show?.editor === "EDGEnpc" && show.args[0][0].entity === npc.entity && show.args[1].files[0] === npc.archive && show.args[1].time === "running");
check("a new one seen whole, from the front", asked.find((a) => a.call === "look")?.args[0].around === 90 && names() === "state,show,look,light");
await core.showNpcInBox(npc);
check("the box's own lamp brought to the front and turned down", JSON.stringify(box.light) === JSON.stringify({ ...core.LampPlace, brightness: core.boxLamp("whole") }), JSON.stringify(box.light));
check("shown again, the view is left where it was", names() === "state,show");
await core.showNpcInBox(npc, "feet");
check("unless a view is asked", names() === "state,show,look,light" && box.light.brightness === core.boxLamp("feet"));
await core.lookInBox("face", "female");
check("a close-up turns the lamp down, and never pins it with a distance", box.light.brightness === core.boxLamp("face") && asked.every((a) => a.call !== "light" || !("distance" in a.args[0])));
box.light.brightness = 2600;
await core.lookInBox("whole", "female");
check("a brightness the player set stays", box.light.brightness === 2600);
box.light = { around: 200, above: 60, brightness: 700 };
await core.lookInBox("face", "female");
check("a lamp the player moved stays where it is, its brightness still set for the view", box.light.around === 200 && box.light.above === 60 && box.light.brightness === core.boxLamp("face"), JSON.stringify(box.light));
{
  const own = { around: 65, above: 45 };
  const set = (now) => core.lampFor("face", now).brightness;
  check("Shadow Box 0.1.13's lamp, whose brightness follows its distance, is the box's own; one set to 4,000 there is the player's", set({ ...own, brightness: 455, auto: true }) === core.boxLamp("face") && set({ ...own, brightness: 4000, auto: false }) === undefined && set({ ...own, brightness: 700, auto: false }) === core.boxLamp("face") && set({ ...own, brightness: 455 }) === undefined);
}
check("in the box by its own key only", core.isInBox(box, "one") && !core.isInBox(box, "two") && !core.isInBox({ ...box, open: false }, "one"));
server.close();
server.closeAllConnections();

// ---- a design built and packed as the box gets it, through REDbridge ---------------------------------------------------
if (withBridge) {
  const bridge = await core.startBridge();
  try {
    const time = async (f) => {
      const t = Date.now();
      return { r: await f(), s: Math.round((Date.now() - t) / 100) / 10 };
    };
    const log = [];
    const pack = () => time(() => core.packNpcPreview({ folder: made.folder, call: bridge.call, version: "check", log: (l) => log.push(l) }));
    core.setClothes(made.folder, {}, "x", "check");
    core.setChoices(made.folder, {}, "x", "check");
    await core.chooseControls(bridge.call, made.folder, [{ which: "Eyes", value: "05" }], "check");
    const first = await pack();
    const id = core.previewName(core.readCharacter(made.folder).asset.id);
    const dir = path.join(core.previewDir(), id);
    const meshes = () => Object.fromEntries(fs.readdirSync(path.join(dir, "source", "archive", core.PreviewMod, "characters", id, "face")).filter((f) => f.endsWith(".mesh")).map((f) => [f, fs.statSync(path.join(dir, "source", "archive", core.PreviewMod, "characters", id, "face", f)).mtimeMs]));
    check("a first preview built and packed", fs.existsSync(first.r.archive) && fs.statSync(first.r.archive).size > 1e5 && !first.r.kept, `${first.s} s, ${Math.round(fs.statSync(first.r.archive).size / 1024)} KB`);
    check("its files named by its id, not its name", first.r.entity === `${core.PreviewMod}\\characters\\${id}\\${id}.ent`, first.r.entity);
    check("nothing written to the Desk item", fs.readdirSync(made.folder).sort().join(",") === "asset.json,character.json", fs.readdirSync(made.folder).join(","));
    const second = await pack();
    check("unchanged, the kept one at once", second.r.kept && second.s < 2, `${second.s} s`);
    const before = meshes();
    await core.dress(bridge.call, made.folder, [{ item: "Items.Pants_01_basic_01" }], "check");
    log.length = 0;
    const third = await pack();
    check("other clothes: built again, the baked face kept", !third.r.kept && JSON.stringify(meshes()) === JSON.stringify(before) && third.s < first.s, `${third.s} s; ${log.find((l) => /Face baked/.test(l))}`);
    await core.chooseControls(bridge.call, made.folder, [{ which: "Nose", value: "08" }], "check");
    log.length = 0;
    const fourth = await pack();
    const after = meshes();
    check("another nose: the face baked again", Object.keys(before).every((f) => after[f] !== before[f]) && !/kept/.test(log.find((l) => /Face baked/.test(l))), `${fourth.s} s`);
    const files = fs.readdirSync(path.join(dir, "source", "archive"), { recursive: true, withFileTypes: true }).filter((e) => e.isFile()).map((e) => e.name);
    check("the archive's folder holds this build's files only", files.includes(`${id}.ent`) && files.includes(`${id}.app`) && files.includes(`${id}_skeleton.rig`), `${files.length} files`);
    const other = core.newCharacter({ name: "Night Owl", gender: "male", version: "check" });
    const he = await time(() => core.packNpcPreview({ folder: other.folder, call: bridge.call, version: "check" }));
    const back = await pack();
    check("another character takes the one archive; the first comes back without a build", he.r.archive === first.r.archive && back.r.kept && back.r.entity === first.r.entity && JSON.parse(fs.readFileSync(path.join(core.previewDir(), "packed", "packed.json"), "utf8")).id === first.r.id, `${he.s} s, then ${back.s} s`);
  } finally {
    bridge.client.stop();
  }
}

fs.rmSync(data, { recursive: true, force: true });
console.log(failed ? `${failed} failed` : "all passed");
process.exitCode = failed ? 1 : 0;
