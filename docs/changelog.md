---
title: Changelog
---

# Changelog

Changes a modder would notice, newest first. Release notes are made from this page (`tools/release/notes.mjs`).

## Unreleased

### New

- **EDGEnpc, a tool of its own.** The Character Designer, built in EDGEfab until now, is its own extension with its own Desk, Project, Library and Game Assets views, and its own MCP server for assistants (`npc_*` tools).
- **The Character Designer, its first step: the doll.** New Character... on the Desk makes a character and opens its Character tab. Pick Female or Male, and Show Doll opens the game's plain body in REDcode's 3D view beside the tab, playing the idle the game's inventory plays; drag to turn it, scroll to zoom. See in Game shows the doll in the Shadow Box. A character waits on the Desk with your props; the game's face and body choices and the wardrobe come next. For assistants: `npc_new`, `npc_list`, `npc_set` and `npc_box`. Needs REDcode 0.10.7 or later.
- **Body and Face in the Character tab.** The game's own character creator, every control a new game shows (38 for a woman, 40 for a man), named as the game names them: skin tone, hairstyle and hair color, eyes, nose, mouth, jaw, ears, eye color, brows, cyberware, scars, tattoos, piercings, teeth, makeup, body and nails. Step through a control's choices or pick from its list; colors are named. Each hairstyle brings its own hair colors, as in the game. Preset... puts on the game's corpo, nomad or street look, Random picks for you, and Start Over goes back to the game's defaults. The choices stay with the character, for each body. The doll doesn't show them yet. For assistants: `npc_creator`, and `npc_set` with `choose`, `preset`, `random` and `start_over`.
- **The Wardrobe in the Character tab.** Every clothing item in the game, about 1,900, in its slot: Head, Face, Outer Torso, Inner Torso, Legs, Feet, Outfit and underwear. Each item shows the game's own inventory picture and name; search a slot by words, and click an item to put it on. Picking a slot plays its check clip on the doll, as the game's inventory does. The clothes stay with the character, one outfit for both bodies. The doll doesn't wear them yet. For assistants: `npc_wardrobe`, and `npc_set` with `wear` and `take_off`.
- **A character into a project as an NPC.** Add to Project as an NPC writes your design into a project as an NPC of its own: its look made from the game's own parts your choices name, with its clothes; its entity; its name in the game; and its record, so it can be spawned. Its face is the one you designed: the eyes, nose, mouth, jaw and ears you chose are baked into its face, with the face's joints moved to match, so the eyes sit right. The Project view lists it under Characters. Add to Library keeps the character in your EDGE Library. For assistants: `npc_add`.
- **Game Assets:** the game's own character creator presets for both bodies, a click away from a new character, and the game's clothes by slot.
- **Filter in every view, Search in Game Assets.** Filter narrows a view to names and paths, its funnel filled while it is on; Search finds the game's clothes by loose words. A row you fold while filtering stays folded when you change the words or clear the filter, until a new filter finds something inside it.
