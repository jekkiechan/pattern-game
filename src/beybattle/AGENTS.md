# Beybattle and Trainer Journey

Applies to `src/beybattle/`. Read [the root guide](../../AGENTS.md) first.
Also read this guide for Beybattle HTML, CSS, assets or integration changes.

## Architecture

| Module | Responsibility |
| --- | --- |
| `engine.js` | Deterministic simulation; no DOM or Three.js dependency |
| `roster.js` | Blade roles, visual motifs, normalized specials, tier ladder, stat bars and arena rules |
| `tiers.js` | Tier insignia, plates, frames and stat bars as markup |
| `cards.js` | The collector card, its back and the big card you turn over |
| `app.js` | Screens, input, persistence and battle integration |
| `../shared/accounts.js` | Arcade-wide trainer UI, isolated saves, cloud queue and conflict resolution |
| `progression.js` | League unlocks, which blades are owned and how to win them, skill goals and saved best stars |
| `surface.js` | Shape of the bowl; lifts the flat simulation into 3D |
| `renderer.js` | Lobby, showroom, battle and island display: places blades and holds the quality tiers |
| `governor.js` | Turns frame times into a quality step, and remembers it on the device |
| `shading.js` | Two patches to three.js lighting: skip dark lights and unshadowed pixels |
| `podium.js` | The champion's podium under the blade in the menus |
| `camera.js`, `post.js` | Shots, shake, hit-stop and slow motion; HDR, bloom and tone mapping |
| `models.js`, `blade-*.js` | 34 sculpted blades, launcher, spin blur, showroom light |
| `stadium.js`, `stadium-*.js` | Six arenas: bowl, gates, crowd, lights, screens |
| `beasts.js`, `beast-*.js` | Skinned spirits for the entrance and specials; the top tiers live in `beast-gods.js` |
| `vfx.js`, `vfx-*.js` | Pooled sparks, rings, shells, debris and confetti |
| `signature-rules.js` | The rules of the nine top-tier special moves, and `answer()`: what to tell the player facing one |
| `signatures.js` | One table of how those moves are staged: length, camera, banner |
| `vfx-signatures.js`, `vfx-sig-*.js`, `signatures-canvas.js` | Those moves in 3D and in the Canvas view |
| `rivals.js` | The sheet that picks a rival and its level; the words for each level |
| `entrance.js`, `popups.js`, `clash-ring.js` | Entrance title cards; floating hit numbers; the rings of a clash |
| `tutorial.js`, `practice.js` | Lesson dialog; the coach for hands-on practice |
| `../../js/lessons.js` | Lesson words and clip player, shared with the picture guide |
| `friend-ui.js` | Two-player screens: choose, code, join, lobby; what `app.js` asks about a shared battle |
| `friend-match.js`, `friend-sync.js` | Online duel: who deals a round, input exchange, guessing and going back, pause, broken line, repair |
| `friend-link.js`, `friend-view.js` | The line between two devices (WebRTC); how each side sees the battle, the guest in a mirror |
| `tempo.js` | When a battle stops or slows for a moment, for the 3D view and for two devices alike |
| `friend-table.js` | Two seats on one screen: touches, keys, launch and clash for each player |
| `steady-math.js` | Sines and roots that give the same bits on every browser |
| `audio.js`, `audio-*.js` | Synthesized effects, crowd and adaptive music |
| `fallback.js` | Playable Canvas 2D rendering |
| `special-effects.js` | Special-move banners; projected effects for the Canvas view |
| `journey.js` | Authored story data and pure validated save transitions |
| `journey-ui.js` | Partner choice, sky map, talking scenes, finale and journal |
| `field-maps.js` | The six islands, drawn as text: one character is one tile |
| `field-sim.js` | Walking, launching and everything it wakes; no DOM or Three.js |
| `field-view.js`, `field-kit.js`, `field-props.js`, `field-people.js` | The islands in 3D, and the figures walking on them |
| `cast/` | The people, drawn in code: `cast/<id>.js` is one person; `rig.js` draws portraits, `figure.js` builds the 3D figure, `stills.js` paints moods in talks |
| `field-screen.js` | Thumb stick, launch button, goal card and hints around an island |

