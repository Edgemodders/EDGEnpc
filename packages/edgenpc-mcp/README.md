# @edgemodders/edgenpc-mcp

EDGEnpc for AI assistants over MCP: design a Cyberpunk 2077 NPC from the game's own character creator and wardrobe, and
add it to a WolvenKit (REDcode) project as a character of its own, its face baked in.

```
claude mcp add --scope user edgenpc -- npx -y @edgemodders/edgenpc-mcp
```

Tools: `npc_new`, `npc_list`, `npc_creator`, `npc_wardrobe`, `npc_set` (gender, choose, preset, random, start over,
wear, take off), `npc_add` (into a project or the EDGE Library), `npc_box` (the Shadow Box in the running game),
`npc_clothing_mod` (what a clothing mod holds).

Needs REDbridge and the game's folder, found from REDcode's settings in VS Code (`redcode.gamePath`,
`redcode.bridgePath`), or `EDGENPC_REDBRIDGE`. The Desk is `%LOCALAPPDATA%\EDGEnpc\desk` (`EDGENPC_DATA` for tests).

Part of the EDGE tools: [edgemodders.github.io/EDGEnpc](https://edgemodders.github.io/EDGEnpc/). MIT license.
