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

As of 2026-12-25.

| Stage | Status |
|---|---|
| CDa The doll | Built on EDGEfab's branch 2026-12-21. Part A passes on EDGEnpc's build; part B (VS Code) as expected by script on the branch, its Looks answered by the owner; part C (the game) passed 2026-12-25 |
| CDb Body and Face | Built 2026-12-21. Part A passes on EDGEnpc's build; part B as expected by script on the branch |
| CDc The Wardrobe | Built 2026-12-21. Part A passes on EDGEnpc's build; part B as expected by script on the branch |
| CDd Into the game as an NPC | Built 2026-12-21, the face bake the same day. Part A passes on EDGEnpc's build; part B as expected by script on the branch (step 7, the Project view, for the next run); part C passed in the game 2026-12-25, after the face's visual controller and the scanner's name were fixed |
| EDGEnpc, its own tool | Started 2026-12-25: the repo, the views (Desk, Project, Library, Game Assets), the MCP server; part B runs again on its build |