Buttons, tiles, dialogs, slabs, counters and the dock are `css/game-ui.css`, shared with the other
pages; `css/lobby.css` is the home screen and the bar on every menu; `css/league.css` is only resets
and notices. `css/match.css` owns the scoreboard, action buttons, launch, clash, results and
bracket at every size; `css/beybattle-arena.css` the 3D view, words over it and the entrance;
`css/beybattle-roster.css` tier frames, blade select and league; `css/cards.css` the collector cards; `css/unlocks.css` locked blades and the prize dialog;
`css/friend.css` two-player screens and seats; `css/rivals.css` the rival sheet and the five level steps; `css/lessons.css` lessons, practice and the picture guide; `css/beybattle-specials.css`
special banners. `css/journey.css` is the story; only its
narrator and journal use Noto Serif. The build entry is `app.js`; generated output is
`assets/beybattle.js`. Run `npm run build` and commit the output after source edits.

## Mechanics and progression

- Preserve all 34 playable blades and historical collection tiers. The nine-tier
  League Run progresses through rivals, stadiums and tactics, with optional skill
  stars. Practice, first-to-two Duel and three-duel Championship remain available.
- What a card says a special does is `moveFacts` (numbers), `moveTip` (best moment) and one `MOVE_LINES`
  sentence per blade, without numbers. `tests/engine.mjs` plays every special and compares: never type a number in.
  Specials should have distinct utility and readable counterplay. What a move says it is doing is
  `SPECIAL_NOW` in `roster.js`; its numbers come from engine events (`heal`, `absorb`,
  `special-miss`).
- Mythical tier and above each have a rule of their own in `signature-rules.js` and exactly one clear answer. The
  warning, hint and lit button all come from `answer()`. The answer must work for a slow child in a real fight, not
  only on paper: `tests/engine.mjs` presses the lit button .4 s late and it has to pay. A blow that wants a guard
  winds up for `WIND` first, drawn as a shape closing on the rival (`closing()`). THE PATTERN's edge belongs in his
  special, which can be read and beaten, more than in his body numbers: those reward mashing.
- The Unknown is nothingness, everywhere at once: black, one ring of light, no face, never colourful or random.
  Its Black Hole (`hole`) is the only move a guard cannot stop. The answer is a dash out just before it shuts
  (`HOLE_EXIT`), so the bright ring must sit exactly on `HOLE_R` and the prompts must say dash, never guard.
- The Tar (33) must stay stronger than The Unknown and weaker than THE PATTERN in every arena
  (`tests/balance.mjs` checks the order). It is a Balance blade with no numbers of its own, so tune only its special.
  Roadblock (`road`) is true invincibility: every loss of spin and every push asks `solid()` first, so any new one must too.
  Its price is the crack after it, with no guard; never remove that. It is drawn as a driver in helmet and suit:
  a shiny black figure with a face would recall a racist caricature.
- Difficulty is `LEVELS` in `engine.js`, five steps named in `LEVEL_ORDER`, and only changes AI choices/reaction time. Keep
  the bottom step winnable for a child who presses slowly, and every step a step, not a wall: `tests/levels.mjs` plays
  pretend children up the ladder. `BOT` is what balance runs use; it is not a level, so never tune it for difficulty.
- The player picks the rival and level for a duel (`options.rival`, null for a surprise). League and story set their own.
- Collection rarity is independent of combat power; do not add hidden health, damage or tier multipliers. Only THE
  PATTERN carries his own numbers (`profile` in `roster.js`): the balance gate requires
  him to rank first in every arena and still stay under 60%.
- `TIER_ORDER` is the only tier ladder. Lists run strongest first through `BY_PRESTIGE`;
  a tier always shows its shape and its name, never colour alone.
- A collector card (`beyCard()`) has no overall score: blades of one role share their numbers
  and a tier is not strength, so the tier's emblem stands there. Its text and sizes are in `cqw`:
  check a new spot at its real width, because a card under 240 px drops its move chips, one under 150 px words, and one under about 95 px
  its numbers too. `mini` is picture only, for the home rail.
