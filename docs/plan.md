---
title: Build plan
---

# Build plan

## Where it began (2026-12-21 to 25)

The owner asked EDGEfab for a character designer on 2026-12-21: the game's character creator and wardrobe in one tab,
on a doll, and the design turned into an NPC ([design](design.html)). It was built in four stages on EDGEfab's branch
`character`, by its own session:

| Stage | What |
|---|---|
| CDa The doll | A character on the Desk; the Character tab; the game's base body in REDcode's animation view, playing the inventory's idle; See in Game in the Shadow Box |
| CDb Body and Face | The game's own character creator in the tab, its presets, Random, Start Over |
| CDc The Wardrobe | The game's clothes in nine slots with their inventory pictures; the doll plays a slot's check clip |
| CDd Into the game as an NPC | The design written into a project as an NPC of its own, the face baked (the owner's decision 5) |

All four passed their tests on the branch (parts A and B, and in the game, 2026-12-25).

## A tool of its own (2026-12-25)

The owner, 2026-12-25: the Character Designer becomes EDGEnpc, its own extension tool in its own repo, with the
standard EDGE scaffolding (workflows, branding, views, license), owned by the session that built it. Its views are the
EDGE tools' standard set: **Desk, Project, Library and Game Assets**. A Properties view was considered and left out:
clicking a character opens its Character tab, which already shows everything about it.

| Step | Status |
|---|---|
| The repo and its scaffolding (copied from EDGEfab's: release, pages, brand, Nexus and release tools) | Built 2026-12-25 |
| The Character Designer's code moved (core, the Character tab, `npc_*` MCP tools, the check) | Built 2026-12-25; part A 150 of 150 with the game's files |
| The four views, with Search and Filter by the owner's rules | Built 2026-12-25 and 26; the Views test (11 steps) waits for EDGEweb's script |
| Part B of CDa to CDd on EDGEnpc's build | Waits for EDGEweb's script (36 steps, with CDc's three new ones); passed on EDGEfab's branch, the owner's Looks passed 2026-12-26 |
| A Current Tests page and a dashboard entry of its own | Done 2026-12-25 and 26 |
| EDGEbuilder's shared Library rules: draft 8's `character` kind says "by EDGEfab"; ask for "by EDGEnpc" | Asked as EDGEbuilder #19 (2026-12-25), open |
| Connect an Assistant on EDGEfx's pattern | Built 2026-12-26; NP2 (3 steps) the owner's |
| Handed over to a new session | 2026-12-28: CLAUDE.md, "Start here" |
| First release | After its tests, at the owner's word |

## People here, things in EDGEfab (decided 2026-12-25)

The owner, 2026-12-25: "EDGEfab deals with things, EDGEnpc deals with persons." EDGEfab's plan had four more pieces of
character work; they divide this way:

| Proposed stage | From EDGEfab's | What | Where |
|---|---|---|---|
| **NA NPC looks** | FN | An NPC's look assembled (body, head, face, hair, eyes, cyberware, clothes) into the game's files and a record, past what CDd does: other body types than V's two, the game's own NPC heads, NPCs not made from V's creator | EDGEnpc |
| **NB Bodies** | FB | New body shapes on the game's skeleton, kept as an offset from the base body | EDGEnpc; the garments' refit for each body stays EDGEfab's (clothing) |
| **NC Accessories on the doll** | FWc, its placing half | Rigid items (glasses, gadgets) placed on the doll for either body, where each sits chosen in the Character tab | EDGEnpc; making an accessory stays EDGEfab's |
| (EDGEfab) | FWc's making half, FWd | Making accessories and wearables, and getting them into the game as items | EDGEfab; EDGEnpc's Wardrobe lists what it makes |

The order and each stage's steps and test are proposals until a stage starts, at the owner's word.

## Seeing a design while it is made, and EDGEnpc in the game (the owner, 2026-12-26)

Today a design is seen whole only after Add to Project as an NPC and a deployed mod (EF16): the doll and See in Game show
the plain body, since REDcode's view plays animations on the base body only (REDcode #60 asks for more). The owner asked
for three things:

| Proposed stage | What | Notes |
|---|---|---|
| **N0 Live check** (first) | REDnode reads the game's own function list (`gameapi_lookup`): the character customization system the mirror and the ripperdoc use (`gameuiICharacterCustomizationSystem`, one creator option at a time), whether it works outside the mirror's menu, on V only or on a stand-in from V's template, and the camera calls for a close-up | Needs the game running with REDnode. Decides how live editing works |
| **ND The design in the game** | See in Game shows the design itself: live on V through the game's customization calls when N0 says they work (V's own look kept and put back afterwards, crash or not; clothes by REDnode's equip), and the built NPC in the Shadow Box for the exact result, its face baked (a preview project, swapped in with REDnode, as EDGEfab's props' previews) | The face bake takes minutes the first time: quick looks can leave it out and say so |
| **NE The EDGEnpc app in the game** | A REDnode app, "EDGEnpc", in an app pack shipped with the extension (as EDGEfx's `rednode/` and the Shadow Box): the go-between from the editor to the running game (ND's calls), and a designer of its own in the game, on V's puppet and inventory: the creator's controls and the wardrobe in a window over the game, a design saved to the same Desk the editor uses | Built with the `rednode` package (game, ui, api); permissions named in its `rednode-app.json` |
| **Camera to the feature** (in ND, NE and the doll) | Editing a feature brings the view to it: the face for eyes, nose, mouth, jaw and ears, the head for hair, the hands for nails, the feet for shoes, the whole body for the body | In the game: REDnode's camera, or the Shadow Box's view (`shadow_box__look`). In the editor: REDcode's view needs a camera call, part of REDcode #60's ask (`camera`) |

Proposed order: N0, then ND, then NE (which uses ND's calls), before NA, NC and NB. Each stage's steps and test are
written when it starts, at the owner's word.

### What N0 found (2026-12-28, reads only)

The full list, with what each fact rests on, is in [Tests, N0](testing.md#n0-the-live-check). In short:

| Question | Answer |
|---|---|
| Is the customization system there outside the mirror's menu? | **Yes.** It answers in the world, and says V has the customization component. Its option lists are empty until an edit is started |
| Does the mirror edit V? | **No.** The game's scripts dress a preview puppet, edit that, then keep or discard the result. V changes only when it is kept |
| Can face shapes be set directly on a body? | **Not from script.** The morph components have no script functions. The way in is the system's own option calls |
| Can the calls work on a stand-in in the world? | **Not from REDnode as it is** (ND0, below). Another project's notes say yes, on a stand-in with the customization components, but through native code of its own: the game's call that takes the target asks for a `PlayerPuppet` |
| A close-up camera? | **Yes, already built.** The Shadow Box has its own camera, down to 0.05 m, moved with `shadow_box__look`. The mirror's own camera places work only inside its menu |

### ND's shape (agreed by the owner, 2026-12-28)

A stand-in is edited, never V. This replaces "live on V" in the table above.

| Part | What | State |
|---|---|---|
| **ND0 The trial** | A stand-in in the Shadow Box, its hair and one face shape changed, then discarded | **Run 2026-12-28: stopped at the first call.** The stand-in shows, but the edit can't be started on it from REDnode ([Tests, ND0](testing.md#nd0-the-trial-on-a-stand-in)) |
| **NDa The exact result** | See in Game shows the built NPC in the Shadow Box, its face baked, from a preview project swapped in with REDnode | Next. EF16 showed the built NPC in the game, and EDGEfab previews props this way. Does not depend on ND0 |
| **NDb Live editing** | Each change on the Character tab shows on the stand-in at once; clothes by REDnode's equip | Waits on a way past ND0's stop, below |
| **NDc Camera to the feature** | Editing eyes, hair, nails or shoes moves the Shadow Box's view there | With NDa. The view gets there (ND0); the lamp is too bright up close and needs turning down |

**Why ND0 stopped.** `SetCustomizationOptionsResource` asks for a `PlayerPuppet`. Every third-person template of V read
is an `NPCPuppet`, the one the mirror uses included: the game's own menu passes it in native code, which has no such
check. The only `PlayerPuppet` template read with the creator's parts is the first-person `player_menu_fpp.ent`. It was
not spawned: when a `PlayerPuppet` attaches, the game's scripts tell every game system that the player attached and set
a quest fact, so it could change V.

**Ways to NDb, for the owner to choose:**

| Way | For | Against |
|---|---|---|
| **Ask REDnode** for one call that sets a stand-in with the customization component as the target (recommended) | Keeps the Shadow Box and V untouched. Another project does it with native code of its own | REDnode's work, and not proven here |
| Drive the game's own creator screen | Its puppet and camera are the game's | Takes over the screen, and one wrong press keeps the look on V |
| Leave live editing out | Nothing to build | A design is seen only as a built NPC |

## Open with the owner
- REDcode #60, the character stage in REDcode's 3D view (filed by this session as EDGEfab's): the doll moves onto it
  when REDcode builds it. The request moves to EDGEnpc's name.
- Equipment-EX's slots in the Wardrobe (waits on its install).
