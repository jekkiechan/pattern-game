# Skybound

Applies to `js/climber/`. Read [the root guide](../../AGENTS.md) first.
Also read this guide for `beyblade-climber.html`, `css/climber.css` or stage assets.

## Architecture

Classic scripts, loaded in this order by `boot.js` once the trainer account is ready:

| Script | Responsibility |
| --- | --- |
| `config.js` | Worlds, Beys, trails, friends' flags, the ten authored stages |
| `engine.js` | The simulation: no page, no drawing. Says what happened through `events` |
| `sound.js` | Every sound, synthesized; the quiet tune under the climb |
| `art.js` | Pictures from `assets/sky/` and cached tints, skies and glows |
| `state.js` | Saves, menus, controls, results. `happen(e)` gives an event its words and sound |
| `render.js` | Drawing, `show(e)` for an event's effects, the 60 Hz loop |

- Read/write `climberSkybound` through `patternAccounts`; direct localStorage access would
  bypass trainer isolation. A new saved field, Bey or trail also goes in
  `src/shared/save-data.js`, or it is dropped on the next load.
- Keep `engine.js` free of the DOM: `tests/climb.mjs` plays it in Node. New things that
  happen are events, shown in `render.js` and heard in `sound.js`.
- `assets/sky/` is rendered from the Wind Road's 3D kit and the real Bey models by
  `scripts/sky-art.py`; the cell sizes are at the top of `art.js`. Plain shapes stand in
  until a picture has loaded, so nothing waits for the network.
- The climb is always 400 wide. `resize()` puts the thumbs below it on an upright screen
  and beside it on a wide one; controls never cover where the Bey lands.
- The climb behind the menus is the real simulation played by `autopilot()`.

## Game rules

- Keep fixed 60 Hz simulation with interpolated rendering, offscreen culling, capped
  pixels and capped particles. A slow device loses pixels, never speed.
- Never make a whole picture mid-climb: Storm Run paints the next world's sky a stroke a frame (`paintAhead`).
- Ten authored stages in five worlds; four Beys (THE PATTERN first); three medals a stage.
  A portal unlocks the next stage and every stage can be finished without a burst.
- Storm Run is endless and made as you climb. Every platform must be reachable from the
  last one, and the storm never catches anyone in the first four seconds.
- Hushlings bump from the side and pop from above; they never end a run by themselves.
- Gems only buy trails, and trails only change looks.
- Medals, best height, gems and unlocked stages never go down. Rescues keep the stars of
  the current attempt. Storage failure permits play for the visit.
- Burst fires on `pointerdown`: while one thumb steers, a second thumb sends no `click`.
  Telegraph wind before it pushes; crumbled platforms come back.

## Regression lesson: render every route

Stages 5–10 once defined more platforms than horizontal positions. Missing
coordinates produced NaN portal geometry; Canvas gradients threw and stopped the
animation loop even though physics-only tests passed.

- Validate finite platform, star and portal geometry before relying on a route.
- Render gameplay throughout all affected stage/style combinations using actual
  steering and unchanged physics. Do not skip drawing, inject successful routes
  or change physics merely to make a check pass.
- Run `node tests/climb.mjs` and `python tests/climber_check.py` after stage, physics,
  input or rendering changes. Together they cover all 40 stage/Bey routes with and without
  drawing, 48 storm runs, display timing, rescues, saves, two thumbs and twelve screens.
- See [tests/AGENTS.md](../../tests/AGENTS.md) for browser setup. Update affected
  classic-script cache versions when publishing a fix.
