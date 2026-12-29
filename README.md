<p align="center"><img src="docs/assets/brand/banner.png" alt="EDGEnpc: design new people for the city, from the game's own creator" width="100%"></p>

<p align="center">
<img src="docs/assets/brand/badges/status.svg" alt="status: in development">
<img src="docs/assets/brand/badges/game.svg" alt="game: Cyberpunk 2077">
<img src="docs/assets/brand/badges/makes.svg" alt="makes: NPCs">
<img src="docs/assets/brand/badges/license.svg" alt="license: MIT">
<a href="https://edgemodders.github.io/EDGEnpc/"><img src="docs/assets/brand/badges/docs.svg" alt="docs"></a>
</p>

**Status: in development, not released yet.** The Character Designer moved here from EDGEfab on 2026-12-25; its four
stages passed their tests there, in VS Code and in the game.

EDGEnpc is the EDGE character designer for Cyberpunk 2077: a VS Code extension with an MCP server for assistants. You
design a person with the game's own character creator and wardrobe, on a doll that plays the inventory's idle, then add
them to your mod as an NPC of their own: their look, their face baked in with the shapes you chose, their name, and a
record you can spawn.

## What it does

- **The Desk:** characters you are designing, each in its Character tab.
- **Body and Face:** every control of the game's character creator (38 for a woman, 40 for a man), named as the game
  names them, with its presets, Random and Start Over.
- **The Wardrobe:** the game's clothes in their slots, with the game's own inventory pictures.
- **Add to Project as an NPC:** its `.app` look, `.ent`, name and TweakXL record, with the face baked so its eyes,
  nose, mouth and jaw are yours and it blinks and talks as an NPC does.
- **See in Game:** the whole design in the Shadow Box, drawn by the running game, with no project needed.
- **The Library:** characters kept in the EDGE Library, shared by every EDGE tool.
- **Game Assets:** the game's character creator presets and clothes, a click from a new character.
- **Clothes from mods:** what a clothing mod holds, piece by piece: slots, colors, sizes and the bodies it fits.
- **For assistants:** `npc_*` tools over MCP, the same features as the editor.

## Needs

VS Code with [REDcode](https://github.com/Edgemodders/REDcode) (the game's files, through REDbridge). The game, REDnode
and the Shadow Box only to see a character in the game. ArchiveXL and TweakXL in the game for the NPC.

## Thanks

Reading clothing mods is ported in part from [CyberTrim](https://github.com/ratstick/CyberTrim) by ratstick, with the
author's permission.

## Docs

[edgemodders.github.io/EDGEnpc](https://edgemodders.github.io/EDGEnpc/): the build plan, the design, the tests, the
changelog and the dev setup.

## License

MIT. EDGEnpc talks to REDbridge (GPL-3.0) only as a separate process. It reads the game's files on your PC; no game
data is in this repository.
