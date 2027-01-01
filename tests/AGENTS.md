# Validation and CI

Applies to `tests/`. Read [the root guide](../AGENTS.md) first.
Also read this guide when selecting validation or editing `.github/`.

## Commands and change coverage

Run commands from the repository root. Choose checks for the changed behavior;
follow the current workflow for additional suites as the project evolves.

| Change | Required relevant checks |
| --- | --- |
| Beybattle source | `npm run build`, `npm test`, `python tests/browser_check.py`, `python tests/touch_check.py`, `python tests/layout_check.py` |
| Menus, tiers, blade select, touch layout | `python tests/touch_check.py`, `python tests/layout_check.py` (every size), plus Beybattle source checks |
| Lessons, practice, picture guide, `Match.drill` | `python tests/lessons_check.py`, plus Beybattle source checks |
| Special animations/effects | Beybattle source checks, plus `python tests/special_effects_check.py` |
| Combat tactics | Above, plus `node tests/tactics.mjs` |
| Rival levels (`LEVELS`), League or story difficulty | `node tests/levels.mjs`, `node tests/tactics.mjs`, plus Beybattle source checks |
| Balance/roster/arena rules | Above, plus holdout and affected-arena balance gates |
| Playing a friend (`friend-*.js`, `server/rooms.js`) | `node tests/friend.mjs`, `npm run test:accounts`, then `node tests/account-server.mjs` and `python tests/friend_check.py`; also Beybattle source checks |
| Two seats on one screen, the 3D frame, graphics memory, quality steps | `python tests/table_check.py`, `python tests/table_hitch_check.py`, `python tests/friend_check.py` (`table`, `hands`, `graphics`), `node tests/governor.mjs`; also Beybattle source checks |
| Trainer Journey | `node tests/journey.mjs`, `python tests/journey_check.py`; rebuild if source changed |
| Wind Road islands (`field-*.js`) | `node tests/field.mjs`, `python tests/field_check.py`, plus Trainer Journey checks |
| Foam Rush | `npm run build`, `node tests/foam.mjs`, `python tests/foam_check.py` |
| Skybound | `node tests/climb.mjs`, `python tests/climber_check.py` |
| Updates and offline play (`update.js`, `sw-template.js`) | `python tests/update_check.py` (serves two releases itself; name parts to run some) |
| Shared HTML/CSS/assets | Browser suites for every affected game/mode; review screenshots |
| CI or merge policy | `node tests/auto-merge.mjs` and affected workflow checks |
| Accounts/persistence | `npm run test:accounts`, then `node tests/account-server.mjs` and `python tests/accounts_check.py`; also Beybattle, journey and Skybound suites |
| Instruction-only documentation | Check paths, commands, scope and consistency; gameplay tests are unnecessary |

`npm test` runs engine, rival levels, frame governor, two-player netcode, journey, islands, Skybound climb, Foam Rush missions, auto-merge policy and the default
balance gate. `journey_check`, `field_check`, `climber_check`, `foam_check`, `layout_check` and
`lessons_check` run their parts side by side;
name a part to run it alone.
Suites are split so each stays well under its 15-minute CI job; shared helpers are in
`tests/browser_common.py`. Install dependencies with `npm ci`. CI checks that rebuilding leaves
`assets/beybattle.js`, `assets/foamrush.js` and `assets/accounts.js` unchanged relative to the committed bundles.

## Browser setup and acceptance

1. Install `python -m pip install -r tests/requirements.txt`.
2. Install `python -m playwright install chromium`.
3. Run `python -m http.server 8000` in another terminal.
4. Run the relevant Python suites from the table above.

Optional settings: `GAME_URL`, `QA_OUTPUT` and `CHROMIUM_PATH`. Browser checks use
the configured Chromium, system Chromium when available, or Playwright's download.

- Verify the committed game through actual keyboard/touch input, screens,
  transitions, pause/focus loss, retry and reload. Check console errors and failed
  resources as well as assertions.
- Check the phone and iPad sizes in `TOUCH` (`browser_common.py`), both ways up, then
  desktop. Emulation is Chromium: it cannot prove Safari or a real device. Review screenshots for
  visual work; verify reduced motion, performance mode, Canvas fallback and
  blocked storage wherever the change can affect them.
- Beybattle coverage includes roster/tier selection, rematches, Championship,
  Practice, league progression, controls and model-cache bounds, plus lesson clips,
  every coached move, tier order and THE PATTERN's place in front.
  New players own four blades: seed `ALL_WON` (`browser_common.py`) to test with any other.
