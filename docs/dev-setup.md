---
title: Dev setup
---

# Dev setup

What a Windows PC needs to work on EDGEnpc. The shared tools are the same as in [REDcode's setup guide](https://edgemodders.github.io/REDcode/dev-setup.html) and [EDGEfab's](https://edgemodders.github.io/EDGEfab/dev-setup.html).

## 1. Base tools

| Tool | Version used | Why | Install |
|---|---|---|---|
| Git for Windows | as REDcode | Source control | `winget install --id Git.Git -e` |
| nvm for Windows and Node.js | Node 24 | TypeScript, as the rest of the ecosystem | `winget install --id CoreyButler.NVMforWindows -e`, then `nvm install 24` and `nvm use 24` |
| Python | 3.10 or later | Brand tooling (badges) | |
| Chrome or Edge | any | Renders the brand images | Already present on Windows |
| REDbridge | 0.24.0 or later (0.25.0 on 2026-12-25) | Reads and writes game files | See [REDbridge's setup guide](https://edgemodders.github.io/REDbridge/dev-setup.html) |
| REDcode | 0.10.20 or later | The doll (its animation view), its REDbridge, the open project | VS Code Marketplace |
| Blender | any recent (5.3.0 used) | Only to look at a baked face offline (Workbench renders) | Steam, or blender.org |

## 2. Repository and GitHub

```powershell
git clone https://github.com/Edgemodders/EDGEnpc.git
cd EDGEnpc
git config user.name  "CyberbuildsAI"
git config user.email "340969962+CyberbuildsAI@users.noreply.github.com"
```

## 3. Build and run

The extension is in `extensions/edgenpc`, its MCP server in `packages/edgenpc-mcp`, one npm workspace. The server bundles the extension's `src/core`, which has no VS Code imports.

```powershell
npm install
npm run build        # the extension (dist/extension.js), the core alone (dist/core.js) and the MCP server
npm run typecheck
cd extensions/edgenpc
node scripts/character-check.mjs            # part A offline
node scripts/character-check.mjs --bridge   # and the game's files through REDbridge (reads only)
node scripts/preview-check.mjs --bridge     # See in Game's previews, against a stand-in for the game; runs beside the other
node scripts/mod-check.mjs --bridge         # clothing mods, with a small one it makes; runs beside the others
```

F5 in VS Code: **Run EDGEnpc (scratch Desk)** runs it on a scratch Desk and Library under `%TEMP%`, so a development build never touches the modder's own.

**EDGEmat's core, from npm** (`@edgemodders/edgemat-core`, pinned `~0.5.0`): the game's clothes (`loadItems`, `itemMaterials`), REDbridge's client, the project lookup. Bundled into the extension and the MCP server.

**`yaml`, from npm** (`^2.9.1`, ISC, added 2026-12-29): reads TweakXL's and ArchiveXL's yaml in clothing mods. Bundled.

**From CyberTrim.** Part of `src/core/clothingMod.ts` is ported from [CyberTrim](https://github.com/ratstick/CyberTrim) by ratstick, with the author's permission; the file's head says which part.

**From EDGEfab.** A few small helpers came from EDGEfab's core into `src/core/common` (settings, Library, project paths, game file reading, pixels). The Shadow Box's PC client is `src/shadowBox/shadowBox.ts`, copied unchanged from EDGEfab's `packages/shadow-box/client`: change it there, then copy it again.

**From EDGEweb.** `media/edge-search-filled.ttf`, the filled magnifier shown while a search is on, copied unchanged from EDGEweb's `tools/icons` (2026-12-28; VS Code has none of its own).

## 4. Brand

`powershell -File tools/brand/render.ps1` renders the banner, the social and Nexus images, the icon and the badges from `tools/brand/`. Copy `docs/assets/brand/icon.png` and `tools/brand/activity.svg` into `extensions/edgenpc/images/` after a change.
