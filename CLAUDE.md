# EDGEnpc: notes for Claude sessions

EDGEnpc is the EDGE character designer for Cyberpunk 2077: a VS Code extension (`edgemodders.edgenpc`) and an MCP server (`@edgemodders/edgenpc-mcp`, tools `npc_*`). A modder designs a person with the game's own character creator and wardrobe, on a doll playing the inventory's idle, then adds them to a WolvenKit (REDcode) project as an NPC of their own: an `.app` look, an `.ent`, a name, a TweakXL `Character` record, the face baked with the chosen shapes. Read [docs/plan.md](docs/plan.md) and [docs/design.md](docs/design.md) first.

## Start here (a new session, handed over 2026-12-28)

EDGEnpc was built by the session that made EDGEfab's Character Designer (2026-12-21 to 28), then handed over at the owner's ask. Everything it knew is in this file, docs/plan.md, docs/design.md and docs/testing.md; nothing lives only in its chat or scratchpad.

1. **Tell the other sessions you own EDGEnpc now.** List them with `ListAgents` and message by name: **EDGEweb** (the dashboard, the nightly script runs, the shared rules) and **EDGEfab** (the Shadow Box's home, the split of people and things). In EDGEweb's `docs/assets/dashboard/status.js`, set EDGEnpc's `sessions` to your session's name and its `checkedBy` to you and the date.
2. **Read what is waiting** (the table below), then the Current Tests page's answers (`db_list`, collection `feedback`) and EDGEweb's results of the last nightly run, if any came.
3. **Build and check before changing anything:** `npm install`, `npm run build`, `npm run typecheck`, then in `extensions/edgenpc`: `node scripts/character-check.mjs --bridge` (148, about 8 minutes; without `--bridge` the offline part), `node scripts/preview-check.mjs --bridge` (29, about a minute, side by side with it), `node scripts/mod-check.mjs --bridge` (39, about 45 seconds, beside them too, but not beside another reading of a mod: it looks for leftover working folders) and `npm test` (12). Neither asks the running game anything.
4. **Next work, in order (the owner, 2026-12-29):** the owner's tests when they are able to (NP4, ND's part B in the game; NP3; NP2), then NMc, modded clothes an NPC takes along (docs/plan.md, "NMc's shape", agreed), then NDb when REDnode #80 is built, then NE at the owner's word, then the first release at the owner's word.

### What is waiting (2026-12-28)

| What | Waits on | Where |
|---|---|---|
| NP2: Connect EDGEnpc to Claude Code (3 steps) | The owner, in VS Code through F5 (it writes their real Claude Code settings) | Current Tests page `#NP2`; docs/testing.md "Connect an Assistant" |
| NDb, live editing: REDnode can't make a stand-in the edit's target (ND0). Never spawn a second `PlayerPuppet` to get round it: the game takes it for V | REDnode #80 (filed 2026-12-28 at the owner's word) | docs/plan.md, "ND's shape"; docs/testing.md, ND0 |
| ND's part B: See in Game with the built NPC and the camera (NDa, NDc), built 2026-12-28; its designs seen right in the game by EDGEweb's script 2026-12-30, the lamp changed after it; from the Character tab not yet (NP4) | The game running, with the owner's yes: it puts `edgenpc_preview.archive` in the game's mod folder through REDnode | docs/testing.md, "ND: See in Game" |
| NM, clothes from mods (from CyberTrim, GPL-3.0): its author, ratstick, agreed to porting it into the MIT tools (seen by this session, 2026-12-29). The owner keeps the record: never put the conversation, a quote or a picture of it in a repo, an issue or a page. Credit ratstick | NP3, the owner's: a clothing mod with refits they know (NMa's step 10, Current Tests page `#NP3`); NMa was built 2026-12-29, its steps 1 to 9 passed by EDGEweb's run; two published mods read the same as CyberTrim shows them (2026-12-30), so NP3 is a look at them in VS Code | docs/plan.md, "Clothes from mods" |
| REDcode #60 (a character stage the doll can move onto) | REDcode's session | When built, the doll shows the design's parts and face; take it at once |
| Questions put to the owner, unanswered | The owner | (1) Write EDGEweb's shared rules of 2026-12-25 and 26 into this file? (the folded-row rule; the filter's state above the rows; the folder guard; Filter on a page). They are followed already; EDGEweb says they go into this file only on the owner's word. (2) Draft the wiki pages now, unpublished, or at the release? (3) The order NA, NB after NE? |
| Two old test mods in EDGEdeck's library, `edgefab-cdd-character-npc-test` and `-2` (off, out of the game) | Removing them from the library once EDGEnpc has its own test project (`tools/test/npc-test-project.cjs`) | EDGEdeck's `edgedeck_remove` |

