// NMa, Read a clothing mod (docs/testing.md, "NMa: Read a clothing mod", part A). Offline: the yaml, the paths with
// {body} in them, the hash, damaged and wrong files. With --bridge: a small clothing mod made here from the game's own
// files (reads only), packed, read back as a folder, a .zip and with a separate refit, and through the MCP server.
// No mod's files are needed or kept, and the running game is never asked.
// Usage (after node esbuild.mjs): node scripts/mod-check.mjs [--bridge]
//   --make <new folder>: only makes that small mod there ("Check Clothes", its .zip, and "Check Refit"), for the test by hand.
import { createRequire } from "node:module";
import { execFileSync } from "node:child_process";
import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const here = path.dirname(fileURLToPath(import.meta.url));
const data = fs.mkdtempSync(path.join(os.tmpdir(), "edgenpc-mod-check-"));
process.env.EDGENPC_DATA = path.join(data, "data"); // never the modder's own
process.env.EDGE_REDNODE_EDITOR = path.join(data, "editor.json"); // never the player's game
const core = require("../dist/core.js");

let failed = 0;
const check = (what, ok, detail = "") => {
  console.log(`${ok ? "ok  " : "FAIL"} ${what}${detail ? `: ${detail}` : ""}`);
  if (!ok) failed++;
};
const refuses = async (f) => { try { await f(); return ""; } catch (e) { return e instanceof core.ClothingModError ? e.message : `not in plain words: ${e}`; } };

// ---- offline ---------------------------------------------------------------------------------------------------------
{
  const y = core.readYaml("\uFEFFItems.a_${c}:\n  $base: Items.GenericFootClothing\n  placementSlots:\n   - !append OutfitSlots.Feet\n  $instances:\n    - { c: red, icon: 01 }\n    -\n      c: blue\n      icon: 02\n  statModifiers: !append-once []\n");
  const a = y["Items.a_${c}"];
  check("yaml: tags, colors on one line and over several, 01 kept as written", a.$instances.length === 2 && a.$instances[0].icon === "01" && a.$instances[1].c === "blue" && a.placementSlots[0] === "OutfitSlots.Feet");
  const names = ["m\\boots\\base_body\\w_boots.mesh", "m\\boots\\ebb\\w_boots.mesh", "m\\boots\\ebb\\m_boots.mesh", "m\\boots\\ebb\\extra\\w_boots.mesh", "m\\hat\\w_hat.mesh"];
  const hits = core.expandPath("*m\\boots\\{body}\\{gender}_boots.mesh", names);
  check("a path with {body} finds each body's files, one folder deep", hits.map((h) => h.body).join(",") === "base_body,ebb,ebb", hits.map((h) => h.name).join(", "));
  check("{body} twice must be the same body", core.expandPath("*m\\{body}\\{body}_x.mesh", ["m\\ebb\\ebb_x.mesh", "m\\ebb\\rb_x.mesh"]).length === 1);
  check("other {parts} match anything", core.expandPath("*m\\{variant}\\w_hat.mesh", names).length === 1);
  check("the game's hash of a path", core.pathHash("base/characters/Test.mesh") === core.pathHash("base\\characters\\test.mesh") && core.pathHash("") === "14695981039346656037");
  const bad = path.join(data, "bad.archive");
  fs.writeFileSync(bad, "RDARxx");
  const wrong = path.join(data, "wrong.archive");
  fs.writeFileSync(wrong, Buffer.alloc(200, 65));
  const says = [await refuses(() => core.archiveSizes(bad)), await refuses(() => core.archiveSizes(wrong))];
  check("a damaged and a wrong archive are said so", /damaged/.test(says[0]) && /not a game archive/.test(says[1]), says.join(" "));
  const none = async () => { throw new Error("no bridge"); };
  const empty = path.join(data, "empty");
  fs.mkdirSync(empty);
  const more = [await refuses(() => core.readClothingMod(none, [path.join(data, "gone.zip")])), await refuses(() => core.readClothingMod(none, [empty])), await refuses(() => core.readClothingMod(none, [path.join(here, "mod-check.mjs")]))];
  check("no file, no archive, another kind of file: said in plain words", /There is no/.test(more[0]) && /no \.archive/.test(more[1]) && /is not a \.zip/.test(more[2]), more.join(" "));
}

