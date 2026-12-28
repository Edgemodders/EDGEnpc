// Builds EDGEnpc's in-game NPC test: a WolvenKit project with its own Desk, a designed woman added as an NPC (face
// baked), packed into the project's tests\<mod>\ as game folders (archive\pc\mod, r6\tweaks) for EDGEdeck's library.
// Nothing is deployed: EDGEdeck's edgedeck_add takes the tests folder, and a deploy is the owner's yes.
//
// Usage, after `npm run build` in extensions/edgenpc:
//   node tools/test/npc-test-project.cjs <project folder, such as ..\Projects\EDGEnpc_Character>
//
// The folder guard (the owner's rule for every tool, 2026-12-26): this script only clears a tests folder that carries
// its own mark file (.edgenpc-test), made by an earlier run of it; any other folder there is refused. It never touches
// the game folder, its October copy or EDGEdeck's library. Was the EDGEfab session's scratch script cdd/make.cjs, which
// built Projects\EDGEfab_Character for EF16 (2026-12-21 to 25).
const fs = require("node:fs");
const path = require("node:path");

const proj = process.argv[2] && path.resolve(process.argv[2]);
if (!proj) {
  console.error("Usage: node tools/test/npc-test-project.cjs <project folder>");
  process.exit(1);
}
const mod = "edgenpc_character";
const MARK = ".edgenpc-test";
process.env.EDGENPC_DATA = path.join(proj, "desk");
process.env.EDGE_LIBRARY_CONFIG = path.join(proj, "desk", "library.json");
const core = require(path.join(__dirname, "..", "..", "extensions", "edgenpc", "dist", "core.js"));

(async () => {
  fs.mkdirSync(path.join(proj, "source", "archive"), { recursive: true });
  fs.mkdirSync(path.join(proj, "source", "raw"), { recursive: true });
  const cpmodproj = path.join(proj, `${path.basename(proj)}.cpmodproj`);
  if (!fs.existsSync(cpmodproj)) {
    fs.writeFileSync(cpmodproj, `<?xml version="1.0" encoding="utf-8"?>\n<CP77Mod xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xmlns:xsd="http://www.w3.org/2001/XMLSchema">\n  <Name>${path.basename(proj)}</Name>\n  <ModName>${mod}</ModName>\n  <Author></Author>\n  <Email />\n  <Description>EDGEnpc's in-game NPC test</Description>\n  <Version>1.0.0</Version>\n</CP77Mod>\n`);
  }
  const project = core.projectFolders(proj);
  const bridge = await core.startBridge();
  try {
    const who = core.listCharacters().find((c) => c.title === "Night market fixer") ?? core.newCharacter({ name: "Night market fixer", gender: "female", version: "test" });
    await core.usePreset(bridge.call, who.folder, "street", "test");
    await core.chooseControls(bridge.call, who.folder, [{ which: "Eyes", value: "05" }, { which: "Nose", value: "08" }, { which: "Jaw", value: "12" }, { which: "Mouth", value: "06" }], "test");
    const w = await core.readWardrobe(bridge.call);
    const pick = (slot, words) => core.slotItems(w, slot, words)[0]?.id;
    const clothes = [pick("outer_torso", "leather jacket"), "Items.Pants_01_basic_01", pick("feet", "boots")].filter(Boolean);
    await core.dress(bridge.call, who.folder, clothes.map((item) => ({ item })), "test");
    const r = await core.addCharacterToProject({ folder: who.folder, project, mod, call: bridge.call, version: "test", log: (l) => console.log("  ", l) });
    console.log("record:", r.names.record, "| parts", r.parts.length, "| face", r.face.baked.length, "| notes", r.notes);

    // Packed into tests\<mod>\, as game folders: cleared first only when it is this script's own.
    const out = path.join(proj, "tests", mod);
    if (fs.existsSync(out)) {
      if (!fs.existsSync(path.join(out, MARK))) throw new Error(`${out} is there and isn't this script's (no ${MARK}): move it away first.`);
      fs.rmSync(out, { recursive: true, force: true });
    }
    const archiveDir = path.join(out, "archive", "pc", "mod");
    fs.mkdirSync(archiveDir, { recursive: true });
    fs.writeFileSync(path.join(out, MARK), "Made by EDGEnpc's tools/test/npc-test-project.cjs: it may clear this folder.\n");
    const packed = await bridge.call("project.pack", { dir: project.archive, outDir: archiveDir, modName: mod });
    console.log("packed:", JSON.stringify(packed).slice(0, 200));
    fs.copyFileSync(path.join(proj, "source", "resources", r.names.xl), path.join(archiveDir, r.names.xl));
    const tweak = path.join(out, ...r.names.yaml.split(/[\\/]/));
    fs.mkdirSync(path.dirname(tweak), { recursive: true });
    fs.copyFileSync(path.join(proj, "source", "resources", r.names.yaml), tweak);
    console.log(`tests folder: ${out} (give it to EDGEdeck's edgedeck_add; check its answer's "unplaced" holds the mark file, so it stays out of the game)`);
  } finally {
    bridge.client.stop();
  }
})().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
