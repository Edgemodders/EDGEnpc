---
title: Tests
---

# Tests

Every test of EDGEnpc, with steps to run it again, what should be seen, and each run's result. The Character Designer's
four stages were built and first tested on EDGEfab's branch `character` (2026-12-21 to 25), before the owner made it a
tool of its own; their runs up to then are kept here as they were, with the tool names now EDGEnpc's. **Run on EDGEnpc's
own first build, 2026-12-25:** part A of all four passes, 78 checks offline and 150 with `--bridge` (game 2.5, REDbridge
0.25.0, the game closed). Parts B (VS Code) and C (the game) ran on EDGEfab's branch; part B runs again on EDGEnpc's
build, since its commands and views are EDGEnpc's own now.

Part A of every stage up to CDd is `node scripts/character-check.mjs` in `extensions/edgenpc` after `node esbuild.mjs`; with
`--bridge` it also reads the game's files through REDbridge (reads only). It writes only to scratch folders.

## At a glance

| Test | Kind | Phase | Last run | Result |
|---|---|---|---|---|
| [ND0: The trial on a stand-in](#nd0-the-trial-on-a-stand-in) | In the running game, by Claude, on a throwaway save | ND | 2026-12-28 | **Stopped at step 4**: the stand-in shows in the Shadow Box, but REDnode can't make it the edit's target (the game's call asks for a `PlayerPuppet`). No option was changed, on it or on V |
| [ND: See in Game](#nd-see-in-game) | Offline by Claude (a stand-in for the game, REDbridge reads); in the running game by script and with VS Code | ND | 2026-12-30 | Part A **pass** (29 checks, 21 of them offline). Part B: the game's pictures of steps 1, 2 and 4 to 8 by EDGEweb's script: **as expected** (runs 2 and 4), with the lamp and the face view changed between them. Step 10 **passed by EDGEweb's run** (2026-12-31). Steps 1 to 9 in the Character tab **not run** (NP4, the owner's) |
| [NMa: Read a clothing mod](#nma-read-a-clothing-mod) | Offline by Claude (a small mod the script makes, the MCP server, REDbridge reads); VS Code steps by script or the owner | NM | 2027-01-01 | Part A **pass** (39 checks, 7 of them offline). Part B: steps 1 to 9 **passed by EDGEweb's run** (`71a9fe9`); step 10: two published mods read as expected, in VS Code too (runs 4 and 5), the owner's own look **not done** (NP3) |
| [N0: The live check](#n0-the-live-check) | In the running game, by Claude, reads only | N0 | 2026-12-28 | **Done**: the game's customization system answers outside the mirror's menu |
| [Connect an Assistant](#connect-an-assistant) | Offline (unit tests, a scratch home and stand-in commands); in VS Code by the owner | EDGEnpc | 2026-12-26 | Part A **pass** (4 tests). Part B **not run** (3 steps, the owner's: they write the real settings) |
| [Views: The four views, Search and Filter](#views-the-four-views-search-and-filter) | In VS Code, by EDGEweb's script or the owner | EDGEnpc | 2026-12-28 | **Passed by EDGEweb's run** (by script: steps 1 to 8 on `5868509`, 9 to 12 on `6086fa2`) |
| [CDd: Into the game as an NPC](#cdd-into-the-game-as-an-npc) | Offline by Claude (a scratch Desk, Library and projects, the MCP server, REDbridge reads); VS Code steps by script or the owner; the game by the owner | CD (Character Designer), branch `character` | 2026-12-28 | Part A **pass** (78 checks, 150 with the game's files, with the face bake since run 2). Part B **passed by EDGEweb's run**, 2026-12-28, EDGEnpc's `5868509` (all 7, step 7's words brought up to EDGEnpc's own view). Part C **pass** (2026-12-25, EF16: steps 3 and 4 after two fixes found in the sitting, the face's visual controller and the scanner's name) |
| [CDc: The Wardrobe](#cdc-the-wardrobe) | Offline by Claude (a scratch Desk, a wardrobe made in the script, the MCP server, REDbridge reads); VS Code steps by script or the owner | CD (Character Designer), branch `character` | 2026-12-21 | Part A **pass** (65 checks, 111 with the game's files; 146 on `character` now). Part B **pass** (EDGEweb by script on `2806d46`: all 8; step 2's Look passed by the owner 2026-12-26, NP1); steps 1 to 11 passed by EDGEweb's run on EDGEnpc's `5868509`, 2026-12-28. Steps 12 and 13 (that run's two findings, fixed) passed by EDGEweb's run on `6086fa2`, 2026-12-28 |
| [CDb: Body and Face](#cdb-body-and-face) | Offline by Claude (a scratch Desk, a creator made in the script, the MCP server, REDbridge reads); VS Code steps by script or the owner | CD (Character Designer), branch `character` | 2026-12-21 | Part A **pass** (52 checks, 85 with the game's files; 146 on `character` now). Part B **pass** (EDGEweb by script on `2806d46`: all 10; step 1's Look passed by the owner 2026-12-26, NP1; passed by EDGEweb's run on EDGEnpc's `5868509`, 2026-12-28) |
| [CDa: The doll](#cda-the-doll) | Offline by Claude (a scratch Desk, the MCP server, REDbridge reads); VS Code steps by script or the owner; the game by the owner | CD (Character Designer), branch `character` | 2026-12-21 | Part A **pass** (33 checks, 44 with the game's files; 146 on `character` now). Part B **pass** (EDGEweb by script on `2806d46`: all 8; steps 2 and 3's Looks passed by the owner 2026-12-26, NP1; passed by EDGEweb's run on EDGEnpc's `5868509`, 2026-12-28). Part C **pass** (2026-12-25, EF16, all 3) |

## N0: The live check

Can a design be shown live in the running game? Read by Claude through REDnode; nothing in the game was changed.

**Before:** the game running with REDnode, a save loaded. Every call is a read (`gameapi_lookup`, `api_read`,
`game_state`, `shadow_box__state`).

| # | Do | Seen, 2026-12-28 (REDnode 0.105.1, a female V) |
|---|---|---|
| 1 | `GameInstance.GetCharacterCustomizationSystem` | A live `gameuiCharacterCustomizationSystem`, in the world, no menu open |
| 2 | Its `GetState` | A `gameuiCharacterCustomizationState`; `IsBodyGenderMale` false |
| 3 | Its `HasCharacterCustomizationComponent` on V | true |
| 4 | Its `GetHeadOptions`, and `GetUnitedOptions` with all three parts | Both empty: no edit is started outside the menu |
| 5 | Look up its functions | Start: `InitializeOptionsFromFinalizedState`, `ApplyEditTag`. Change: `ApplyChangeToOption`. Keep: `ReFinalizeState`, `FinalizeState`. Discard: `CancelFinalizedStateUpdate`. Target: `SetCustomizationOptionsResource`, which asks for a `PlayerPuppet` |
| 6 | Look up `entMorphTargetManagerComponent` and `entMorphTargetSkinnedMeshComponent` | No script functions: face shapes can't be set directly |
| 7 | Look up the camera types | `gameCameraComponent` has `Activate`, `Deactivate`, `SetFOV`, `SetZoom`. The Shadow Box spawns a camera of its own this way |

**From the game's own scripts (decompiled, read only):** the mirror edits a preview puppet, not V. It puts the
customization head and arms on the puppet, starts the edit, applies one option at a time, then keeps or discards. Its
camera places (`UI_Eyes`, `UI_Hairs`, `UI_Lips`, `UI_FingerNails` and others) belong to the menu.

**From other projects' notes (their claims, not checked here):**
- cyberpunk-vr-port runs the option calls on a stand-in, with native code of its own for the target. An option set to
  the value it already has does nothing, so a second edit needs each value applied again.
- Its live checks were with a male V only.
- After an edit, the system can keep the stand-in as its target, and the game's mirror then opens empty until it is
  reset. ND has to put this back.

**Not tested:** whether a change shows on a stand-in, or on V, outside the menu; whether keeping a change saves the
game. Whether REDnode can pass a stand-in where a `PlayerPuppet` is asked for: no, [ND0](#nd0-the-trial-on-a-stand-in).

| Run | Result |
|---|---|
| 2026-12-28, by Claude, reads only | **Done.** The system answers outside the menu; whether a stand-in can be edited is for ND0 |

## ND0: The trial on a stand-in

Can the game's option calls edit a stand-in, with V left alone? **Before:** the game running with REDnode, a throwaway
save loaded, a test session allowed in the game. `FinalizeState` and `ReFinalizeState` are never called.

| # | Do | Should see | Seen, 2026-12-28 (REDnode 0.105.1, a female V) |
|---|---|---|---|
| 1 | Show `Character.TPP_Player_Cutscene_Female` in the Shadow Box, time running | A copy of V | **As expected**: V's face, hair and clothes; no crash |
| 2 | `shadow_box__look` at 0.75 m, height 1.62 (front is around 90) | The head, close | **As expected**, but the lamp is too bright up close, and V's hat hides the eyes |
| 3 | `HasCharacterCustomizationComponent` on the copy | true | true |
| 4 | `SetCustomizationOptionsResource` with the copy | Accepted | **Refused by REDnode**: "expected PlayerPuppet, got NPCPuppet". The game was not called |
| 5 | Start an edit, change the hair, one face shape, then discard | Each change on the copy | **Not run**: without a target it isn't known whose body a change would go to |
| 6 | Close the box; check V | As before | The box and copy gone, no edit in progress on the system, no save folder added or removed and no save file changed |

**Read after step 4** (REDbridge): `player_wa_tpp.ent` (the mirror's own puppet), the cutscene copy and the reflection
copy are all `NPCPuppet`. `player_menu_fpp.ent` is a `PlayerPuppet` with the creator's controllers. It was left alone on
purpose: `PlayerPuppet.OnGameAttached` tells every game system that the player attached and sets the fact
`game_was_loaded`.

| Run | Result |
|---|---|
| 2026-12-28, by Claude | **Stopped at step 4.** Live editing on a stand-in needs a call REDnode doesn't have. What next: [the plan](plan.md) |

## ND: See in Game

The whole design as the game draws it, and the view brought to what is being changed ([the plan](plan.md), "ND's
shape"). Built 2026-12-28.

**Part A, offline (Claude):** `node scripts/preview-check.mjs --bridge` in `extensions/edgenpc`, after
`node esbuild.mjs`. Without `--bridge`: the view for each control and slot, the design's key, the previews kept, and
what the Shadow Box is asked, against a stand-in made by the script. With it: builds and packs previews from the game's
files (reads only). The real game is never asked, running or not, so it can run beside `character-check.mjs`.

**Part B, in the game.** **Before:** the game running with REDnode and the Shadow Box, a throwaway save loaded; a
character with a hairstyle, eyes and nose changed from the defaults and a jacket, trousers and boots on. The first time,
REDnode asks in the game to let EDGEnpc use the Shadow Box.

| # | Do | Should see |
|---|---|---|
| 1 | In the Character tab, **See in Game** | The status says it is building, then the Shadow Box opens. **Look:** the whole design from the front, face, hair and clothes as chosen, standing in an idle, breathing and blinking |
| 2 | In the tab, step **Nose** once | The view goes to the face. **Look:** the face fills most of the picture and is not washed out by the lamp. The tab says the box shows the design before the change |
| 3 | Zoom with the mouse, then step **Nose** again | The view stays where the mouse put it |
| 4 | **See in Game** again | The new nose, from the same view |
| 5 | Change **Hairstyle**, then **Nails**, then open **Legs** and **Feet** in the Wardrobe | The view goes to the head, the hands, the legs and the feet. **Look:** each part is in the middle of the picture |
| 6 | Put other trousers on, then **See in Game** | Quicker than step 1; the new trousers; the face the same |
| 7 | **Whole body** under In the game | The whole body again, the lamp as bright as in step 1 |
| 8 | **Male**, then **See in Game**, then **Face** | The man's design in the woman's place. **Look:** his face is in the middle of the picture |
| 9 | Esc in the game, then **Face** | The tab says the character isn't in the Shadow Box any more |
| 10 | Close the game, then **See in Game** | "Start the game with REDnode and load a save to use the Shadow Box.", at once, with nothing built |

| Run | Result |
|---|---|
| 1, 2026-12-28, by Claude | Part A **pass**, 25 checks (17 offline). A first build 17 s, other clothes 3 s, another nose 13 s, unchanged at once. The page in headless Chrome: the views' buttons post what they should. `character-check.mjs --bridge` beside it: 148, all pass. Part B **not run** |
| 2, 2026-12-30, by EDGEweb's script in the game (REDnode 0.107.0, a test session; four archives built beforehand, swapped in with `archives_reload` and shown with the Shadow Box's own tools, so the Character tab had no part) | **The designs as expected:** the whole woman, moving (1); other trousers, the rest the same (6); the man in her place, his face in the middle (8); head, hands, legs, feet and torso each in the middle (5); the view kept when the design is shown again (4). **Not as expected:** 4,000 and 1,200 lm washed the skin out (1, 2), and her brow was cut by the picture's edge (2). **Not told:** the two noses apart, since her head had turned (4). Not run: 3, 7's button, 9, 10. `edgenpc_preview.archive` stays in the game's mod folder |
| 3, 2026-12-30, by Claude | After run 2: the lamp to the front, low, at 300 to 700 lm, and the face closer, the man's with numbers of his own. Part A **pass**, 28 checks. The lamp's place and most of its levels are the ones EDGEweb tried in run 2; the hands' 500 lm and the man's face view were seen in run 4 |
| 4, 2026-12-30, by EDGEweb's script in the game (the same archives, the new numbers set by hand) | **As expected:** the woman's face, clear and not washed out, her hairline just at the top edge (2); the hands at 500 lm (5); the two noses, plainly different at the same angle (4); the man's face whole, in the middle (8). **Open then, settled in run 5:** the eyebrows of one archive were thin in one showing and much denser in another (1_first and 8_man; 4_nose thin each time). Each archive has one brow part with one level of detail and the game's own material. **A guess, not checked:** two copies of the character in one place, since this run's swaps refresh what is spawned and the Character tab's don't |
| 5, 2026-12-30, by EDGEweb's script in the game | The thick eyebrows are **two copies of the character in one place**, and come only from how the script ran it. A swap with `refresh: true` and SHOW at once: thick, 5 entities, two of them the character. With `refresh: false`, as See in Game does: thin, 4 entities. Refreshed with no SHOW: thin, 4 entities. Counted with `world_spawned`; `world_near` doesn't see what stands in the box. Nothing to change here; EDGEweb tells the Shadow Box's side |
| 6, 2026-12-31, by EDGEweb's script on `20a4348`, the game closed | **Step 10 passes:** the message in under 0.2 s and nothing built, twice: with no REDnode file, and with a stale one made for the test |
| 7, 2026-12-31, by Claude | Shadow Box 0.1.13 (EDGEfab `2005332`, not in the game yet) no longer opens its lamp at 4,000 lm but by its distance, which See in Game would have taken for the player's own. It reads the box's new `auto` now, and still works with the older box. Part A **pass**, 29 checks. **Not seen in the game** with 0.1.13 |

## Connect an Assistant

EDGEfx's pattern for every EDGE tool (the owner's yes, 2026-12-26; EDGEfx main `6c70e5e`), copied as `src/connect.ts`
with SERVER `edgenpc`: **Connect an Assistant (MCP)...** lists a Connect row for each assistant found on the PC
(Claude Code, Codex), each with its state ("connected", "connected in this folder only", "connected by the EDGE plugin",
"connected twice", "its command is not on the PATH"), a Copy row for each, then Copy a JSON entry and Reveal the server
file. Beside a plugin that carries the server it adds nothing; connected twice, it offers the remove lines to copy, one
to a line (never joined with `&&`, which Windows PowerShell 5.1 refuses), and removes nothing itself.

**Part A, offline:** `npm test` in `extensions/edgenpc` (`node --test test/connect.test.ts`): a scratch home folder
and stand-in commands, never the real settings or the real `claude` and `codex`.

**Part B, in VS Code (the owner: these write the real settings).** **Before:** the EDGEnpc checkout, `npm run build`, F5
with **Run EDGEnpc** (not the scratch one, so the server is the real path).

| # | Do | Should see |
|---|---|---|
| 1 | The Desk's "..." menu, **Connect an Assistant (MCP)...** | A Connect row for Claude Code with its state (and one for Codex on a PC that has it); a Copy row for each; Copy a JSON entry and Reveal the server file last |
| 2 | **Connect Claude Code** | "EDGEnpc is connected to Claude Code. Start a new Claude Code session ..."; the list again shows it "connected" |
| 3 | In a new Claude Code session, ask it to list your characters | It answers through `npc_list` |

| Run | Date | Build | Result |
|---|---|---|---|
| 1 | 2026-12-26 | EDGEnpc main | Part A **pass**, 4 tests (the copy's remove lines on two lines, checked). Part B not run |

**Codex in VS Code: skipped, not tried** (2026-12-30): there is no Codex on the test PC. Only Part A's stand-in command covers
its row. Part B asks for Claude Code alone; no other assistant has a row.

## NMa: Read a clothing mod

**Clothes from mods** in Game Assets: a clothing mod's pieces, colors, slots, sizes and refits ([the plan](plan.md),
"Clothes from mods"). Built 2026-12-29. The mod is only read.

**Part A, offline (Claude):** `node scripts/mod-check.mjs --bridge` in `extensions/edgenpc`, after `node esbuild.mjs`
(about 45 seconds; it can run beside the other checks). Without `--bridge`: the yaml, paths with `{body}` in them, and
wrong or damaged files. With it: the script makes a small clothing mod from the game's files, packs it, and a second
REDbridge that never saw it made reads it back, as a folder, as a .zip and with a separate refit, then through
`npc_clothing_mod`. No mod's files are needed.

**Part B, in VS Code.** **Before:** `node scripts/mod-check.mjs --make <a new folder>` in `extensions/edgenpc` makes the
same small mod there: **Check Clothes** (a folder and a .zip) and **Check Refit**. Then F5, **Run EDGEnpc (scratch Desk)**.
No game.

| # | Do | Should see |
|---|---|---|
| 1 | Game Assets: open **Clothes from mods**, click **Add a clothing mod...**, **A folder**, pick **Check Clothes** | A progress note, then "Check Clothes has 4 pieces to wear"; the mod in the list with "4 pieces" |
| 2 | Open **Check Clothes**, then **Check Boots** | cmod hat (Head), cmod lost (Face), check bag (Outer Torso; "cmod bag" until 2026-12-30), Check Boots (Feet, 3 colors); under Check Boots its three colors with their records, "Fits base_body" and "Fits ebb" |
| 3 | Open **cmod lost** | A note: its entity isn't listed by this mod |
| 4 | Right-click **Check Clothes**, **Add Its Refits...**, **A folder**, pick **Check Refit** | "Check Clothes now fits solo too"; still one mod in the list; Check Boots has "Fits solo" too |
| 5 | **Filter...** `boots blue`; then **Clear the Filter** | Only Clothes from mods, with Check Boots and its blue pair; the count above the rows; then everything again |
| 6 | **Search...** `check boots`; then **Clear the Search** | Check Boots under Clothes from mods, beside any of the game's clothes that match |
| 7 | Right-click a color, **Copy Record Name**, paste it somewhere | Such as `Items.cmod_boots_red` |
| 8 | The + on **Clothes from mods**, **A download**, pick **Check Clothes.zip** | A second mod in the list, with the same 4 pieces; one row says "folder in", the other ".zip in" |
| 9 | Right-click a mod, **Remove from This List** | It goes; its files are still in the folder |
| 10 | With a clothing mod of your own that has refits: add it | **Look:** are the pieces, the colors and the bodies what the mod's page says? |

| Run | Result |
|---|---|
| 1, 2026-12-29, by Claude | Part A **pass**, 30 checks. A first version read the test mod with the REDbridge that had made it, which hid that a fresh one knows an `.app`'s own component paths only as numbers; the check uses two now, and a path that can't be told is said. The one mod with clothes in the dev PC's library, a developer's test mod, reads: its pieces and colors, each saying its entity isn't in the mod. The view's rows were looked at through a stand-in for VS Code only. Part B **not run** |
| 2, 2026-12-29, by EDGEweb's script on `ca72919` (a test copy of EDGEkit, a scratch Desk, no game) | Part B: **steps 1 to 9 as expected**; step 10 stays open. It saw two things, changed after the run and not run again in VS Code: nothing said a refit had been added (a message does now), and the folder and the .zip of one mod looked the same in the list (each says which it is now). Also after the run: the "Fits" rows had no icon (`a359c16`, seen in pictures of the editor). Steps 2, 4 and 8 are to be run again on the new build |
| 3, 2026-12-30, by EDGEweb's script on `d4df72e` (EDGEkit, no game) | Steps 1, 2, 4 and 8 **as expected**, with the icon, the message and the two rows told apart. It ran the extension's folder: `npm run edgenpc:package` failed for want of a wiki command, fixed after the run |
| 4, 2026-12-30, by Claude (the reader alone, outside VS Code; no game) | Step 10's comparison, on two published mods the owner downloaded, against what CyberTrim shows for them in its author's pictures. **ND Leisure outfit FemV** (Nexus 18199, 1.4): the same 2 pieces, slots, 13 bodies and 97.7 MB. **Dave x Veegee Assassin Outfit Pt2** (Nexus 15453, 1.01, Solo Arms; the picture shows 1.0, Vanilla Arms): the same 13 pieces, slots, 8 bodies, and the same size for every piece; the whole 261.0 MB, 260.8 in the picture. The sword is listed in both: its record is made from the inner torso clothes. It took 29 and 56 seconds, both read at once. Two faults found and fixed: a wrong note on every piece of the second mod (its entities lead to a look named None, which means the look of the same name; every look was counted, which changed nothing here), and names written with _ kept the pieces' names long. Both have a check now, 31 in all. Neither mod has a separate refit download, so that is tried only on the test mod |
| 5, 2026-12-31, by EDGEweb's script on `20a4348` (no game) | Step 2 again **as expected**, with "check bag". Step 10's mechanical half **as expected** in VS Code with the same two mods: 2 pieces in 8 colors and 13 bodies; 13 pieces and 8 bodies; no note on any piece; both downloads unchanged. The owner's own look is left |
| 6, 2026-12-31, by Claude (the reader alone; no game) | Part A **pass**, 39 checks: 8 new ones for the lists of which files hang on what (`files: true`, for EDGEdeck #22). The two published mods again: with everything kept, only files nothing uses are left over (none; 3 of 184). The Assassin outfit's two arm belts alone come to 5.1 MB, the size in CyberTrim's own picture. One color of each piece, every body: 128.3 of 260.9 MB there, 79.6 of 97.7 MB for the Leisure outfit, and 32.7 MB for one color on base_body alone. A fault found on the Leisure sweater and fixed: an override left at `default` made every color count all the textures. That such an override leaves the color alone is told from the mod working with eight colors, not tried in the game. No trimmed mod was made or seen in the game: that is EDGEdeck's. The lists add no time; the first read waits for REDbridge to load the game's records, 51 seconds on a busy PC |
| 7, 2027-01-01, by EDGEweb's script on `71a9fe9` (EDGEkit, a scratch Desk, no game) | Steps 1 to 9 again **as expected**, after the reader's change in `b23435f`; every file of the mods the same by its hash. Step 10 was not run again in VS Code: its mechanical half passed on `20a4348`, and run 6 read both mods with the changed reader. The owner's own look is left (NP3) |

## Views: The four views, Search and Filter

EDGEnpc's own side bar, built 2026-12-25 when it became a tool of its own: **Desk**, **Project**, **Library** and **Game
Assets** (the game's character creator presets and clothes), each with **Filter** (names and paths, in place; its funnel
filled while on) and Game Assets with **Search** too (the clothes by loose words). The EDGE tools' rules (EDGEweb's
CLAUDE.md, Search and Filter): one Clear in the filter's place; the full state on a line above the rows and a short word in the header (2026-12-26); an empty list says which of
the two emptied it; a row folded while filtering stays folded when the filter's words change or it is cleared, until a new
filter finds something inside it (the owner's rule for every tool, 2026-12-25).

**Before:** the EDGEnpc checkout in VS Code, `npm install` and `npm run build`, **Run and Debug**, **Run EDGEnpc (scratch
Desk)**, F5; REDcode installed with its game path; a scratch REDcode project open; no game. Two characters on the Desk
(New Character..., named Night owl and Ripperdoc), Ripperdoc added to the project (Add to Project as an NPC).

| # | Do | Should see |
|---|---|---|
| 1 | Open EDGEnpc's side bar (the person in brackets) | Four views: Desk, Project, Library, Game Assets |
| 2 | Desk: **Filter...**, type `owl` | Only Night owl; above the rows "Filter: owl (1 of 2)", in the header "Filtered"; the funnel is filled; one Clear button beside it |
| 3 | Desk: fold Night owl if it is open, then **Filter...** again and type `night` | Night owl stays folded |
| 4 | Desk: **Clear the Filter** | Both characters; the funnel is plain again |
| 5 | Desk: **Filter...**, type `zzz` | "Nothing passes the filter"; Clear the Filter brings both back |
| 6 | Project: look, then click Ripperdoc | Ripperdoc, its record `Character.<mod>_ripperdoc` beside it; the click shows its `.ent` in REDcode's Project view |
| 7 | Library: **Set Up the Library...** to a scratch folder, then Add to Library on Night owl | Night owl in the Library view, in the folder picked, with its version |
| 8 | Game Assets: **Character creator presets**, **Female** (the first time: Read the game's character creator); click a preset and give a name | The game's presets listed; a new character on the Desk from that preset, its Character tab open |
| 9 | Game Assets: **Search...**, type `leather jacket` | Only Clothes, with the slots that hold a match open, the jackets listed; above the rows Search: "leather jacket" and how many clothes it found of how many (not "1 of"), in the header "Searched" |
| 10 | Game Assets: **Filter...** with the search on, type `bolero`; then change it to `aviator`; then **Clear the Filter**, then **Clear the Search** | The search's hits narrowed to boleros; with `aviator` (the game's aviators are glasses, so no jacket has it) "Nothing passes the filter", not "The search found nothing"; clearing one keeps the other; then the whole tree |
| 11 | Game Assets: open **Clothes**, fold **Outer Torso**. **Filter...** `jacket`; fold **Outer Torso** again if it opened, then change the filter to `leather`; then **Clear the Filter**; then **Filter...** `bomber` (a new filter); then **Clear the Filter** | Folded under `leather` (a fold made while filtering stays when the words change); folded after Clear; open under the new filter `bomber`, which finds jackets in it; folded again after its Clear (the owner's rule for every tool, 2026-12-25) |
| 12 | Game Assets: look at the magnifier, **Search...** `boots`, look again, click the magnifier, then **Clear the Search** (added 2026-12-28) | Plain; filled, in the same place and size, while the search is on; the click asks again with `boots` in the box; plain after Clear. The command palette lists one Search for it, not "Search... (on)" |

| Run | Date | Build | Result |
|---|---|---|---|
| 1 | 2026-12-28 | EDGEnpc main `5868509` | By EDGEweb's script (EDGEkit 1.143.4, REDcode `9616ed3`, REDbridge 0.25.0, the game closed): **steps 1 to 8 as expected, 9 to 11 not** (each tried 3 times). Step 9: Outer Torso stayed folded under the search. Step 10: `aviator` can't match a jacket (the step's word, changed), and the empty list blamed the search. Step 11: the new filter `bomber` didn't open the folded row. Beside it: a row a filter opened stayed open after Clear, the Library's too; the count above the rows counted top rows ("1 of 1909"). Cause: VS Code keeps a shown row's state by its id. Fixed the same day (`src/openRows.ts`: a row's id changes when a filter or search comes on or goes; `test/openRows.test.ts`), the count and the empty list's words too. Steps 9 to 11 to run again |
| 2 | 2026-12-28 | EDGEnpc main `6086fa2` | By EDGEweb's script (a scratch clone, EDGEkit, REDcode `ec948d7`, REDbridge 0.25.0, the game out of reach): **steps 9 to 12 as expected**, and 2 to 5 again. Step 9: only Clothes > Outer Torso, 11 of 1909. Step 11: open under `bomber`, folded again after Clear; a row the filter opened folds after Clear in the Library too. Step 12: the filled magnifier in the size and color of the icons beside it, one Search in the palette. Seen beside it, no fault: the magnifier and the funnel move 24 px left when the Clear button appears. With run 1's steps 1 to 8, the whole test has passed |

## CDa: The doll

The Character Designer's first stage ([design](design.html), "Proposed stages"; [plan](plan.html)), built 2026-12-21 on the branch `character` (worktree `.claude/worktrees/character`), not on `main` until this test passes. **New Character...** (the + in the Desk's header, and the command palette) makes `<name>.character.asset` on the Desk (`asset.json` kind `character`, `character.json` with its gender) and opens the **Character** tab: **Female** / **Male**, **Show Doll** (REDcode's animation view in the editor group beside, the game's plain base body playing the inventory's idle), **See in Game** (the doll in the Shadow Box). The Body and Face and Wardrobe areas say what comes next. On the Desk a character is a row of its own (Open Character, Reveal, Delete). MCP: `npc_new`, `npc_list`, `npc_set`, `npc_box`.

Read from the game for it (2026-12-21): the inventory graph `player_paperdoll.animgraph`'s default state is `Idle`, which plays **`UI_full_shot`** (11.07 s in `ui_female.anims`, 14.57 s in `ui_male.anims`); the design's draft guessed `fists_idle`. Both `.anims` are on the base rigs (`woman_base.rig`, `man_base.rig`), so REDcode draws them on the base grey body (`t0_000_wa_base__full`, `t0_000_ma_base__full`, with the base head and eyes), not on V's own (`pwa`, `pma`), which REDcode draws only for clips on V's skeleton. The 3D lives in REDcode's view as the design's way C, the stopgap, until the owner settles decision 4. **Unverified:** whether the Shadow Box draws a skinned body mesh spawned on its own (part C).

**Part A, offline (Claude):** in `extensions/edgefab`, after `node esbuild.mjs`: `node scripts/character-check.mjs --bridge` (without `--bridge`, no REDbridge: the game's side is left out). A scratch Desk: a character made, its files, the same name twice, found by its folder, by its name, two of one name refused, refusals (no name, no such gender, a prop's folder, a half-written one left off the list), the gender switched and its history, the doll and its pieces for the box; the four MCP tools through the built server (their annotations, make, switch, list, describe, an unknown name, the Shadow Box with no game). With `--bridge`, reads only: every doll mesh is in the game, each `.anims` is on the doll's rig and holds `UI_full_shot` at the recorded length, and the graph's default `Idle` states play it. The annotations check (`npc_list` reads only) and the smoke test.

**Part B, in VS Code (by script or the owner).** **Before:** open the worktree `.claude\worktrees\character` in VS Code, `npm ci` and `node esbuild.mjs` in `extensions\edgefab` if not built, then Run and Debug **Run EDGEnpc (scratch Desk)**. That configuration puts the Desk, the Library and the MCP server's copy in `%TEMP%\edgefab-character-desk`; never run this branch without it (each start copies its MCP server into EDGEfab's data folder, where the owner's assistant runs it). REDcode 0.10.7 or later installed, its game path set. The game need not run.

| # | Do | Should see |
|---|---|---|
| 1 | The **+** in the Desk's header, **New Character...**; name it Night market fixer; pick **Female** | The **Character: Night market fixer** tab, **Female** pressed, "Base female body", "Plays the game's inventory idle, 11.1 seconds, looping". On the Desk a row with a person icon, its lines "Base female body, female", "Body and Face: the game's defaults" and "No clothes yet" (the last two since CDb and CDc) |
| 2 | **Show Doll** | REDcode's animation view opens in the group beside, on `ui_female.anims` at `UI_full_shot`; the tab's note says the body is beside it. **Look:** does the grey woman stand and breathe in the inventory's idle, turning when dragged and zooming with the wheel? |
| 3 | **Male** | The female doll's tab beside closes and the male's opens (`ui_male.anims`, 14.6 seconds); the Desk's line says "Base male body". **Look:** is it the man's body in the same idle? |
| 4 | **Female** | Back to the woman's doll beside, the man's tab gone |
| 5 | **See in Game**, with no game running | In the tab's status, in red: "Start the game with REDnode and load a save to use the Shadow Box." Nothing else happens |
| 6 | Developer: **Reload Window** | The Character tab comes back on Night market fixer, Female pressed |
| 7 | Command palette: type "EDGEfab: Open Character" | Not listed (it needs a Desk row). "EDGEfab: New Character..." is |
| 8 | Right-click the character on the Desk, **Delete**, confirm | The Character tab closes and the row goes |

**Since ND (2026-12-28)** See in Game shows the whole design as an NPC, not the plain doll: this part C is the record of what was, and [ND](#nd-see-in-game) takes its place.

**Part C, in the game (the owner).** On the Current Tests page as EF16 since 2026-12-21, after CDd's part C. **Before:** the game running with REDnode 0.102.1 or later and the Shadow Box 0.1.7 or later, a save loaded (V anywhere); the F5 window **Run EDGEnpc (scratch Desk)** from the worktree, a character on the Desk.

| # | Do | Should see |
|---|---|---|
| 1 | In the Character tab, **See in Game** | The Shadow Box opens: the plain body with its head and eyes, whole, at rest (no idle there yet). **Look:** is it one body, head and eyes in place? |
| 2 | **Male**, then **See in Game** again | The man's body takes the woman's place |
| 3 | Press Esc (the box closes on it since 0.1.6) | The game as it was, the doll gone |

| Run | Date | Build | Result |
|---|---|---|---|
| 1 | 2026-12-21 | `character` branch, `635685b` and its docs | Part A **pass**: 33 checks, 44 with `--bridge` (game 2.5, REDbridge 0.24.0, reads only); the annotations check and the smoke test passed (the F3d crate). Part B not run: a scripted run could not start a second VS Code while the installed VS Code was updating ("Code is currently being updated") |
| 2 | 2026-12-24 | `character` branch `2806d46` (main merged in) | Part B **as expected**, all 8 steps by EDGEweb's script (EDGEkit on a scratch profile, the worktree with `-Dev`, REDcode 0.10.20 and EDGEanim 0.1.1, REDbridge 0.25.0; the game closed). The male's first creator read showed its progress box at step 3. Steps 2 and 3's Looks are the owner's. Seen beside it: after a window reload the tab forgot its doll (Male left the woman's beside, Show Doll added a second tab) and REDcode brought the doll back on the file's first clip (a shotgun idle); fixed on the branch the same night (`character-check` 146 with `--bridge`, the Project view's check): a doll is found by its file, the other body's tab closed by Show Doll too, and a restored tab sets the idle again. The dolls open seen from behind or the side, the man's head cut in a narrow group: REDcode's camera (REDcode #60's `camera`) |
| 3 | 2026-12-25 | `character` branch (`2806d46` and later) through F5 | **Part C pass**, all 3 steps (the owner, in the game with REDnode and the Shadow Box 0.1.10): See in Game showed the plain body with its head and eyes, Male put the man's in its place, Esc closed the box with the game as it was |
| 4 | 2026-12-26 | EDGEweb's pictures of `2806d46` | **Steps 2 and 3's Looks pass** (the owner, on EDGEnpc's Current Tests page, NP1): the doll breathes in the inventory's idle, the man's body too. Part B passes |
| 5 | 2026-12-28 | EDGEnpc main `5868509` | **Part B passes on EDGEnpc's own build**: all 8 steps as expected by EDGEweb's script (EDGEkit 1.143.4, REDcode `9616ed3`, REDbridge 0.25.0, the game closed). Step 1's words were old (New Character... is the header's +, and there is no "The doll stands plain" line on the Desk): changed |

## CDb: Body and Face

The Character Designer's second stage, first part, built 2026-12-21 on the branch `character` (with CDa, not on `main` until both pass). The Character tab's **Body and Face** holds the game's own character creator, read from Phantom Liberty's `.inkcharcustomization` files through REDbridge the first time on a PC (about 2 s; reads only, the game need not run) and kept until the game's files change: **38 controls for the woman, 40 for the man** (the beard's three), grouped Skin, Hair, Eyes and brows, Face, Marks, Makeup, Body, Arms, in the game's own English words (Skin Tone, Hairstyle, Eye Makeup Color, ...). Each control lists its choices as the game numbers them, colors by name ("Black carbon") or with their swatch's words ("02 · Warm ivory"). The game's switchers decide which list a control shows: each hairstyle has its own hair colors, cyberware picks the hairstyle list, and a control another choice turns off says so. **Preset...** puts on the game's corpo, nomad or street look; **Random** changes what the game's Randomize changes (genitals excluded, as the game excludes them); **Start Over** goes back to the game's defaults. The choices are kept in `character.json` in the game's own preset form (an option's name and its index, only those changed), per gender, so switching back finds the first face again. MCP: `npc_creator` (reads), `npc_set` with `choose`, `preset`, `random`, `start_over`.

**Not in this part:** the doll doesn't show the choices yet (face shapes as shape keys and parts swapped on the doll wait for decision 4, where the 3D lives); the close-up clips per feature; the game's swatch pictures and tiles; a preset written out as a `.charcustpreset`.

**Part A, offline (Claude):** `node scripts/character-check.mjs --bridge`, as CDa's. Offline (52 checks): CDa's, plus a small creator made in the script: controls by slot with a hidden one left out, a slot's options gathered, groups, swatch words, the defaults (no hair, so no hair color), a loop in the file counted off, a hairstyle by its label turning its hair color on, cyberware switching the hairstyle list two levels down, a color by its words, a morph's own default, three refusals in words (no such control, a choice out of range, a control turned off), Random leaving the excluded alone, choices kept per gender across a switch and in the history; `npc_creator` reads only. With `--bridge` (85): both creators from Phantom Liberty's files, 38 and 40 controls, every label in words, the five face shapes as morphs of 22 (woman) and 21 (man), a hairstyle's 35 named hair colors, the three presets, the kept read under 200 ms; the street preset kept exactly as its file says with the defaults left out, its hair color in words, an eye color by its swatch's words, Random, Start Over; through the MCP server `npc_creator` by group and for one control, `npc_set` choosing by words and by label, the nomad preset, one change per call.

**Part B, in VS Code (by script or the owner).** **Before:** as CDa's part B (the worktree, the launch configuration **Run EDGEnpc (scratch Desk)**, REDcode installed with its game path). A character on the Desk, female (New Character...).

| # | Do | Should see |
|---|---|---|
| 1 | Open the character (its Desk row) | The tab opens; the first time on this PC a note "Reading the game's character creator..." with a progress box, then **Body and Face** fills: Skin, Hair, Eyes and brows, Face, Marks, Makeup, Body, Arms, 38 controls, "The game's defaults" at the top. **Look:** are the controls named as the game's own creator names them? |
| 2 | Hairstyle: **▶** twice | Hairstyle shows 03 with a yellow dot; the status says "Chose Hairstyle 03."; Hair Color lists that hairstyle's own named colors (such as Brown liquorice); the top says "1 changed from the game's defaults" |
| 3 | Hair Color: pick another color from its list | Hair Color shows it with a dot; "2 changed" |
| 4 | Skin Tone: open its list | Choices "01 · Pale", "02 · Warm ivory", ... "12"; pick 02 |
| 5 | **Preset...** → **Street** | A short progress box; the controls change (Hair Color Pink magenta among them), the top counts the preset's choices |
| 6 | **Random** | Many controls change at once, the dots with them |
| 7 | **Male** | The man's creator read the first time (a progress box), then 40 controls with Beard, Beard Style and Beard Color, on the game's defaults |
| 8 | **Female** | The woman's choices from step 6 are back, unchanged |
| 9 | **Start Over** | "The game's defaults" at the top, no dots; Start Over greyed |
| 10 | Developer: **Reload Window**, then choose Eyes **05** and reload again | The tab comes back each time; Eyes still 05 with its dot |

| Run | Date | Build | Result |
|---|---|---|---|
| 1 | 2026-12-21 | `character` branch, `6c87ea0` | Part A **pass**: 52 checks offline, 85 with `--bridge` (game 2.5, REDbridge 0.24.0, reads only); the annotations check, the smoke test (the F3d crate), and the page's script parsed. Part B not run |
| 2 | 2026-12-24 | `character` branch `2806d46` | Part B **as expected**, all 10 steps by EDGEweb's script (as CDa's run 2). The clothes' first read showed a progress box as the tab opened. Step 1's Look is the owner's. Seen beside it: "N changed from the game's defaults" counted every kept choice, not the dots (50 against 13 after Street, 40 against 26 after Random); a color named twice ("Liliac · Lilac"); the Desk said "1 choices"; fixed on the branch the same night (`character-check` 146 with `--bridge`, the Project view's check): the count is the controls off their default (`changedControls`), on the Desk too ("N changed"), and a swatch's words that only respell the label are left out |
| 3 | 2026-12-26 | EDGEweb's pictures of `2806d46` | **Step 1's Look passes** (the owner, NP1): the controls are named as the game's character creator names them. Part B passes |
| 4 | 2026-12-28 | EDGEnpc main `5868509` | **Part B passes on EDGEnpc's own build**: all 10 steps as expected by EDGEweb's script (as CDa's run 5) |

## CDc: The Wardrobe

The Character Designer's third stage, first part, built 2026-12-21 on the branch `character` (with CDa and CDb). The Character tab's **Wardrobe** holds the game's clothes in the nine base slots (Head, Face, Outer Torso, Inner Torso, Legs, Feet, Outfit, Underwear Top and Bottom, by the game's equip areas): 1,903 items with an appearance, read through edgemat-core's `loadItems` the first time on a PC (about 9 s; reads only) and kept until the game's files change. Each slot shows what the character wears there with its icon, and **Off**; a click opens the slot's grid of items, each with the game's own icon (cut from the inventory's atlas for the character's body and kept) and its name, a search box and **Show More**; a click on an item puts it on, in its own slot. With the doll open beside, picking a slot plays its check clip (jacket, pants, boots), as the game's inventory does. The clothes are kept in `character.json` by slot, one outfit for both bodies. The Desk says how many items it wears. MCP: `npc_wardrobe` (reads: the slots, a slot's items by words, an item's meshes for each body and its icon), `npc_set` with `wear` and `take_off`.

**Not in this part:** the doll wearing them (the garments' meshes on the doll, decision 4); Equipment-EX's slots (they exist only with the mod installed: read from an installed copy once the game folder is repaired); hiding a garment under another for the NPC.

**Part A, offline (Claude):** `node scripts/character-check.mjs --bridge`, as CDa's. Offline (65 checks): CDa's and CDb's, plus a small wardrobe made in the script: the nine slots found by label, id or the game's area, a slot's items by name and by words, an item with or without `Items.`, an item into its own slot, a second replacing the first, a slot taken off, refusals in words (an item for another slot, an item or a slot the game hasn't got), a record the game no longer has said rather than dropped, the clothes in `character.json` and its history, one outfit across a gender switch; `npc_wardrobe` reads only, six `npc_` tools. With `--bridge` (111): the game's clothes in the nine slots, an icon for over 99% of them, the kept read under 200 ms, an item's name in the game, its icon cut as a real picture, an outfit's icon, its meshes for each body (V's own `pwa`, `pma`), dressing through REDbridge's wardrobe; through the MCP server the slots, a slot's items by words a page at a time, an item's meshes and icon, wear and take_off, wear as a change of its own. The annotations check and the smoke test.

**Part B, in VS Code (by script or the owner).** **Before:** as CDa's part B. A character on the Desk (from CDb's run is fine).

| # | Do | Should see |
|---|---|---|
| 1 | Open the character | The first time on this PC, after the creator, "Reading the game's clothes and their icons..." with a progress box (about 10 s), then **Wardrobe** lists Head, Face, Outer Torso, Inner Torso, Legs, Feet, Outfit, Underwear Top, Underwear Bottom, each "Nothing" |
| 2 | Click **Legs** | Legs is outlined and opens a grid of items (60 of about 312), each with its name; icons appear over a few seconds. **Look:** are they the game's own inventory pictures of each item? |
| 3 | Type "rocker" in its Filter box (it said Search before 2026-12-26) | The grid narrows to the items with those words (Comfy rocker aramid-weave slim-fits among them) |
| 4 | Click **Comfy rocker aramid-weave slim-fits** | Legs shows it with its icon and **Off**; the status says "Comfy rocker aramid-weave slim-fits in Legs."; the Desk's line says "Wears 1 item" |
| 5 | **Show Doll**, then click **Outer Torso** | The doll beside plays the jacket check clip; Outer Torso opens its grid (about 649 items); **Show More** adds 60 more |
| 6 | Pick a jacket, then **Male** | The man's icons replace the woman's in the open grid and in the slots; the clothes stay on |
| 7 | Legs: **Off** | Legs says "Nothing"; the Desk says "Wears 1 item" (the jacket) |
| 8 | Developer: **Reload Window** | The tab comes back with the jacket on, its icon shown |
| 9 | **Show Doll** (it opens in the group beside), then open **Outer Torso** and pick another jacket (added 2026-12-26) | The doll plays the jacket check clip in its own group; its tab doesn't move to the Character tab's group |
| 10 | **Outer Torso**'s list: scroll down a few rows, then pick a jacket | The items scroll in a box about 420 px tall, the rest of the tab stays in place; after the pick the list is where it was scrolled to |
| 11 | Type `bomber` in the slot's Filter box, then press the **x** at its right | Only bombers, then the x clears the words and the whole slot is back, the x gone |
| 12 | In the REDnode HUD theme, point at a slot, an item, an arrow in Body and Face, and Female or Male, whichever is not pressed (added 2026-12-28) | Each turns to a yellow border and yellow words on a dark fill, easy to read; the pressed one of Female and Male keeps its yellow fill and dark words |
| 13 | With the doll open beside, so the tab is one column: scroll **Outer Torso**'s list down a few rows, then pick a jacket, three times (added 2026-12-28) | The page doesn't move on any pick, and the list stays where it was |

| Run | Date | Build | Result |
|---|---|---|---|
| 1 | 2026-12-21 | `character` branch, `be47e47` | Part A **pass**: 65 checks offline, 111 with `--bridge` (game 2.5, REDbridge 0.24.0, reads only); the annotations check, the smoke test (the F3d crate), and the page's script parsed. Part B not run |
| 2 | 2026-12-24 | `character` branch `2806d46` | Part B **as expected**, all 8 steps by EDGEweb's script (as CDa's run 2). Step 2's Look is the owner's. Seen beside it: a test record (`TEST.ItemPass_LegArmor`) among the clothes, and a slot taken off kept as "Wears Legs off"; fixed on the branch the same night (`character-check` 146 with `--bridge`, the Project view's check): test records left out of a slot's items, and "Took Legs off". Still: items with the same name differ only in the hover |
| 3 | 2026-12-26 | EDGEweb's pictures of `2806d46` | **Step 2's Look passes** (the owner, NP1): the game's own inventory pictures. Part B passes. The owner saw three things in VS Code, fixed the same day: a wardrobe pick moved the doll's tab into the Character tab's group (REDcode plays a clip in the active group: the doll's own group is made active first), a slot's list ran very tall (now a box about 420 px tall that scrolls, keeping its place), and the slot's search box had no clear button (an x at its right). Steps 9 to 11 for them |
| 4 | 2026-12-28 | EDGEnpc main `5868509` | **Steps 1 to 11 as expected** by EDGEweb's script (as CDa's run 5): the doll's tab never left its group, the list 420 px tall and keeping its place. Seen beside it: pointed-at slots, items, arrows and Female/Male unreadable, yellow behind pale words (`media/buttons.css` had not come along in the move from EDGEfab, and the tab's own hover used the main button's fill), and the page jumping 84 px on each pick with the doll open beside (one column; the list's scroll was put back before the slots under it were drawn). Both fixed the same day, and measured in headless Chrome on the built page: contrast 12 or more on each pointed-at button, the page unmoved in one column and in three. Steps 12 and 13 for them |
| 5 | 2026-12-28 | EDGEnpc main `6086fa2` | By EDGEweb's script (a scratch clone, EDGEkit, REDcode `ec948d7`, REDbridge 0.25.0, the game out of reach): **steps 12 and 13 as expected**. Step 12: contrast 12.9 on a pointed-at name, 16.5 on the pressed one of Female and Male; a slot's second line stays grey when pointed at (5.1, no fault). Step 13: 6 picks in one column, the page and the list still in every frame. With run 4's steps 1 to 11, the whole of part B has passed on EDGEnpc's own build |

## CDd: Into the game as an NPC

The Character Designer's fourth stage, first part, built 2026-12-21 on the branch `character` (with CDa to CDc). **Add to Project as an NPC** on a character writes it into a WolvenKit project as an NPC of its own: an `.app` with one look made of the game's own `.app` looks its design names (the creator's choices in force: the face rig, V's head by skin tone, hair, eyes, brows, lashes, teeth, makeup, cyberware, piercings, body, arms, nails; then its clothes' own looks for its body), each component once; an `.ent` copied from the game's plain citizen (`citizen__default_wa.ent` or `_ma.ent`) with that look; its name in the game (an onscreens file and an `.xl`); a TweakXL `Character` record, `Character.<mod>_<name>`, by `$base` on a friendly civilian of the game's; and a record of the add in `source\raw`. Adding again writes the same files over. **Add to Library** keeps it as `<name>.character.asset`, updated in place by its id. MCP: `npc_add` (`project`, `library`).

**The face baked since run 2** (the owner's decision 5, 2026-12-21): every morph target part of the look (head, eyes, brows, teeth, marks, cyberware, earrings, the body for the chest, nails) becomes a plain mesh with the design's shapes under `<folder>\face\`, imported over its own base mesh, and `face_rig` points at a rig combined from V's per-face rigs (`<folder>\face\<name>_skeleton.rig`; the eyes' rig, then the jaw, ear, nose and mouth bones from theirs). A first add takes about 16 s.

**Not in this part:** spawning it, the Shadow Box, anything in the game (the game folder's hold); hiding a garment under another; Library to Desk. **Unverified until the game:** the baked face moving and talking (the eyes not clipping), V's garments with no garment support, the record's `$base`, the feet under shoes.

**Part A, offline (Claude):** `node scripts/character-check.mjs --bridge`, as CDa's. Offline (72 checks): CDa to CDc's, plus an NPC's names (its folder, record and text key, lowercase), a plain citizen for each body, the Library item made, listed by its kind, updated in place one version up, and the Desk item knowing where it went; seven `npc_` tools, `npc_add` on this PC only. With `--bridge` (131): a woman on the street preset in pants and shoes written into a scratch project and read back: one look by her name, cooked; the face rig, V's head, hair, body and arms; her clothes, V's own (`pwa`); no arm cyberware, first person, photo mode or proxy; no bare feet under shoes; each component and handle once; the `.ent` the plain citizen's with this look; the record, the name through the `.xl`; adding again writes the same files; a man on his own citizen and body (`pma`); `npc_add` through the MCP server, and a folder that isn't a project said.

**Part B, in VS Code (by script or the owner).** **Before:** as CDa's part B; a REDcode project open (a scratch one), the character from CDc's steps (dressed, a preset or choices). The game need not run.

| # | Do | Should see |
|---|---|---|
| 1 | Right-click the character on the Desk, **Add to Project as an NPC** | A progress box naming the project, then: "<name> is an NPC in <project>: Character.<mod>_<name>, <n> parts. ... Pack the project to put it in the game." with **Reveal Files** |
| 2 | In REDcode's Project view, open `source\archive\<mod>\characters\<name>\` | `<name>.app`, `<name>.ent`, `<name>.onscreens.json` and a `face` folder (the baked face, 15 files; its GLBs in `source\raw`'s `face`, 15 more); in `source\resources`, `<mod>_<name>.character.archive.xl` and `r6\tweaks\<mod>\<name>.yaml` |
| 3 | Open the `.yaml` | `Character.<mod>_<name>:` with `$base`, `entityTemplatePath` (the `.ent`), `appearanceName` (the name) and `displayName` |
| 4 | **Add to Project as an NPC** again | The same message; no new files beside step 2's (35 in all) |
| 5 | Right-click the character, **Add to Library**, pick a folder | "<name> is in the Library: <folder>/<name>.character.asset"; the Library view shows it there |
| 6 | **Add to Library** again | No folder asked; "updated to version 2" |
| 7 | EDGEnpc's **Project** view, the project open in REDcode (added 2026-12-24) | The character by its Desk name, `Character.<mod>_<name>` beside it (EDGEnpc lists characters only, so there is no group over them); a click reveals its `.ent` in REDcode |

**Part C, in the game (the owner, with Claude driving REDnode).** On the Current Tests page as EF16 since 2026-12-21 (the hold lifted). **Before:** the test project `Projects\EDGEfab_Character` (its own Desk in `desk\`; built by the session's script `cdd/make.cjs`): **Night market fixer**, the street preset with eyes 05, nose 08, mouth 06 and jaw 12, a jacket (`Items.Jacket_24_old_04`), pants (`Items.Pants_01_basic_01`) and boots (`Items.Boots_01_basic_01`), added as `Character.edgenpc_night_market_fixer`, packed into `tests\edgefab_character\` (the archive and the `.xl` in `archive\pc\mod`, the record in `r6\tweaks\edgefab_character`) and in EDGEdeck's library as `edgefab-cdd-character-npc-test`, deployed (the owner's yes 2026-12-24; EDGEdeck found it in the game already); ArchiveXL 1.29.3, TweakXL (2.51 fork build), the Shadow Box 0.1.7 or later (0.1.10 in the game on 2026-12-24), REDnode 0.102.1 or later; a save loaded (V anywhere: since 0.1.7 the box is 1,500 m above V).

| # | Do | Should see |
|---|---|---|
| 1 | Claude spawns `Character.<mod>_<name>` two metres in front of V (REDnode `world_spawn` with the record) | The character stands there, idle, not hostile. **Look:** skin, hair, makeup and clothes as designed in the Character tab? |
| 2 | Walk up close and look at the face (photo mode, or REDnode's camera) | **Look:** is it the face designed (eyes, nose, jaw as chosen, not V's base face), with the eyes inside their lids? |
| 3 | Watch the face for half a minute | It blinks and moves as an NPC's face does. **Look:** no eyes clipping through the lids, no part of the face torn or stretched? |
| 4 | Look at its name (scan it) | The character's name from the Desk |
| 5 | Claude shows the record in the Shadow Box (REDnode `shadow_box__show` with `record`); Esc closes it | The character in the black room, drawn by the game; the game as it was after |
| 6 | Claude removes the spawn; the test archive is removed from the game | The character gone; nothing of the test left in the game folder |

| Run | Date | Build | Result |
|---|---|---|---|
| 1 | 2026-12-21 | `character` branch, `129fa21` and `6c26f77` | Part A **pass**: 72 checks offline, 131 with `--bridge` (game 2.5, REDbridge 0.24.0, reads only; written into scratch projects); the annotations check, the smoke test (the F3d crate), and the page's script parsed. Part B not run. Part C waits for the hold |
| 2 | 2026-12-21 | `character` branch, `80901b9` (the face bake) | Part A **pass**: 74 checks offline (a bake on a GLB made in the script: the chosen shape applied by its morph name, the other left, every target out, normals whole), 141 with `--bridge`: no morph target part left (14 baked), the head keeping its skin tone and bindings, eyes 05, nose 08 and jaw 12 baked as `h041_eyes`, `h072_nose`, `h114_jaw` (204 joints moved), the rig the eyes' (face 004) with the jaw's jaw bones (face 011), the baked head's eyelid bound where the rig has it and its Head joint as before, the base mesh's appearances kept. Rendered in Blender beside V's base face: clean, the eyes, nose and jaw changed. The annotations check, the smoke test, the page's script. Part B not run. Part C waits for the hold |
| 3 | 2026-12-24 | `character` branch with main merged in (main at `a39b4e9`) | Part A **pass** again for CDa to CDd: 74 checks offline, 141 with `--bridge` (8 minutes); the annotations check and the view helper's check pass, the typecheck too. Found: the MCP add of an NPC bakes its face past the MCP SDK's 60 s default, so the check gives its calls 15 minutes (an assistant's client may need a long tool timeout; unverified in Claude Code). Part B for EDGEweb's script; part C on the owner's Current Tests page as EF16 |
| 4 | 2026-12-24 | `character` branch `2806d46` | Part B **as expected**, all 6 steps by EDGEweb's script (as CDa's run 2, a scratch REDcode project, never packed). Steps 2 and 4 spoke of five files; since the face bake an add writes 35: the steps now say so. Seen beside it: the Project view showed the NPC only as "Meshes (14)" with raw names; the Library's version 2 lost version 1's "Added to the Library" line and carried the Desk's `library.version` 1; Delete said "with the model and its textures"; fixed on the branch the same night (`character-check` 146 with `--bridge`, the Project view's check): a **Characters** group (step 7, new), the Library's line kept in the Desk's history and the Desk's note left out of the Library's copy, Delete's words for a character. Step 7 for the next run |
| 5 | 2026-12-25 | `character` branch (`80901b9`'s build, the test mod of 2026-12-21) | **Part C, in the game (the owner, Claude driving REDnode): steps 1, 2 and 5 pass, steps 3 and 4 fail.** She stood idle and friendly in the jacket, jeans and boots (bare under the open jacket: no top chosen, and the NPC leaves the underwear out), the face the designed one, whole in the Shadow Box. **Step 3:** "She's not blinking": her face's bones read at rest beside a citizen's that moved, her face at animation level 4 against the citizen's 0; the face_rig came from V's head with the character creator's graph (`player_woman_paperdoll_sermo.animgraph`), where the game's citizens use `woman_average_sermo.animgraph`. **Step 4:** her name showed "Nell Rees": the record set `displayName`, the scanner shows `fullDisplayName`, which stayed the base NPC's (`LocKey#44048`). Both fixed the same day (`NpcFaceGraph`, `fullDisplayName`; `character-check` 148 with `--bridge`); the test mod rebuilt as EDGEdeck's `edgefab-cdd-character-npc-test-2` and deployed with the game closed (the first one off). Steps 3 and 4 to run again |
| 6 | 2026-12-25 | `character` branch, `9fff666` then the visual controller | **Part C again, steps 3 and 4: both pass.** Step 4: she scans as Night market fixer. Step 3 failed again on `9fff666` (the citizens' graph alone changed nothing), then found live with REDnode, each try swapped in with `archives_reload`: the game's own `citizen__default_wa.ent` and the plain record animate their faces at level 0 beside her at level 4; neither V's player facial setup, the hair's dangle rig, the creator's `ui_animations` nor her composed rig was it (the game's base head rig stayed at level 4 too); a citizen's look carries an **`entVisualControllerComponent` `AppearanceVisualController`** listing its meshes, hers had none. With one listing her 28 meshes, her face at level 0: "She is blinking now and the lips are moving naturally again too" (the owner). Built into the core the same day (`visualController`, and the facial setup of the eyes' donor face beside its skeleton); the rebuilt test character matches the tried one part for part; `character-check` 149 with `--bridge` (the Shadow Box's no-game check now skipped when REDnode answers: it had opened the box in the running game). Step 6 (cleanup): pass; the spawn went with the game closed, and the test mod came out with EDGEdeck (its archive, changed in the game folder by the live swaps, removed on EDGEdeck's question). **Part C passes**, all 6 steps |
| 7 | 2026-12-28 | EDGEnpc main `5868509` | **Part B passes on EDGEnpc's own build**: steps 1 to 6 as expected by EDGEweb's script (as CDa's run 5); step 7 as well but for its words, which spoke of EDGEfab's Characters group: EDGEnpc's Project view lists the characters directly. Changed |

