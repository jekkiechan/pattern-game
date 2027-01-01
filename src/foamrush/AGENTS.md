# Foam Rush

Read [the root guide](../../AGENTS.md) first, and [tests](../../tests/AGENTS.md) before validating.
Also read this guide for `foam-rush.html`, `css/foamrush.css`, `assets/foam/` or `scripts/foam-art.*`.

## Map

| File | What it holds |
| --- | --- |
| `config.js` | Heroes, toys, parts, rooms, missions and stars. Numbers only |
| `engine.js`, `toys.js` | The fixed 60 Hz simulation and how each toy thinks. No picture, no sound: it says what happened through `events` |
| `bot.js` | Plays by a person's inputs, for the home screen and the tests. `skill` 0 is a beginner |
| `view.js`, `room.js`, `marks.js` | The 3D picture. `flat.js` is the same interface on Canvas 2D |
| `kit.js`, `heroes.js`, `windups.js`, `cast.js`, `poses.js` | The characters, all modelled in code |
| `controls.js`, `sound.js`, `save.js`, `app.js` | Thumbs, mouse and keys; made-up sounds; what is kept; the page |

`assets/foamrush.js` is built from `app.js`. THE PATTERN's helmet comes from `../beybattle/beast-gods.js`, so a change there
rebuilds both bundles. `save.js` imports nothing, because the accounts server uses it.

## Rules

- Foam and toys only: no people as targets, no blood, no real brands or their names. Toys "pop" and calm down.
- The rule to teach is the key: a dart in the back counts double. Every attack is warned first, on the floor or the toy.
- Later missions and waves bring more toys and shorter warnings (`hurry`, and `wound` from wave 6, said on the screen).
  They never change a toy's health or what a hit costs: one heart, always.
- THE PATTERN is first on every screen and a touch stronger. `tests/foam.mjs` fails if another hero gets further.
- Belts pull toys less than you (`DRIFT`), or the slowest toy could never walk up one and a wave would not end.
- The guide (`how-to-play.html#foamrush`) repeats numbers from `config.js`; the test holds them together.
- Darts, balls, rings and toys are drawn as instances. Keep a room under about 50 geometries, and give them back in `View.open`.
- The camera keeps the hero clear of the thumbs (`inset`, `cover` in `view.js`). Recheck upright phones after any layout change.
- The coach on the first mission waits for the real move. A step never times out.

## Pictures

`python scripts/foam-art.py [heroes toys card places]` renders every still; `python scripts/capture-lessons.py foam` records the
guide's clips. Rerun them when a model, a pose, a room or the controls change. No image generators or downloaded art.
