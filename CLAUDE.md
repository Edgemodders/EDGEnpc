# EDGEnpc: notes for Claude sessions

EDGEnpc is the EDGE character designer for Cyberpunk 2077: a VS Code extension (`edgemodders.edgenpc`) and an MCP server (`@edgemodders/edgenpc-mcp`, tools `npc_*`). A modder designs a person with the game's own character creator and wardrobe, on a doll playing the inventory's idle, then adds them to a WolvenKit (REDcode) project as an NPC of their own: an `.app` look, an `.ent`, a name, a TweakXL `Character` record, the face baked with the chosen shapes. Read [docs/plan.md](docs/plan.md) and [docs/design.md](docs/design.md) first.

## Status and next step

- **Born 2026-12-25** (the owner): the Character Designer, built on EDGEfab's branch `character` 2026-12-21 to 25 by this session (stages CDa to CDd, all passed there, CDa and CDd in the game on 2026-12-25), becomes its own tool, owned by this session. The repo got the standard EDGE scaffolding copied from EDGEfab (release and pages workflows, brand, Nexus and release tools, docs site), the code moved (core, the Character tab, the MCP tools as `npc_*`, `scripts/character-check.mjs`), and the four standard views: **Desk, Project, Library, Game Assets** (Game Assets: the game's character creator presets and clothes). **No Properties view** (the owner left it to this session; a character's click opens its Character tab, which shows everything). Part A passes on EDGEnpc's build (78 offline, 150 with `--bridge`).
- **EDGEfab keeps its branch `character` and worktree** until the owner is done with it (EDGEfab's session asked, 2026-12-25); nothing from it merges into EDGEfab's main. EDGEfab's docs (plan.md's Character Designer section, CLAUDE.md's CD bullet) are EDGEfab's session's to change, after the owner says where the rest of the character work goes (FWc, FWd accessories and gadgets on the doll, FN NPC looks, FB bodies).
- **People here, things in EDGEfab (the owner, 2026-12-25):** "EDGEfab deals with things, EDGEnpc deals with persons." From EDGEfab's plan, FN NPC looks and FB Bodies come to EDGEnpc (proposed stages NA, NB), and FWc's placing half (NC Accessories on the doll); making accessories and wearables (FWc's making half, FWd) and refitting garments to bodies stay EDGEfab's. docs/plan.md, "People here, things in EDGEfab". Stages are proposals until the owner's word.
- **Seeing a design while it is made (the owner, 2026-12-26):** the doll and See in Game show the plain body; a design is seen whole only as a built NPC. Proposed (docs/plan.md, same title): **N0** a live check with REDnode in the running game (the game's character customization system the mirror uses, on V or a stand-in; camera calls), **ND** See in Game showing the design (live on V, V's look put back; and the built NPC in the Shadow Box), **NE** an in-game REDnode app "EDGEnpc" in an app pack (the go-between, and a designer of its own on V's puppet and inventory), and the camera brought to the feature being edited (face, head, hands, feet) in the game and, with REDcode #60, in the editor. The owner runs the game for N0 when back at the PC; N0 first.
- **Next:** part B of CDa to CDd again on EDGEnpc's build (EDGEweb's script); a Current Tests page and a dashboard entry of EDGEnpc's own; EDGEbuilder's shared Library rules (draft 8's `character` kind says "by EDGEfab": ask for EDGEnpc); REDcode #60 under EDGEnpc's name; the first release at the owner's word.
- **What changed in the move:** records are `<name>.edgenpc.json` in a project's `source\raw` (EDGEfab's were `.edgefab.json`), the asset's `madeBy` is `edgenpc`, the data folder `%LOCALAPPDATA%\EDGEnpc` (`EDGENPC_DATA` for tests), REDbridge override `EDGENPC_REDBRIDGE`.

## The EDGE family, as it touches EDGEnpc

| Tool | Role for EDGEnpc |
|---|---|
| REDcode | The project, the doll in its animation view (`openAnimation`), its REDbridge. REDcode #60 asks for a character stage EDGEnpc drives part by part |
| REDbridge | Every game file read and write, as a separate process |
| EDGEmat | `@edgemodders/edgemat-core` on npm: the game's clothes (`loadItems`, `itemMaterials`), REDbridge's client |
| EDGEfab | Where the Character Designer began; the Shadow Box's home (`packages/shadow-box`): EDGEnpc copies its PC client unchanged |
| REDnode and the Shadow Box | See in Game: the doll or an NPC drawn by the game |
| EDGEdeck | Deploying test mods to the game |
| EDGEbuilder | The Library's shared rules (draft 8 adds `character`); placing an NPC in a scene later (its `npc` kind, not asked yet) |

## Requests

| Repo | Issue | For | State |
|---|---|---|---|
| REDcode | #60 | A character stage in the 3D view another extension drives part by part (`openStage`, `setParts`, `setShapes`, `playClip`, `camera`, `onDidClose`): the doll with the design's parts and shapes on it | Open, filed 2026-12-21 for EDGEfab's Character Designer; moved to EDGEnpc's name 2026-12-25 (comment). The doll stays on `openAnimation` until then |
| EDGEbuilder | #18 | The Library's shared rules, draft 8: the kind `character` | Closed 2026-12-24 (draft 8, `66d8c95`), written "by EDGEfab" |
| EDGEbuilder | #19 | The `character` kind is EDGEnpc's: "by EDGEnpc", `by: "edgenpc"`, `madeBy` `edgenpc` | Open, filed 2026-12-25. EDGEnpc's first release waits for it |

## Conventions

The same as the sibling repos (EDGEfab's, EDGEmat's and REDcode's CLAUDE.md): read EDGEfab's for the full text of each shared rule.

- Commit straight to `main` in small commits and push; plain, short sentences; tables for facts; mark anything unverified.
- **Writing files on this PC** (REDnode's CLAUDE.md, "Writing files on this PC"): Write and Edit, never a Bash heredoc, `node -e`, `python -c` or `sed`; a script longer than one line goes in a file. Files are LF (`.gitattributes`). Read the diff before committing.
- **Git identity:** per repo, `CyberbuildsAI` with `340969962+CyberbuildsAI@users.noreply.github.com`. Never the global identity.
- **Never commit game files**, WolvenKit binaries, or data extracted from the game. Paths, counts and a few example values in docs are fine.
- **License boundary:** MIT. REDbridge (GPL-3.0) only as a separate process; never WolvenKit code. Study other mods, never copy their code or data.
- **Do not change other EDGE repos from here**; needs go to them as issues labelled `request`, with the shape that would work.
- **The mission decides UI questions:** modding for everyone, especially non-coders; plain words first, raw values a click away. Every feature ships in the UI and the MCP server together. No network calls or telemetry: EDGEnpc calls no AI service.
- Keep `extensions/edgenpc/src/core` free of VS Code imports; the MCP server bundles it.
- **House style** is the HUD look from REDnode's design doc; editor pictures wear the REDnode HUD theme (EDGEweb's CLAUDE.md).
- **Docs site:** `docs/` through `.github/workflows/pages.yml`; every page in `nav` in `docs/_config.yml`. Brand images from `tools/brand/render.ps1`; record every tool install in `docs/dev-setup.md`.
- **Tests:** `docs/testing.md` lists every test with steps, expected results and each run; its **At a glance** table is kept current. Stop after each stage for the owner's test. In-game test archives go in a test project's `tests` folder, never `packed`.
- **Current Tests and the dashboard** (EDGEweb's CLAUDE.md, "Current Tests pages" and "Dashboard"): EDGEnpc's own private page, "Current Tests: EDGEnpc", https://claude.ai/artifact/1PWsMbPy5gmsvbqJMBZ1qC (slug `0324c515-f781-49e8-9864-97316637414b`, made 2026-12-26 from EDGEfab's page: tests in the `S` array, its part `id="edgenpc"`, each sitting by its ref, Pass, Fail and Notes saved as `feedback/<tester id>`, read with `db_list` collection `feedback`; republish from the live page, keeping its `db` and `user` capabilities). Its address is `currentTests` in EDGEnpc's object in EDGEweb's `docs/assets/dashboard/status.js`, kept in the same piece of work as any status change. Refs are `NP<n>` (`ownerSeq` holds the last).
- **Changelog:** `docs/changelog.md`, a line under **Unreleased** for each change a modder would notice, in the same commit. Nexus summary blocks as EDGEfab's (EDGEfab #8).
- **Release gate (the owner's rule):** no release until every test for the builds since the last release has passed; a release runs only when the owner asks. README's status line and badge name the version first (`tools/release/readme-check.mjs`, REDnode's, copied unchanged). The wiki is brought up to the version right after (EDGEfab #9's rule).
- **Nexus:** nothing about a paid service on Nexus (EDGEnpc has none). The page is the owner's to make; `nexus/` is set up when it exists.
- **The Shadow Box client** (`src/shadowBox/shadowBox.ts`) is EDGEfab's file: change it there first, then copy it again unchanged.
