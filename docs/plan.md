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
| The four views | Built 2026-12-25; to test in VS Code |
| Part B of CDa to CDd on EDGEnpc's build | Next, by EDGEweb's script |
| A Current Tests page and a dashboard entry of its own | Next |
| EDGEbuilder's shared Library rules: draft 8's `character` kind says "by EDGEfab"; ask for "by EDGEnpc" | Next |
| First release | After its tests, at the owner's word |

## Open with the owner

- Where the next character work goes: accessories and gadgets on the doll (EDGEfab's FWc, FWd), the other NPC looks
  (FN) and bodies (FB). EDGEfab's session asked the owner on 2026-12-25.
- REDcode #60, the character stage in REDcode's 3D view (filed by this session as EDGEfab's): the doll moves onto it
  when REDcode builds it. The request moves to EDGEnpc's name.
- Equipment-EX's slots in the Wardrobe (waits on its install).