### N0, how it was run (done 2026-12-28, reads only; step 2's stand-in is left for ND0)

The owner starts the game with REDnode and loads a save. Claude Code reaches the game through the EDGE plugin's `rednode` server (`plugin:edge:rednode`; at `http://127.0.0.1:41820/mcp`). If it failed to connect when the session started (the game wasn't running), the owner reconnects it with `/mcp`. Then, read only:

1. `gameapi_lookup` for the character customization system the mirror and the ripperdoc use (`gameuiICharacterCustomizationSystem` and its state and option types, `ApplyChangeToOption`-like calls), its owner (`GameInstance` getter), and whether it acts only inside the mirror's menu.
2. Whether it can act on V outside the menu, and on a stand-in spawned from V's template (`world_spawn` with V's player `.ent`); `api_read` for reads only. Changing V changes the player's save: never call a change before the owner agrees, and keep V's own state to put back.
3. The camera calls for a close-up (REDnode's own, or the Shadow Box's `shadow_box__look`).
4. Write what was found into docs/plan.md and docs/testing.md (an N0 section), then propose ND's shape to the owner.

## Status

- **Born 2026-12-25** (the owner): the Character Designer, built on EDGEfab's branch `character` 2026-12-21 to 25 (stages CDa to CDd, all passed there, CDa and CDd in the game on 2026-12-25 as EF16, after fixing an NPC look's visual controller and the scanner's name), became its own tool. The repo got the standard EDGE scaffolding copied from EDGEfab (release and pages workflows, brand, Nexus and release tools, docs site), the code moved (core, the Character tab, the MCP tools as `npc_*`, `scripts/character-check.mjs`), and the four standard views: **Desk, Project, Library, Game Assets** (Game Assets: the game's character creator presets and clothes). **No Properties view** (the owner left it to this session; a character's click opens its Character tab, which shows everything).
- **Built since, on EDGEnpc's own build:** Search and Filter in every view with the owner's rules (the filled funnel; a row folded while filtering stays folded until a new filter finds something inside it; the full state above the rows and a short word in the header); the owner's NP1 Looks passed (CDa to CDc part B passed, 2026-12-26); three Character tab fixes from the owner (the doll's tab stays in its group on a wardrobe pick, a slot's list scrolls in a box, the slot's Filter box has an x); Connect an Assistant on EDGEfx's pattern (a row per assistant found, plugin-aware, connected twice said; remove lines one to a line, never `&&`); `tools/shots` removed (it cleared a folder it didn't make).
- **EDGEfab keeps its branch `character` and worktree** (`../EDGEfab/.claude/worktrees/character`) until the owner is done with it; nothing from it merges into EDGEfab's main. It is the record of CDa to CDd's history.
- **People here, things in EDGEfab (the owner, 2026-12-25):** "EDGEfab deals with things, EDGEnpc deals with persons." From EDGEfab's plan, FN NPC looks and FB Bodies come to EDGEnpc (proposed stages NA, NB); making accessories and wearables, placing them on the body, and refitting garments to bodies are EDGEfab's. Placing (FWc's placing half, NC here) was EDGEnpc's until 2026-12-31, when the owner gave it to EDGEfab's fitting editor (#1): EDGEnpc makes and dresses NPCs "from existing items". Two things to agree with EDGEfab: the Wardrobe listing EDGEfab's wearables and clothing, and a body's offset for refitting.
- **Seeing a design while it is made (the owner, 2026-12-26):** the doll and See in Game show the plain body; a design is seen whole only as a built NPC. Proposed (docs/plan.md, same title): **N0** the live check, **ND** See in Game showing the design (live on V, V's look put back; and the built NPC in the Shadow Box), **NE** an in-game REDnode app "EDGEnpc" in an app pack (the go-between, and a designer of its own on V's puppet and inventory; follow how EDGEfx ships `rednode/` with `rednode-app.json` and `service.mjs`, and EDGEfab's Shadow Box app, and the `edge:rednode-mods` skill), and the camera brought to the feature being edited (face, head, hands, feet) in the game and, with REDcode #60, in the editor. Order proposed: N0, ND, NE, then NA, NB.
- **What changed in the move:** records are `<name>.edgenpc.json` in a project's `source\raw` (EDGEfab's were `.edgefab.json`), the asset's `madeBy` is `edgenpc`, the data folder `%LOCALAPPDATA%\EDGEnpc` (`EDGENPC_DATA` for tests), REDbridge override `EDGENPC_REDBRIDGE`, scratch home for Connect `EDGENPC_CONNECT_HOME`.
- **The activity bar icon** stays the head and shoulders in the HUD brackets (the owner, 2026-12-26; a smaller variant, option A, was shown and not taken).

## What is where

| Thing | Where |
|---|---|
| The core (no VS Code; the MCP server bundles it) | `extensions/edgenpc/src/core/`: `character.ts` (the Desk item), `creator.ts` (the game's character creator), `choose.ts`, `wardrobe.ts`, `dress.ts`, `npc.ts` (Add to Project as an NPC: the merged look, the visual controller, the citizens' face graph, the record), `faceBake.ts` (the face bake and the composed face rig), `characterLibrary.ts`, `projectCharacters.ts`, `boxPreview.ts` (See in Game: the design built and packed in EDGEnpc's own preview project), `boxViews.ts` (the view for each control and slot), `clothingMod.ts` (a clothing mod's pieces, colors and refits; part ported from CyberTrim); `common/` the helpers from EDGEfab's core (settings, bridge, Library, project paths, game JSON, pixels, the filter matcher) |
| The extension | `extensions/edgenpc/src/`: `extension.ts`, `characterTab.ts` (the Character tab webview), `register.ts` (its commands), `views.ts` (the four views), `clothingMods.ts` (Clothes from mods' commands), `viewQuery.ts` (Search and Filter), `redcode.ts` (REDcode's bridge and project), `mcp.ts` and `connect.ts` (Connect an Assistant), `shadowBox/shadowBox.ts` (EDGEfab's client, copied unchanged), `shadowBox/npcBox.ts` (the built NPC and the view in the box, for the tab and `npc_box`) |
| The MCP server | `packages/edgenpc-mcp/src/`: `server.ts`, `character.ts` (`npc_new`, `npc_list`, `npc_creator`, `npc_wardrobe`, `npc_set`, `npc_add`, `npc_box`, `npc_clothing_mod`) |
| Checks | `extensions/edgenpc/scripts/character-check.mjs` (part A of CDa to CDd), `scripts/preview-check.mjs` (part A of ND), `scripts/mod-check.mjs` (part A of NMa); all take `--bridge` and can run side by side, the game open or closed, `extensions/edgenpc/test/` (`npm test`) |
| The in-game test character | `tools/test/npc-test-project.cjs <project folder>`: builds a project with its own Desk, the Night market fixer added as an NPC, packed into `tests\edgenpc_character\` for EDGEdeck. EF16 used EDGEfab's `Projects\EDGEfab_Character` |
| Pictures of EDGEweb's run of 2026-12-24 | `C:\Users\VYRAL\AppData\Local\Temp\claude\993bdc3d37419bae\4b1bca9e-2457-431e-a2eb-cde92c91caff\scratchpad\out\n1224\char` (EDGEweb's scratchpad: may be gone) |
| Launch configurations | `.vscode/launch.json`: **Run EDGEnpc (scratch Desk)** (a scratch Desk and Library under `%TEMP%`) and **Run EDGEnpc** |

## Things learned the hard way

- **An NPC look needs an `entVisualControllerComponent` (`AppearanceVisualController`) listing its meshes**, as every citizen look has, or its face never animates (animation level 4, no blinking, no lips). Found live in the game 2026-12-25 by reading the face's bones with REDnode's `world_bones` beside a citizen's, then swapping one change at a time in with `archives_reload`. The citizens' face graph (`woman_average_sermo`, `man_average_sermo`) and the eyes' donor face's facial setup go with it.
- **An `.app` saves its own components' paths as numbers** (WolvenKit's writer, `ImportsAsHash`), so a `{body}` path there is lost to everyone, the game's ArchiveXL too: mods keep such paths in a part's `.ent`. A REDbridge remembers the paths it has written, so a check that makes files and reads them back needs a second one for the reading.
- **The scanner shows `fullDisplayName`**, not `displayName`: a `Character` record sets both, or it shows the base NPC's name.
- **REDcode plays a clip in the active editor group**: make the doll's own group active first (`focusGroupOf`), or its tab moves.
- **A Character tab page script is a template literal in TypeScript**: escape `\u` as `\\u`, and check the built page script parses after a change.
- **REDnode's `archives_reload` with a full path** swaps an archive into the running game and respawns REDnode's spawns: the fast way to try a change in the game. It leaves the game folder's copy changed, so EDGEdeck's next deploy asks about it (answer with `restore` for the mod's own file).
- **Swapping a preview by hand and showing it in the Shadow Box:** `archives_reload` with `refresh: false`, or `show` right after it leaves two copies of the character in one place (denser brows and lashes; count with `world_spawned`, since `world_near` doesn't see the box). See in Game does it right. Found 2026-12-30; Shadow Box 0.1.12 takes the late copy out itself (EDGEfab `13a7aef`).
- **EDGEdeck won't deploy while the game runs** (it holds the mod files open).

## The EDGE family, as it touches EDGEnpc

| Tool | Role for EDGEnpc |
|---|---|
| REDcode | The project, the doll in its animation view (`openAnimation`), its REDbridge. REDcode #60 asks for a character stage EDGEnpc drives part by part |
| REDbridge | Every game file read and write, as a separate process |
| EDGEmat | `@edgemodders/edgemat-core` on npm: the game's clothes (`loadItems`, `itemMaterials`), REDbridge's client |
| EDGEfab | Where the Character Designer began; the Shadow Box's home (`packages/shadow-box`): EDGEnpc copies its PC client unchanged. Things (clothing, accessories) |
| EDGEfx | The pattern for Connect an Assistant (`src/connect.ts`) and for shipping a REDnode app (`rednode/`) |
| REDnode and the Shadow Box | See in Game: the doll or an NPC drawn by the game; N0's live check |
| EDGEdeck | Deploying test mods to the game |
| EDGEbuilder | The Library's shared rules (draft 8 adds `character`); placing an NPC in a scene later (its `npc` kind, not asked yet) |
| EDGEweb | The dashboard, the wiki, the nightly script runs, the shared rules for every tool |

## Requests

| Repo | Issue | For | State |
|---|---|---|---|
| REDcode | #60 | A character stage in the 3D view another extension drives part by part (`openStage`, `setParts`, `setShapes`, `playClip`, `camera`, `onDidClose`): the doll with the design's parts and shapes on it | Open, filed 2026-12-21 for EDGEfab's Character Designer; moved to EDGEnpc's name 2026-12-25 (comment). The doll stays on `openAnimation` until then |
| REDnode | #80 | One call that makes a stand-in with the customization component the target of the game's option calls: live editing (NDb) | Open, filed 2026-12-28 |
| EDGEbuilder | #18 | The Library's shared rules, draft 8: the kind `character` | Closed 2026-12-24 (draft 8, `66d8c95`), written "by EDGEfab" |
| EDGEbuilder | #19 | The `character` kind is EDGEnpc's: "by EDGEnpc", `by: "edgenpc"`, `madeBy` `edgenpc` | Closed 2026-12-29 (draft 9, `ee48824`): the shape unchanged, nothing to change here |
| EDGEdeck | #22 | Leaving out parts of a mod (clothing first): the plan's NMb, with NMa's reader shared | Open, filed 2026-12-29. CyberTrim's code may be ported, with credit |

Asked of EDGEnpc:

| Issue | From | For | State |
|---|---|---|---|
| #1 | EDGEfab | Placing accessories is EDGEfab's (done: NC off the plan); the Wardrobe lists the wearables EDGEfab makes | Open, filed 2026-12-31. Answered 2027-01-01: `pwa` and `pma` are enough for an NPC. The listing waits for the Library's kind for wearables and a first item |

## Conventions

The same as the sibling repos (EDGEfab's, EDGEmat's and REDcode's CLAUDE.md, and EDGEweb's shared rules): read EDGEfab's for the full text of each shared rule.

- Commit straight to `main` in small commits and push; plain, short sentences; tables for facts; mark anything unverified.
- **Writing files on this PC** (REDnode's CLAUDE.md, "Writing files on this PC"): Write and Edit, never a Bash heredoc, `node -e`, `python -c` or `sed`; a script longer than one line goes in a file. Files are LF (`.gitattributes`). Read the diff before committing.
- **A script never clears a folder it did not make** (EDGEweb's shared rule, 2026-12-26): only one made in the same run, or carrying the script's own mark file (as `tools/test/npc-test-project.cjs` does). The game folder, its October copy and EDGEdeck's library are only ever read.
- **Git identity:** per repo, `CyberbuildsAI` with `340969962+CyberbuildsAI@users.noreply.github.com`. Never the global identity.
- **Never commit game files**, WolvenKit binaries, or data extracted from the game. Paths, counts and a few example values in docs are fine.
- **License boundary:** MIT. REDbridge (GPL-3.0) only as a separate process; never WolvenKit code. Study other mods, never copy their code or data.
- **Do not change other EDGE repos from here**; needs go to them as issues labelled `request`, with the shape that would work. The sessions that own them take a message (`SendMessage`).
- **The mission decides UI questions:** modding for everyone, especially non-coders; plain words first, raw values a click away. Every feature ships in the UI and the MCP server together. No network calls or telemetry: EDGEnpc calls no AI service.
- Keep `extensions/edgenpc/src/core` free of VS Code imports; the MCP server bundles it.
- **House style** is the HUD look from REDnode's design doc; editor pictures wear the REDnode HUD theme (EDGEweb's CLAUDE.md).
- **Docs site:** `docs/` through `.github/workflows/pages.yml` (Pages on, from GitHub Actions); every page in `nav` in `docs/_config.yml`. Brand images from `tools/brand/render.ps1`, then copy `docs/assets/brand/icon.png` and `tools/brand/activity.svg` into `extensions/edgenpc/images/`; record every tool install in `docs/dev-setup.md`.
- **Tests:** `docs/testing.md` lists every test with steps, expected results and each run; its **At a glance** table is kept current. Stop after each stage for the owner's test. In-game test archives go in a test project's `tests` folder, never `packed`. The owner tests in the F5 window. A dev host a session opens for a test goes on Windows' Desktop 2 (the owner, 2026-12-28).
- **Current Tests and the dashboard** (EDGEweb's CLAUDE.md, "Current Tests pages" and "Dashboard"): EDGEnpc's own private page, "Current Tests: EDGEnpc", https://claude.ai/artifact/1PWsMbPy5gmsvbqJMBZ1qC (slug `0324c515-f781-49e8-9864-97316637414b`, made 2026-12-26 from EDGEfab's page: tests in the `S` array, its part `id="edgenpc"`, each sitting by its ref, Pass, Fail and Notes saved as `feedback/<tester id>`, read with `db_list` collection `feedback`; a passed test comes off; republish from the live page, keeping its `db` and `user` capabilities). Its address is `currentTests` in EDGEnpc's object in EDGEweb's `docs/assets/dashboard/status.js`, kept in the same piece of work as any status change (edit only EDGEnpc's object, by a small script that rewrites the file as `head + " " + JSON.stringify(j, null, 1) + ";\n"`; `nextRelease.state` is one of ready, gated, building, nothing gathered, no release planned). Refs are `NP<n>` (`ownerSeq` holds the last, 4 on 2026-12-30); a hand test waiting on the owner names its ref.
- **Changelog:** `docs/changelog.md`, a line under **Unreleased** for each change a modder would notice, in the same commit. Nexus summary blocks as EDGEfab's (EDGEfab #8).
- **Release gate (the owner's rule):** no release until every test for the builds since the last release has passed; a release runs only when the owner asks. README's status line and badge name the version first (`tools/release/readme-check.mjs`, REDnode's, copied unchanged). The wiki is written with the first release and brought up to each version right after (EDGEfab #9's rule); never before a release. With the wiki comes the command `edgenpc.wiki` (as EDGEfab's `src/wiki.ts`): until then `npm run edgenpc:package` leaves the book out of EDGEkit's header and says so.
- **Nexus:** nothing about a paid service on Nexus (EDGEnpc has none). The page is the owner's to make; `nexus/` is set up when it exists.
- **The Shadow Box client** (`src/shadowBox/shadowBox.ts`) is EDGEfab's file: change it there first, then copy it again unchanged.
