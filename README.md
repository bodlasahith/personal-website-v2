# The Building

A portfolio you walk through: a top-down pixel-art building where each room is part of my life (work, projects, cooking, training, books) and the content floats above the floor as 3D holograms. Walk up, press **E**, read.

> Screenshot / GIF: _todo, add once the first rooms have real content._

**Status:** work in progress. The engine and lobby work; the Interview Room and Computer Lab have content (some still placeholder); Kitchen, Gym and Lounge are "under construction" rooms. The full design and build order are in [`plan.md`](plan.md).

## Run it locally

No build step. It's plain ES modules, so it needs to be served over HTTP (opening `index.html` from disk won't load the modules):

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```

Three.js 0.160 loads from unpkg via an import map in `index.html`.

## Controls

| Key | Action |
| --- | --- |
| WASD | Walk |
| E | Open the hologram you're standing near |
| Esc | Close a panel |
| P | About |

Walk onto a glowing door to change rooms.

## What's technically interesting

- **Two stacked canvases:** a 2D canvas draws the tile world and the sprite; a transparent Three.js canvas on top draws the holograms, positioned from tile coordinates and kept in sync with the 2D camera every frame (`js/engine/hologram.js`).
- **Rooms are data:** each room is a tile grid plus a `meta` map (doors, hologram anchors) and hologram definitions (`js/rooms/*.js`), so adding a room doesn't touch the engine.

## Layout

```
index.html, style.css
js/main.js            game loop, room loading, doors, interaction
js/engine/            world (tiles, camera), sprite, hologram (Three.js), panel
js/rooms/             lobby, interview, lab, placeholder rooms
plan.md               design + phased build plan
```
