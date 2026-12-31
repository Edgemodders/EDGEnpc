---
title: Docs
---

# EDGE<span class="y">npc</span> docs

EDGEnpc is the EDGE character designer for Cyberpunk 2077, a VS Code extension with an MCP server. Design a person with
the game's own character creator and wardrobe on a doll in the inventory's idle, then add them to your mod as an NPC of
their own, their face baked in. It was EDGEfab's Character Designer until 2026-12-25, when the owner made it a tool of
its own.

| Document | What it covers |
|---|---|
| [Build plan](plan.html) | Where EDGEnpc stands and what comes next |
| [Design](design.html) | The design, moved from EDGEfab: what the game has, the doll, Body and Face, the Wardrobe, an NPC from a design, the face bake, the decisions the owner made |
| [Tests](testing.html) | Every test with its steps and results |
| [Changelog](changelog.html) | Changes a modder would notice |
| [Dev setup](dev-setup.html) | What a PC needs to work on EDGEnpc |
| [EDGEfab docs](https://edgemodders.github.io/EDGEfab/) | The EDGE fabricator, where the Character Designer began, and the Shadow Box |
| [REDcode docs](https://edgemodders.github.io/REDcode/) | The editor extensions and the bridge EDGEnpc builds on |

## Roadmap status

As of 2026-12-30. Nothing is released yet.

| Stage | Status |
|---|---|
| CDa The doll, CDb Body and Face, CDc The Wardrobe, CDd Into the game as an NPC | Done: passed in VS Code on EDGEnpc's build (2026-12-28), and CDa and CDd in the game (2026-12-25) |
| EDGEnpc, its own tool | Built: the repo, the views (Desk, Project, Library, Game Assets), the MCP server. The views' test passed 2026-12-28. Connecting an assistant (NP2) waits for the owner |
| ND See in Game | Built 2026-12-28: your whole design as an NPC in the Shadow Box. Seen in the game by script 2026-12-30: the designs, the views and the light are right. Its test from the Character tab (NP4) waits for the owner. Live editing waits for REDnode |
| NM Clothes from mods | Reading a clothing mod is built (2026-12-29) and its script-run steps passed; two published mods with refits read right (2026-12-30), and the owner's own look at one (NP3) is left. Next: an NPC takes along the mod clothes it wears |
| NE, NA, NB, NC | Planned: [the build plan](plan.html) |