// ---- a clothing mod made here from the game's files, read through REDbridge ---------------------------------------------
const make = process.argv.includes("--make") ? path.resolve(process.argv[process.argv.indexOf("--make") + 1] ?? "") : undefined;
if (make && fs.existsSync(make)) throw new Error(`${make} is there already: name a new folder.`);
if (make || process.argv.includes("--bridge")) {
  // Two of them: the one that makes the mod keeps its paths in mind, so a second, which never saw them, does the reading.
  const [maker, bridge] = await Promise.all([core.startBridge(), core.startBridge()]);
  let { call } = maker;
  try {
    const src = path.join(data, "src");
    const refitSrc = path.join(data, "refit-src");
    const onDisk = (root, p) => path.join(root, ...p.split("\\"));
    const game = async (p) => core.readGameJson(call, p, path.join(data, "work"));
    const write = async (root, p, json) => {
      const file = onDisk(root, p);
      fs.mkdirSync(path.dirname(file), { recursive: true });
      await call("cr2w.fromJson", { outFile: file, json: JSON.stringify(json) });
      return file;
    };
    const ref = (p, flags = "Soft") => ({ DepotPath: { $type: "ResourcePath", $storage: "string", $value: p }, Flags: flags });
    const name = (v) => ({ $type: "CName", $storage: "string", $value: v });
    const clone = (x) => JSON.parse(JSON.stringify(x));
    const inMod = (p) => `cmod\\${p}`;

    // One mesh of the game's, hung on a material and a texture of the mod's own.
    const texture = onDisk(src, inMod("boots\\leather_d.xbm"));
    const spare = onDisk(src, inMod("spare\\nobody_d.xbm"));
    fs.mkdirSync(path.dirname(texture), { recursive: true });
    fs.mkdirSync(path.dirname(spare), { recursive: true });
    const xbm = (await call("archive.search", { query: "engine\\textures\\editor\\black.xbm", limit: 1 })).items[0].name;
    await call("archive.extract", { path: xbm, outFile: texture });
    fs.copyFileSync(texture, spare);
    const mi = await game("ep1\\surfaces\\materials\\terrain\\grass\\grass_green\\terrain_decal_grass_green_01_cz_a.mi");
    const miText = JSON.stringify(mi).replace(/base\\\\surfaces\\\\materials[^"]+?_d\.xbm/, inMod("boots\\leather_d.xbm").replace(/\\/g, "\\\\"));
    await write(src, inMod("boots\\leather.mi"), JSON.parse(miText));
    const mesh = await game("base\\characters\\garment\\player_equipment\\feet\\shadow_meshes\\s1_pwa_boot__ankle_shadow.mesh");
    mesh.Data.RootChunk.externalMaterials = [ref(inMod("boots\\leather.mi"), "Default")];
    const boots = await write(src, inMod("boots\\base_body\\w_boots.mesh"), mesh);
    const copy = (root, p) => { const f = onDisk(root, inMod(p)); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.copyFileSync(boots, f); };
    for (const p of ["boots\\base_body\\m_boots.mesh", "boots\\ebb\\w_boots.mesh", "bag\\bag.mesh", "hat\\hat.mesh", "hat\\hat_ebb.mesh"]) copy(src, p);
    copy(refitSrc, "boots\\solo\\w_boots.mesh");
    // The boots for a woman's own body hold the three colors themselves, each on a material of its own.
    const colored = clone(mesh);
    const root = colored.Data.RootChunk;
    const [anyLook, anyEntry] = [root.appearances[0], root.materialEntries[0]];
    const colors = ["red", "blue", "gold"];
    for (const c of colors) {
      fs.copyFileSync(texture, onDisk(src, inMod(`boots\\${c}_d.xbm`)));
      await write(src, inMod(`boots\\${c}.mi`), JSON.parse(miText.replaceAll("leather_d", `${c}_d`)));
    }
    root.externalMaterials = colors.map((c) => ref(inMod(`boots\\${c}.mi`), "Default"));
    root.materialEntries = colors.map((c, index) => ({ ...clone(anyEntry), index, isLocalInstance: 0, name: name(`${c}_mat`) }));
    root.appearances = colors.map((c, i) => ({ HandleId: String(100 + i), Data: { ...clone(anyLook.Data), name: name(c), chunkMaterials: [name(`${c}_mat`)] } }));
    await write(src, inMod("boots\\base_body\\w_boots.mesh"), colored);

    // The .app: the boots and the bag by a part's .ent each, the boots' with {body} and {gender} in its mesh's path (an
    // .app's own components save their paths as numbers, so mods keep such paths in an .ent), the hat's refit by a condition.
    const app = await game("base\\characters\\appearances\\player\\items\\feet\\s1_boots_01.app");
    const models = app.Data.RootChunk.appearances.slice();
    const allMeshes = (json, p) => JSON.parse(JSON.stringify(json).replace(/"base\\\\[^"]+\.mesh"/g, () => JSON.stringify(p)));
    // What the editor leaves in an override that only hides parts of a mesh: the look "default", which the colored mesh lacks.
    const hides = { $type: "appearanceAppearancePartOverrides", componentsOverrides: [{ $type: "appearancePartComponentOverrides", componentName: name("s1_067_pma_shoe__river3450"), meshAppearance: name("default"), chunkMask: "1", acceptDismemberment: 1, initialTransform: { $type: "QsTransform", Rotation: { $type: "Quaternion", i: 0, j: 0, k: 0, r: 1 }, Scale: { $type: "Vector4", W: 1, X: 1, Y: 1, Z: 1 }, Translation: { $type: "Vector4", W: 1, X: 0, Y: 0, Z: 0 } }, visualScale: { $type: "Vector3", X: 1, Y: 1, Z: 1 }, useCustomTransform: 0 }], partResource: ref("0") };
    hides.partResource.DepotPath = { $type: "ResourcePath", $storage: "uint64", $value: "0" };
    const look = (called, meshPath, part) => { // one of the game's six looks, its meshes the mod's
      const { HandleId, Data } = models.shift();
      const d = meshPath ? allMeshes(Data, meshPath) : Data;
      return { HandleId, Data: { ...d, name: name(called), partsValues: part ? [{ $type: "appearanceAppearancePart", resource: ref(part) }] : [], partsOverrides: part ? [hides] : [], resolvedDependencies: [], looseDependencies: [] } };
    };
    app.Data.RootChunk.appearances = [
      look("boots_", undefined, inMod("boots\\boots.ent")), look("bag_", undefined, inMod("bag\\bag.ent")), look("hat_", inMod("hat\\hat.mesh")), look("hat_&body=ebb", inMod("hat\\hat_ebb.mesh")),
    ];
    await write(src, inMod("cmod.app"), app);
    const ent = await game("base\\characters\\entities\\player\\items\\feet\\s1_boots_01.ent");
    const row = ent.Data.RootChunk.appearances[0];
    const partEnt = await game("base\\characters\\garment\\player_equipment\\feet\\s1_067_pma_shoe__river.ent");
    await write(src, inMod("bag\\bag.ent"), allMeshes(partEnt, inMod("bag\\bag.mesh")));
    const byColor = JSON.parse(JSON.stringify(partEnt), (k, v) => (k === "meshAppearance" ? name("*{variant}") : v));
    await write(src, inMod("boots\\boots.ent"), allMeshes(byColor, `*${inMod("boots\\{body}\\{gender}_boots.mesh")}`));
    ent.Data.RootChunk.appearances = ["boots_", "bag_", "hat_"].map((n) => ({ ...clone(row), name: name(n), appearanceName: name(n === "bag_" ? "None" : n), appearanceResource: ref(inMod("cmod.app")) }));
    await write(src, inMod("cmod.ent"), ent);
    const csv = await game("ep1\\gameplay\\factories\\items\\clothing.csv");
    csv.Data.RootChunk.data = csv.Data.RootChunk.compiledData = [["cmod_item", inMod("cmod.ent"), "true"]];
    await write(src, inMod("cmod.csv"), csv);
    const words = clone(csv);
    words.Data.RootChunk = { $type: "JsonResource", cookingPlatform: "PLATFORM_PC", root: { HandleId: "1", Data: { $type: "localizationPersistenceOnScreenEntries", entries: [...["red", "blue", "gold"].map((c) => [`cmod_boots_${c}`, `Check Boots ${c}`]), ["cmod_bag", "check_bag_small"], ["cmod_bag_2", "check_bag_large"]].map(([key, said]) => ({ $type: "localizationPersistenceOnScreenEntry", femaleVariant: said, maleVariant: "", primaryKey: "0", secondaryKey: key })) } } };
    await write(src, inMod("words.json"), words);

    const mod = path.join(data, "Check Clothes");
    const archives = path.join(mod, "archive", "pc", "mod");
    const tweaks = path.join(mod, "r6", "tweaks");
    fs.mkdirSync(archives, { recursive: true });
    fs.mkdirSync(tweaks, { recursive: true });
    await call("project.pack", { dir: src, outDir: archives, modName: "cmod" });
    fs.writeFileSync(path.join(archives, "cmod.archive.xl"), `factories:\n  - ${inMod("cmod.csv")}\nlocalization:\n  onscreens:\n    en-us: ${inMod("words.json")}\n`);
    fs.writeFileSync(path.join(tweaks, "cmod.yaml"), [
      "Items.cmod_boots_${color}:", "  $base: Items.GenericFootClothing", "  $instances:", "    - { color: red }", "    -", "      color: blue", "    - color: gold",
      "  entityName: cmod_item", "  appearanceName: boots_!${color}", "  displayName: cmod_boots_${color}", "",
      "Items.cmod_bag:", "  $base: Items.GenericOuterChestClothing", "  entityName: cmod_item", "  appearanceName: bag_", "  displayName: cmod_bag", "  placementSlots:", "    - !append OutfitSlots.Back", "",
      "Items.cmod_bag_2:", "  $base: Items.cmod_bag", "  displayName: cmod_bag_2", "",
      "Items.cmod_hat:", "  $base: Items.GenericHeadClothing", "  entityName: cmod_item", "  appearanceName: hat_", "",
      "Items.cmod_knife:", "  $base: Items.Preset_Knife_Default", "  entityName: cmod_knife", "",
      "Items.cmod_plain:", "  $base: Items.Boots_01_basic_01", "",
      "Items.cmod_lost:", "  $base: Items.GenericFaceClothing", "  entityName: cmod_elsewhere", "",
    ].join("\n"));
    const refit = path.join(data, "Check Refit", "archive", "pc", "mod");
    fs.mkdirSync(refit, { recursive: true });
    await call("project.pack", { dir: refitSrc, outDir: refit, modName: "cmod_solo" });

    const tar = process.platform === "win32" ? path.join(process.env.SystemRoot, "System32", "tar.exe") : "tar";
    const zip = path.join(data, "Check Clothes.zip");
    execFileSync(tar, ["-a", "-cf", zip, "-C", mod, "."]);
    if (make) {
      fs.mkdirSync(make, { recursive: true });
      for (const f of ["Check Clothes", "Check Clothes.zip", "Check Refit"]) fs.cpSync(path.join(data, f), path.join(make, f), { recursive: true });
      maker.client.stop();
      bridge.client.stop();
      fs.rmSync(data, { recursive: true, force: true });
      console.log(`Made in ${make}`);
      process.exit(0);
    }

    call = bridge.call;
    maker.client.stop();
    const t = Date.now();
    const m = await core.readClothingMod(call, [mod]);
    const took = ((Date.now() - t) / 1000).toFixed(1);
    const piece = (slot) => m.pieces.find((p) => p.slot === slot);
    const bodies = (p) => (p?.refits ?? []).map((r) => `${r.body} ${r.files}`).join(", ");
    check("a mod read: a piece for each thing to wear, in the Wardrobe's order", m.pieces.map((p) => p.slot).join(",") === "head,face,outer_torso,feet", `${m.pieces.map((p) => p.name).join(", ")}; ${took} s`);
    const b = piece("feet");
    check("the boots' three colors, two of them over several lines, with the mod's own names", b?.colors.map((c) => c.record).join(",") === "Items.cmod_boots_red,Items.cmod_boots_blue,Items.cmod_boots_gold" && b.name === "Check Boots" && b.colors[1].name === "Check Boots blue" && b.colors[1].label === "blue", JSON.stringify(b?.colors[1]));
    check("the boots' refits by {body}", bodies(b) === "base_body 2, ebb 1", bodies(b));
    check("the boots' material and texture counted, down through the mesh", b?.files === 14 && b.bytes > 0 && !b.notes.length, `${b?.files} files, ${b?.bytes} bytes ${b?.notes.join(" ")}`);
    const h = piece("head");
    check("the hat's refit by its body= condition", bodies(h) === "ebb 1", bodies(h));
    check("one entity, several pieces: the hat doesn't count the boots' meshes", h?.files === 6 && !h.refits.some((r) => r.body === "base_body"), `${h?.files} files`);
    const g = piece("outer_torso");
    check("the bag through its part's .ent, two records of one piece, its Equipment-EX slot", g?.files === 6 && g.colors.length === 2 && g.placement.join() === "Back", `${g?.files} files, ${g?.colors.length} records`);
    check("the bag's look, that the entity leads to by its own name (None), found; its name from names written with _", !g?.notes.length && g?.name === "check bag", `${g?.name}; ${g?.notes.join(" ")}`);
    check("an entity from another mod is said, not guessed", /isn't listed by this mod/.test(piece("face")?.notes.join(" ")) && piece("face").files === 0, piece("face")?.notes.join(" "));
    check("the knife left out, the item on the game's own boots said", !JSON.stringify(m.pieces).includes("knife") && /^1 more item uses the game's own clothes/.test(m.notes[0] ?? ""), m.notes.join(" "));
    check("the file nobody uses, counted", m.unused.files === 1 && m.unused.replacing === 0, `${m.unused.files}`);
    const own = [...core.archiveSizes(path.join(archives, "cmod.archive")).values()].reduce((n, x) => n + x, 0);
    check("sizes from the archive's own list, together under the archive's size", own > 0 && own < m.archives[0].bytes, `${own} of ${m.archives[0].bytes}`);

    // The lists of which files hang on what, for leaving parts out (EDGEdeck #22) and taking some along (NMc).
    check("no lists unless asked for", !m.lists && !JSON.stringify(m).includes("Hashes"));
    const l = await core.readClothingMod(call, [mod, path.join(data, "Check Refit")], { files: true });
    const called = (hashes) => hashes.map((x) => l.lists.paths[x]?.replace("cmod\\", "") ?? x).sort();
    const shoe = l.pieces.find((p) => p.slot === "feet");
    const red = called(shoe.colors[0].fileHashes);
    check("a color's files: its own material and texture, not the other colors'", red.includes("boots\\red.mi") && red.includes("boots\\red_d.xbm") && !red.some((f) => /blue|gold/.test(f)), red.join(", "));
    const onBody = Object.fromEntries(shoe.refits.map((r) => [r.body, called(r.fileHashes)]));
    check("a body's files: its own refit, and base_body's where it has none", onBody.ebb.includes("boots\\ebb\\w_boots.mesh") && onBody.ebb.includes("boots\\base_body\\m_boots.mesh") && !onBody.ebb.includes("boots\\base_body\\w_boots.mesh") && !onBody.ebb.some((f) => /solo/.test(f)), onBody.ebb.join(", "));
    check("a body without a refit of these gets base_body's", called(shoe.otherBodyHashes).join() === onBody.base_body.join());
    const cap = l.pieces.find((p) => p.slot === "head");
    const [capEbb, capOther] = [called(cap.refits[0].fileHashes), called(cap.otherBodyHashes)];
    check("a body= look: its own mesh for that body, the plain one for the others", capEbb.includes("hat\\hat_ebb.mesh") && !capEbb.includes("hat\\hat.mesh") && capOther.includes("hat\\hat.mesh") && !capOther.includes("hat\\hat_ebb.mesh"));
    /** The rule as it is written at ModFileLists. */
    const needed = (kept, bodies) => {
      const out = new Set(l.lists.always);
      for (const p of l.pieces) {
        const fits = new Set(bodies.flatMap((x) => p.refits.find((r) => r.body === x)?.fileHashes ?? p.otherBodyHashes));
        for (const c of p.colors) if (kept(c.record)) for (const f of c.fileHashes) if (fits.has(f)) out.add(f);
      }
      return out;
    };
    const everything = needed(() => true, [...l.refits.map((r) => r.body), "base_body"]);
    const inMods = [archives, refit].flatMap((d) => fs.readdirSync(d).filter((f) => f.endsWith(".archive")).flatMap((f) => [...core.archiveSizes(path.join(d, f)).keys()]));
    check("everything kept: every file but the unplaced one", new Set(inMods).size === everything.size + 1 && called(l.lists.unplaced).join() === "spare\\nobody_d.xbm" && !everything.has(l.lists.unplaced[0]), `${everything.size} of ${new Set(inMods).size}; unplaced ${called(l.lists.unplaced)}`);
    const few = called([...needed((r) => r === "Items.cmod_boots_blue", ["ebb"])]);
    check("only the blue boots for ebb kept", few.join() === ["boots\\base_body\\m_boots.mesh", "boots\\boots.ent", "boots\\ebb\\w_boots.mesh", "boots\\leather.mi", "boots\\leather_d.xbm", "cmod.app", "cmod.csv", "cmod.ent", "words.json"].join(), few.join(", "));
    check("nothing unsure, all needed by all named", l.pieces.every((p) => p.slot === "face" || p.unsure === false) && called(l.lists.always).join() === "cmod.csv,words.json", called(l.lists.always).join(", "));

    const before = fs.readFileSync(zip);
    const z = await core.readClothingMod(call, [zip, path.join(data, "Check Refit")]);
    check("the same from a .zip, with a separate refit beside it", z.pieces.length === 4 && bodies(z.pieces.find((p) => p.slot === "feet")) === "base_body 2, ebb 1, solo 1" && z.refits.map((r) => r.body).join() === "base_body,ebb,solo", z.refits.map((r) => r.body).join(", "));
    check("the download is as it was", before.equals(fs.readFileSync(zip)));
    check("a refit added later is the same mod on the list", (await core.readClothingMod(call, [zip])).id === z.id && z.id !== m.id);
    const alone = await refuses(() => core.readClothingMod(call, [path.join(data, "Check Refit")]));
    check("a refit alone says it needs its main mod", /together with its main mod/.test(alone), alone);

    core.keepClothingMod(m);
    core.keepClothingMod(z);
    check("kept for the view, and told when the mod changes", core.keptClothingMods().length === 2 && !core.clothingModChanged(z));
    fs.appendFileSync(zip, "x");
    check("a changed download is noticed", core.clothingModChanged(z));
    core.forgetClothingMod(z.id);
    core.forgetClothingMod("../../x");
    check("taken off the list, its file left where it is", core.keptClothingMods().length === 1 && fs.existsSync(zip));
    check("nothing of the mod kept but what was read", fs.readdirSync(path.join(process.env.EDGENPC_DATA, "clothing-mods")).join() === `${m.id}.json` && !fs.readdirSync(os.tmpdir()).some((f) => f.startsWith("edgenpc-mod-") && !f.startsWith("edgenpc-mod-check-") && fs.statSync(path.join(os.tmpdir(), f)).mtimeMs > t));

    // The MCP server, its own REDbridge.
    const mcpRequire = createRequire(path.resolve(here, "../../../packages/edgenpc-mcp/package.json"));
    const { Client } = mcpRequire("@modelcontextprotocol/sdk/client/index.js");
    const { StdioClientTransport } = mcpRequire("@modelcontextprotocol/sdk/client/stdio.js");
    const client = new Client({ name: "mod-check", version: "1" });
    await client.connect(new StdioClientTransport({ command: process.execPath, args: [path.resolve(here, "../dist/mcp/edgenpc-mcp.cjs")], env: { ...process.env }, stderr: "ignore" }));
    const ask = async (args) => { const r = await client.callTool({ name: "npc_clothing_mod", arguments: args }, undefined, { timeout: 5 * 60_000 }); return { error: r.isError, text: r.content.map((c) => c.text).join("\n") }; };
    const told = await ask({ files: [mod] });
    check("npc_clothing_mod reads it", !told.error && /Check Boots/.test(told.text) && /base_body \(2 files/.test(told.text), told.text.replace(/\s+/g, " ").slice(-700));
    const kept = await ask({});
    check("npc_clothing_mod with no file lists the ones read", !kept.error && /Check Clothes/.test(kept.text), kept.text.slice(0, 120).replace(/\s+/g, " "));
    const lost = await ask({ files: [path.join(data, "gone.zip")] });
    check("npc_clothing_mod says what is missing", lost.error && /There is no/.test(lost.text), lost.text);
    const off = await ask({ forget: "Check Clothes" });
    check("npc_clothing_mod takes one off the list", !off.error && !core.keptClothingMods().length && fs.existsSync(mod), off.text.replace(/\s+/g, " "));
    await client.close();
  } finally {
    maker.client.stop();
    bridge.client.stop();
  }
}

fs.rmSync(data, { recursive: true, force: true });
console.log(failed ? `${failed} failed` : "all passed");
process.exit(failed ? 1 : 0);
