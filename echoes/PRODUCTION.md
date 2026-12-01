# JEWEL — Echoes of Eternity
Status: preproduction; no playable release in this directory.
## Design
15–20 minute guided historical apprenticeship, mobile-first. Museum inspection -> workshop demonstration -> gemstone collection -> harbor trade -> snapped inlay crafting -> royal symbolism -> museum legacy. Fictional dialogue and reconstructed geography clearly labeled. No quiz gates.
## Storyboard and world
Museum closeup fades to workshop. Artisan greets player. Highlighted turquoise on merchant tray; player follows indicated route, taps to collect, then returns to workbench. Inspect original artifact and place an inlay. End with evidence journal. Later chapters add harbor, royal residence and burial context. Compact pedestrian paths connect workshop, market and harbor; royal residence north; burial area outside town. No claim of accurate archaeological layout.
## Characters/assets
Goldsmith, merchant, trader, scribe, attendant and fictionalized royal patron. Require textured rigged humans with historically informed linen clothes, walking, idle, gesture and work animations. Require textured mudbrick workshop, workbench, tools, mineral meshes and licensed ambient audio. No primitive human substitutes. No assets imported yet.
## Research inventory
- https://www.makehumancommunity.org/about/license.html — core graphical assets CC0; software separate GPL/AGPL licenses.
- https://github.com/TuriaArt/3d-gen-TU — candidate generator, repository states MIT code and CC0 MakeHuman data; actual export and garment suitability not tested.
- https://threejs.org/docs/pages/GLTFLoader.html — glTF loader and supported compression extensions; browser rendering selected.
- https://www.metmuseum.org/art/collection/search/544232 — primary historical source, accession 16.1.3a,b, Dynasty 12, Senwosret II, Lahun excavation 1914; gold, carnelian, lapis, turquoise, garnet. Royal-name symbolism, falcons, ankh, cobras and Heh. Museum description and audio differ in inlay count; avoid making count a game requirement. Possible parentage uncertain.
- https://egyptianinscriptions.org/object/436-pectoral-and-necklace-of-sithathoryunet-with-the-name-of-senwosret-ii — identifies image CC0.
Trade origins and period comparisons need additional historical sourcing before release.
## Architecture
Three.js scene, GLTFLoader, animation mixer, navigation graph initially then evaluate Recast; pointer input and optional keyboard; objective state machine; accessible text and speech; inventory and evidence ledger; local save with schema version. Crafting via pointer raycasting and snap sockets. Evaluate Rapier only if required. Static hosted build; no API secrets or runtime account.
## Vertical slice
1 load assets and show progress; 2 guided walk to artisan; 3 framed subtitled dialogue; 4 guided walk to highlighted turquoise tray; 5 collect, remove item mesh, update inventory; 6 return to bench and snap inlay; 7 inspect museum image and record evidence. Objective always includes destination, distance, route and guide action. No random searching.
## Mobile
Adaptive DPR, compressed textures and meshes, bounded draw calls, lazy chapter loads, reduced graphics mode; show explicit load errors. Target portrait and landscape. No arbitrary timing or scores.
## QA gates
Validate licenses and historical suitability; inspect models and animations; test fresh load, tap/drag separation, route reachability, collection idempotency, inventory, snap retry, save/reload, speech fallback, missing assets, completion and reset; desktop Chromium, simulated mobile Safari/WebKit and physical-device check where available. Record actual results, not assumed successes.
## Blockers
No verified historical rigged human export or workshop asset in repository; no runtime build, browser tests or deployment verified. Do not publish another placeholder as a game. Existing versions remain untouched.