- Special-effects coverage includes every move type in WebGL and Canvas, pause,
  expiry/cleanup, simultaneous specials, mobile layouts, reduced motion,
  performance mode and finishing hits.
- Journey coverage includes all six chapters and the ending, portraits/speakers,
  choices, losses/retries, locked routes, journal, reload and confirmed reset.
  Forced battle outcomes test story progression; they do not validate combat.
- `tests/field.mjs` plays all six islands to the end with thumb inputs. The browser check
  covers two real touches, keys, focus loss, saved steps and performance mode.
- `tests/friend.mjs` plays whole battles between two simulated devices over bad networks and demands the same
  battle on both, a quick answer to every press and next to no freezes. `friend_check.py` does it with two real browsers
  over WebRTC, then lets two versions meet, then two seats on one screen; `online`, `versions`, `table`, `hands` (fingers held down, errors, late reloads) or `graphics`
  (3D: a double burst, lost graphics) runs one part. All but `graphics` run without 3D, which once hid a freeze that only the 3D view had.
- `table_check.py` counts graphics memory over shared rounds and looks for a blank or wrongly sized picture; `table_hitch_check.py` demands that
  a shared round and the next one build nothing. Both count, never time, so they work on a machine without a graphics chip.
- CI draws with the Chromium that the pinned Playwright brings, which can be older than the one on your machine and show shader faults that
  yours hides. A picture check that fails only in CI is not chance: try that version (npm's `@sparticuz/chromium` has old ones) first.
  Two different phones on two networks still need a person.
- Skybound coverage must draw all 40 stage/Bey routes and a long Storm Run with unchanged
  physics and finite geometry. Include 30/60/120 Hz display timing, star-preserving
  rescues, medals/tiers, gems, old saves, touch burst and blocked storage.
- Foam Rush coverage: `foam.mjs` plays all nine missions with all four heroes as a careful player and as a beginner,
  holds the guide's numbers to `config.js`, and keeps THE PATTERN first in the Endless Rush. `foam_check.py` draws every
  mission, then checks lessons, keys, mouse, two thumbs at every size, the flat picture, saves and blocked storage.
- CI draws in software at a few frames a second, and below about nine an island runs slower
  than real time. Wait on game state or the island's own clock (`pause`, `steady` in
  `field_check.py`), never on a fixed number of real seconds. Leave single waits without a
  `timeout`: `observe` in `browser_common.py` sets one long limit, only to catch a hang.
- Rivals are drawn at random unless one is picked. Choose one (`begin(6,2)`) before comparing pictures: how long a
  spirit stays depends on whose it is.
- Reproduce observed bugs and add focused regressions through their real failure
  paths. Syntax and physics-only success cannot establish rendering correctness.

## Balance

- Use the engine's exported `STEP` (120 Hz), seeded runs, identical bot policies
  and mirrored pairings. Preserve the 40–60% per-blade gate and THE PATTERN ranking first.
- Standard-arena holdout:
  `node tests/balance.mjs --seeds=32 --seed=98765 --gate`.
- For each affected alternate arena, run
  `node tests/balance.mjs --arena=rail --seeds=32 --seed=145 --gate`,
  replacing `rail` with `glacier`, `volcano`, `cyber` or `void` as appropriate (`void` with `--seeds=128`).
- 32 seeds place a blade to about 1.5 points either way. When a run misses by less than that, repeat that same
  gate with `--seeds=128` and record the larger run. Never tune a blade to suit one set of seeds.
- `npm run test:balance` produces the default report. Reference results live in
  `tests/balance-report.json`; detailed historical results are in `README.md`.
- Do not weaken tests, alter bot parity or bypass rendering to produce a pass.
  Report unverified areas; these checks do not replace child playtesting or
  measurements on physical phones.

## CI and merge safeguards

- Keep reproducible-bundle, core gameplay, balance and browser jobs in CI.
  `CI passed` succeeds only when every required job succeeds.
- Auto-merge uses trusted code from `main`, rechecks all jobs for the current PR
  head, and requires eligible same-repository authors, a non-draft PR and a clean,
  mergeable state. Preserve branch rules, race checks and fork/stale-run rejection.
- Never execute PR-controlled merge code or download PR artifacts in the
  privileged merge workflow. Preserve the explicit Pages rebuild after a
  token-based merge; normal branch publication is not triggered by that merge.