- The big card follows the finger one to one and always rests on a side (`settle()`). Layers inside
  `.card-turn` must not cross in 3D: Chromium splits them and clips the spirit.
- Open a dialog from `click`, never `pointerup`: that same tap's click would press a button inside it.
- Card spectacle climbs with the tier and must stay obvious at 110 px: plain metal up to Champion,
  gold rings and a spirit outside the frame from Legendary, foil, glow and stars from Mythical, and
  the golden sunburst for THE PATTERN alone. Spirits need a darker face than their own colour.
- `Match.drill()` exists for guided practice only and does nothing in a real match.
- The engine only knows x/z. Never read rendered positions, camera state or
  `timeScale` back into it; slow motion feeds it less time, never different rules.
- Spin clash, gates and finish kinds are rules, not effects. Keep `GATES`,
  `GATE_SPIN`, `FINAL`, `BEAT`, `PERFECT` and `GOOD` exported from `engine.js` and drawn from there. The
  rival's distance from the beat is the only difficulty lever in a clash.
- When a clash comes is a rule the player can see, never luck: `clashReady` puts up the sign, and then the next dash to land
  always starts one. Before, one hard hit in six did, for no reason anyone could see, and players called it broken.
- Everything a clash needs is on the screen from its first frame: `ClashRing.room` is the space the HUD leaves, and the ring starts
  inside it. On an upright phone it once began off both sides and was unseen for half its way. Only one ring moves: no
  other rings, cards or slow motion over it. `layout_check.py` measures this at every size.
- The Championship climbs (`CUP` in `progression.js`): higher tiers each stage, and only the final at the level the player picked.
- A clash is one ring and one tap, the first one: the closer wins, never the faster. Three beats in a row confused
  players, and so did a button saying "Tap!" while tapping was too soon: it says wait until then. A tap carries the
  clash's own clock (`lockClock`) as the player saw it, so a friend's line cannot make it late. `clash-ring.js` draws it for every view.
- Rounds should last about 35 seconds; the owner found 26 too short. `WEAR` sets that alone. Longer rounds hold more
  specials, so the top tiers gain from them: run every arena's balance gate after touching it.
- High ground is decided when the dash starts (`above()`, `HIGH`), never by a hidden number: the floor arrows, the
  button and the hit all say so. A rival that climbs first does it in plain sight. Roles ride at much the same
  height (`ride`), because a role that rides higher gets the bonus for free.
- Preserve the 120 Hz simulation and exported `STEP`. Balance comparisons use
  seeded, mirrored pairings and identical bot policies with the existing 40–60%
  win-rate gate. See [test guidance](../../tests/AGENTS.md) before tuning.
- What a player owns is computed from league medals (`ownedBlades`), never saved. `selected` and
  `featured` in `app.js` may be a locked blade on show; `options.player` is always owned, and
  `useOwned()` runs before anything that starts a match. Wind Road partners and rivals ignore locks.
- Prizes: every tier must win at least one blade, one star is enough, and each blade has one way to be won.
- Preserve trophy/settings migrations, best stars and earned league unlocks.
- Route Beybattle and journey persistence through the account storage interface.
  Guest keys must never become another trainer's defaults. Cloud writes carry
  the expected trainer ID and revision; preserve both checks. Account switching
  reloads the game. Server auth and database setup are documented in README.md.
- Await the shared `patternAccountsReady` instance; do not create a second account
  client inside the Beybattle bundle. The same trainer also owns Skybound progress.

## Playing a friend

- Online, only button presses and steering travel, 30 turns a second, and each device runs the whole
  battle. So `engine.js` must give the same bits everywhere: use `steady-math.js`, never `Math.sin`, `cos`,
  `atan2`, `hypot` or `pow`, and never read anything but the match in it. `tests/friend.mjs` fails otherwise.
- Never wait for the network. A turn whose news is late is played on a guess, then `Sync.rewind()` goes back and plays it
  again. So everything that decides a battle must be a plain value on the match or its blades, or `Match.save()` misses it.
- Read online events from `friends.events()`, never from `match.events`: `Sync.news()` shows each once. An event with
  words, a camera shot or a score waits until it is certain; only sparks and clinks (`QUICK`) may rest on a guess.
- Slow motion online comes from `tempo.js`, not the display: a device that drew none would run ahead and have to stop.
- The two sides of a line never open at the same moment. What arrives on `sure` before this side is up waits in `early`:
  a dropped greeting once left one host in ten looking at the code while the friend stood in the lobby.
- Joining is quick because everything that can be done before the tap is (`warm`, `prepare`, `Line` in `friend-link.js`).
  Do not add a call or a fixed wait between the tap and the lobby; `friend_check.py` counts the calls.
- Both devices must run the same rules. `fingerprint()` in `friend-sync.js` notices a changed rule, blade or
  arena by itself, and the older device fetches the new version and comes back (`mend`, `renew`; a host keeps its room).
  It cannot see a changed message or a change in `friend-sync.js`: raise `RULES` there for that.
- The host is blade 0. The guest sees the arena mirrored in x (`friend-view.js`), which the gates allow; a new rule
  or arena must keep that mirror. `app.js` reads `match` (the view) for pictures and sends moves through `friends`.
- `match.versus` turns the AI off. Neither player gets a warning, a longer cut-in or a slower rival: seats stay equal.
- Players bring blades they have won. No chat, names only, no list of strangers: a code is the only way in.
- One screen: upright, the players sit at the two ends, the far seat is turned round and the camera looks straight
  down; sideways, two upright columns. A finger belongs to the half it lands in. Only `blade 0`'s device gets the win
  online; a shared screen counts for nobody.
- One screen always has fingers on it, and browsers send no `click` then: a button needed in a fight acts on the touch.
  What answers a press or must keep time (marker, TAP!, cooldown start) goes in `FriendTable.live()`, every frame; `update()` runs only 12 times a second.
- Friend battles need the trainer service. The copy without it offers one screen and links to the live game.

## Trainer Journey — The Wind Road

- Keep the six authored chapters, three starter choices, remembered dialogue,
  regional battles, journal and complete ending coherent.
- The chosen starter remains the trainer's companion. Losses, retries and replays
  preserve earned seals. Confirmed restart resets only the journey.
- Journey autosave is independent of league/settings and Skybound progress.
  Validate save transitions; blocked storage still permits the current visit.
- Each chapter is: arrive, talk, explore the island, duel in its ring, then the wind comes
  back. Five Breezes an island are optional and must never block the road.
- An island is hushed (grey, still) until its seal is won. That change is the reward:
  keep it big, and keep reduced motion to a plain cross-fade.
- Every quest must be solvable by walking and launching alone; `tests/field.mjs` proves it.
- The story turns on two phrases: Echo's “Never again” stopped the wind and “Again!” brings it
  back. Each chapter should ask that question again; the Spire answers it.
- Portraits track the current speaker, including reply-speaker changes, and each line's `mood`.
- The cast is code only: no generated or traced pictures, and nobody is a likeness of a real
  person. Change a person in `cast/<id>.js`, then run `node scripts/cast-stills.mjs`,
  `scripts/road-art.py` and `scripts/capture-lessons.py sky-storm`.
- Ids (`sora`, `ren`, `mio`, `aki`, `yuki`, `kaede`) are older than the names players see (Gus,
  Tally, Fern, Miles, Lumi, Pepper). Saves, files and Skybound use the ids: never rename them.

## Rendering and validation

- Every engine event reaches the screen through `present(e)` in `app.js`: display,
  banners, sound, words. Add new events there, then in `vfx.js` and `audio-sfx.js`.
- Mythical tier and above own a signature move. A new one must not reuse another's
  shapes, and spectacle rises with the tier. It draws the state of the rule (tiles, gates, stars,
  bites, rocks, thorns, lamps), in every view and with reduced motion too, and never changes it. Keep solids opaque; see-through layers cost phones.
- The name card and the summoned figure share the strip between scoreboard and buttons.
  On short phones the card shrinks first (`place()`), then the camera backs off (`nameBand`).
- A top-tier spirit is one idea given a body, the same idea its special plays out (nothingness, order, an endless
  dragon). Give it a silhouette and colours no other spirit has, dark bodies with light only in the accents
  (`tone.rim` tints everything: keep it dim), and an honest `height`, which keeps crowns below the home logo.
- White-hot cores may cover a blade for about 0.1 s only. Keep energy in rings,
  streaks and embers so both blades stay readable; show one message at a time.
- Battle clones share materials with every live blade of the tier: never tint a
  mesh material in place. Dispose clones before originals.
- `assets/blades/*.webp` are pictures of the real models. After changing models,
  regenerate all 34 with `display.snapshot(id, 768, 640)`, trimmed to 336×280. Then
  rerun `scripts/render-spirits.py`, `scripts/arcade-art.py` and
  `scripts/capture-lessons.py`, whose pictures and clips show the same models and HUD.
- Reduced motion is one still, wide shot: no easing camera, crowd glow, light pulse
  or lean. The effects suite compares exact pixels between two moments.
- `display.battle()` and `openField()` draw every mesh once, hidden ones too (`rehearse`):
  shaders and shapes are only finished when first drawn, and that takes several frames.
  New meshes must exist by then; `browser_check.py` fails if a fight builds anything.
- The dish fills most of the screen, so its shader sets the frame rate. Paint that never
  changes goes in the wear map, drawn once (`wearMap` in `stadium-bowl.js`), not in the
  per-pixel paint. The sky is drawn after everything solid for the same reason.
- Tablets run out of memory bandwidth first. The battle's frame buffer is 4 bytes a pixel
  and has no alpha; only the showroom needs one. Full-screen passes and buffers cost dearly.
- The next round keeps the blades, launchers, signature moves and shaders of the last one (`makeFighter(last)`, `cast()`): whatever a
  round changes on them must be put back there. Setting a canvas's size, even to the same one, empties and rebuilds it: `resize()` asks first.
- iPad Safari closes a page that holds too much memory. Only the scene on show keeps screen-sized buffers and a shadow map; on a page without
  the 3D view `resize()` gives them all back. `tests/table_check.py memory` counts the bytes.
- Lost graphics pause the battle and nothing is simulated meanwhile. After 3 seconds `newGraphics()` in `app.js` makes a new canvas and display:
  anything that keeps its own reference to `display` must be in its list. `frame()` asks for the next frame first, so an error can never stop the game.
- From straight above (`drawBattle()`), rows under the solid half of the seat panels and arena parts outside the picture are skipped.
  The .47 there follows the 50% stop of `.seat` in `css/friend.css`.
- A shader that leaves pixels out early (`return`, `discard`) before reading a texture or a derivative puts flickering specks on their
  neighbours: pixels are worked out in blocks of four. Leave out only what is a few pixels away from anything seen (`floorPass`).
- A quality tier never changes inside a fight: building its shaders froze the picture for seconds. Until the next round the picture only gets
  softer (`soften()`). A sharper step that failed is not tried again for a week.
- The governor steps down when one frame in ten is late, and leaves four frames undrawn first
  to see how fast the screen itself runs: in battery saver an iPad shows 30 a second whatever
  is drawn. Try changes against the pretend devices in `tests/governor.mjs`.
- Without a graphics chip (`capability()`), stay in tier 0 with a pixel budget; CI
  and old laptops use this path. `?quality=0|1|2` pins a tier for testing.
- Reuse blade models for previews and battle, with bounded live caches, pooled
  effects and capped pixel density. Do not build the whole roster each browse.
- Keep WebGL and Canvas behavior usable; effects reflect real combat events and
  respect pause, reduced motion, performance mode and round cleanup.
- Follow [tests/AGENTS.md](../../tests/AGENTS.md): build, core checks, affected
  tactics/balance checks and Beybattle browser coverage. Special-effect changes
  also need `python tests/special_effects_check.py`. Story changes also need
  `node tests/journey.mjs` and `python tests/journey_check.py`.
