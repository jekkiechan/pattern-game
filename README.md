# Pattern Spin League

[Play Beybattle](https://pattern-games.vercel.app/beybattle.html) · [Pattern Arcade](https://pattern-games.vercel.app/) · [Foam Rush](https://pattern-games.vercel.app/foam-rush.html) · [Skybound](https://pattern-games.vercel.app/beyblade-climber.html)

Beybattle is a 3D spinning-top game for ages 8–12. Blades hang from launchers over a sculpted stadium bowl in front of a live crowd, drop in, orbit, grind and smash; every blade carries a giant 3D spirit that rises on its special. The League Run has nine tiers, from Novice to God, with named rivals, changing stadiums and increasingly tactical AI. Win a first-to-two duel to unlock the next tier; earn two optional skill stars and replay without losing your best result. The lobby is one full screen with your blade spinning on a champion's podium, a big Battle button and a dock for the league, the story, the blades and the lessons. You start with four blades and win the other 29 in the League Run; THE PATTERN, the strongest blade in the game, is the prize for beating him in God tier. The game is made for iPads and phones first, held either way, and works with a keyboard and mouse too. Quick Duel, three-duel Championship and guided Practice remain available. **2 players** battles a friend, online or on one screen.

## Foam Rush

The wind-up toys at the Parcel Dock are wound far too tight, and THE PATTERN has a foam-dart blaster. One thumb runs, the other blasts; hold the button and it aims for you, drag it to aim yourself. Every toy has a golden key on its back, and a dart there counts double. Everything here is a toy: nobody is hurt, the Windups pop and calm down.

- **Nine missions** in three places (Parcel Dock, Paint Works, Clock Heart): clear the waves, power up the pads, beat the boss. Three stars each: finish it, get hit twice or less, and pop enough keys or beat the boss fast. A worse try never takes a star away.
- **Endless Rush.** Pick one of three parts after every wave, with a boss every fifth. From wave 6 the toys are wound tighter and get faster, and the screen says so. They never get more health or hit harder.
- **Four heroes.** THE PATTERN (Hexfire: every sixth dart is gold) is yours from the start and a touch stronger, as his bars show. Win mission 2 for Zip (Twin Snaps), mission 3 for Mallow (Big Puff) and mission 6 for Wren (Longfeather). Each has a special of their own.
- **Controls.** Touch: stick, Blast, Roll, Special. Keyboard and mouse: WASD or arrows, mouse to aim and blast, Space to roll, E for the special, P to pause.

The first mission teaches by doing. Stars, heroes, best wave and switches save on the device or with a trainer. Without WebGL 2 the same game is drawn flat, from above. All art, models and sounds are made in code; `scripts/foam-art.py` renders the stills.

## Skybound

Your Bey bounces by itself; you steer. Land in the middle of an island for a **Perfect**, chain five and you are in **flow**, where every gem counts double. Bop Hushlings by landing on their heads, fly through wind rings, and catch a magnet, a bubble or a rocket. A full bar gives one extra jump in mid-air.

- **Stages.** Ten authored climbs through five sky worlds. Reach the portal to unlock the next one. Three medals each: the portal, every star, and no rescues. A missed jump goes back to the last flag and keeps the stars already collected. Clearing all ten earns God tier.
- **Storm Run.** One endless climb, new every time, with a storm rising behind you that gets faster as you go. Friends from the Wind Road have left flags in the sky, from Gus at 50 m to Echo at 1500 m.
- **Four Beys.** THE PATTERN is good at everything, Knight Shield turns sharpest, Serpent Coil reaches furthest and Leon Claw has the biggest burst. They are the real Beybattle models.
- **Gems** add up over every climb, even a lost one, and unlock seven trails. Trails only change how you look.

Medals, best height, gems and choices save on the device. Saves from the first Skybound keep their medals and Bey.

## The Wind Road

The wind has stopped. Beys barely spin, islands are sinking, and small purple Hushlings sit where the breeze used to be. Choose **Wind Road** on the Beybattle home screen, name your trainer, pick a partner (Impact Drake, Knight Shield or Wizard Arrow) and find out why.

The story has six chapters on six sky islands: Kite Hill, Whispering Cedars, Lantern Crossing, Mirror Lake, Ember Pass and the Sky Spire. Each one plays the same way: talk to the people who live there, **explore the island in 3D**, solve its trouble by walking and launching your Bey (light lamps, ring singing stones, chase off Hushlings), then battle in the ring. Win the wind seal and colour and wind sweep back over the whole island. Five hidden Breezes on each island are optional. Your answers are remembered later and written in your travel journal, and the sixth chapter ends the story.

On a touch screen, one thumb walks (or tap where you want to go) and the other launches. On a keyboard, use the arrows or WASD, and Space to launch or talk. The cast is drawn in code: portraits whose faces follow what they say, and the same characters walking the islands as small 3D figures.

Story progress, your place on the island and dialogue save on this device, separately from League Run and Skybound. Losses and replays keep earned seals. Starting over asks first and resets only the story. If storage is unavailable, a notice says that progress lasts for the visit. Battles use the normal rules; opponents become more tactical along the route. In the Canvas view without 3D graphics the islands are skipped and the story goes from talk to battle.

## Rivals and levels

**Battle!** asks who you want to fight. Pick any of the 34 blades, won or not, or **Surprise me**, and one of five levels. Both choices are remembered, so the next battle is two taps. **Change rival** on the result card opens the same sheet, and a tip suggests a level down after a lost duel, or a level up after winning without dropping a round. The very first battle skips the sheet and offers the lessons.

A level changes only how the rival thinks: how often it decides, how long it warns you, how often it attacks and guards, how close to the beat it taps in a clash, and, from Expert, how often it climbs above you before it dashes. Spin, damage and cooldowns are the same as yours at every level. `LEVELS` in `engine.js` holds the numbers. The table shows how many rounds three simulated players win, with the starter blades against every rival (`tests/levels.mjs`). They are pretend children, useful for comparing the steps, not a measurement of real ones.

| Level | Presses every 2.4 s | Presses anything | Reads and reacts | Used in |
| --- | --- | --- | --- | --- |
| Rookie | 66% | 89% | 97% | Novice, Apprentice, story chapters 1–2 |
| Challenger | 54% | 82% | 96% | Advanced, Elite, story chapters 3–4 |
| Pro | 21% | 55% | 89% | Champion, Legendary, story chapters 5–6 |
| Expert | 8% | 32% | 77% | Mythical, Transcendent |
| Master | 1% | 4% | 35% | God |

**Championship** is three duels that climb. Each stage draws its rival from higher tiers: Novice to Advanced, then Elite and Champion, then Legendary to Transcendent, with THE PATTERN, THE TAR and THE UNKNOWN joining the final from Expert up. The level you pick is the final's; the first two duels are played one level lower, and the line-up shows each rival's level. Losing a duel only means trying that rival again. `CUP` in `progression.js` holds this.

## Winning blades

Everyone starts with one blade of each style: Storm Pegasus (Attack), Draciel Shell (Defense), Wizard Arrow (Stamina) and Phoenix Blaze (Balance). Beating a League Run tier wins its blades, and one star is enough:

| Beat | Win |
| --- | --- |
| Novice, Apprentice, Advanced | Samurai Saber, Shark Edge, Tyranno Beat (one each) |
| Elite | 7 Elite blades |
| Champion | 6 Champion blades |
| Legendary | 5 Legendary blades |
| Mythical | 3 Mythical blades |
| Transcendent | 3 Transcendent blades |
| God | THE PATTERN |
| 18 stars, from any tiers | THE TAR |
| All 27 stars | THE UNKNOWN |

Locked blades can be looked at, on the stage and as a full card, and the big button says how to win them. **My blades** shows what you own and the next prize. New blades appear on their cards after the win; tap one to use it next. Rivals and the Wind Road partners can be any blade, locked or not. What you own follows from your league medals, so league wins from before blades had to be won still count. A saved blade that is not won yet is swapped for Storm Pegasus.

## Tiers and THE PATTERN

Blades are listed strongest tier first: **God, Immortal, Unknown, Transcendent, Mythical, Legendary, Champion, Elite, Advanced, Apprentice, Novice**. Each tier has its own name plate, badge shape and card frame, and higher tiers get bigger cards with their spirit on them. Tap a tier to jump to it, or search for one.

Every blade is a collector card: its tier emblem and role, its picture, its name and special move, and its Attack, Defense and Stamina out of 10, with the best number in its role's colour. The better the tier, the richer the card: from Legendary up the spirit climbs out of a gold-ringed frame, from Mythical up the card is foil with stars, and THE PATTERN alone stands in a golden sunburst. The home screen deals the top cards in a row and keeps your own card beside the podium. A locked card is dimmed with a padlock, and you can still pick it up and spin it. Tap that card, the blade on the stage, or a chosen card a second time to pick it up. Drag to spin it all the way round, flick it to send it whirling, or tap to turn it over, and use the arrows to leaf through the collection. The back shows the special move as numbers: the spin it takes or gives out of 100, the share of a hit it blocks or bounces back, how long a shield lasts and the best time to use it. Effects wear the same marks as the stats: a sword takes spin, a shield blocks, a loop heals. Tap your rival to read their card before a duel. There is no overall score, because blades of one role have equal numbers and a tier is not strength.

A tier says how rare and spectacular a blade is. It does not change its strength, with one open exception: next to other Balance blades, THE PATTERN hits a little harder, takes a little less damage and loses spin a little slower. The gold part of his stat bars is that edge. In automated matches between equal players he wins 56–60% and ranks first in all six arenas; every blade stays between 40% and 60%.

The nine blades of Mythical tier and above have a special move with a rule nobody else has, and one clear way to beat it. The warning, the hint and the lit button always say what that is:

| Blade | Tier | Signature move | How to beat it |
| --- | --- | --- | --- |
| THE PATTERN | God | **Pattern Recognition.** The floor becomes a lattice. Every new tile the rival crosses turns gold and adds to the hit; at six, or when time is up, all the gold strikes at once. | Stay on the gold tiles, then guard as the hexagon closes on you |
| THE TAR | Immortal | **Roadblock.** The floor turns to road and eight barriers close round it. For three seconds nothing costs it any spin or moves it, and a rival that touches it crashes and is thrown back. Then the wall cracks open: no guard, and the first hit does 1.8 times the damage. | Keep away while the lamps go out, then dash in when it cracks |
| THE UNKNOWN | Unknown | **Black Hole.** The floor goes dark, hooded figures appear all round the rim, and a hole in the middle drags the rival in and snaps shut. A guard does not help. | Dash out just before it shuts |
| L-DRAGO DESTROY | Transcendent | **Dragon Emperor.** Three fire serpents coil round the rival and drink its spin, sip after sip, for as long as it stays inside the ring of fire. | Dash clear: one dash gets out |
| BIG BANG PEGASIS F:D | Transcendent | **Final Drive.** It races round the rim through six star gates, stronger with each, and dives when its player taps again. | Guard as the star closes on you |
| PHANTOM ORION | Transcendent | **Phantom Orbit.** Five stars circle him and heal him one by one while he all but stands still. | Hit him: a bump knocks one star away, a dash two |
| HELL KERBECS | Mythical | **Dark Pull.** A chain holds the rival close while three jaws bite in turn. | Dash into him to snap the chain |
| DIABLO NEMESIS | Mythical | **Zero-G Void.** The rival loses its grip, and three boulders fall where it is heading. | Get out of the shadows: steer away or dash |
| OBSIDIAN FANG | Mythical | **Thorn Armor.** Every hit on him is weakened and makes his thorns grow; then they all fly out. | Leave him alone, then guard |

Their spirits play out the same idea as the move:

| Blade | Its spirit |
| --- | --- |
| THE PATTERN | Order. A king in black-violet and gold armour, with wings of honeycomb tiles in every colour. |
| THE TAR | The road itself. Everyone drives over it and nothing hurts it. A driver in a helmet and an asphalt suit, with four roads rising off the back. |
| THE UNKNOWN | Nothingness. A hooded void with a black hole for a face, standing in several places at once. |
| L-DRAGO DESTROY | No end. A dragon of fire bursts out of a burning ring of three serpents that chase each other. |
| BIG BANG PEGASIS F:D | The first second of everything. A midnight horse full of stars, with a young galaxy turning behind it. |
| PHANTOM ORION | The night sky, hunting. Star-tipped antlers hold the moon, and five stars circle him. |
| HELL KERBECS | The gate nobody leaves. Three black hounds with manes of violet fire, chained to their gate. |
| DIABLO NEMESIS | Where weight ends. His armour hangs in pieces round a falling star, before a broken moon. |
| OBSIDIAN FANG | Do not touch. A wolf of black volcanic glass, with thorns where others have fur. |

## Look and home screen icon

Every page shares one look: deep navy with cyan and gold, leaning buttons, tiles, slabs and counters from one kit (`css/game-ui.css`), one icon set (`assets/ui/icons.svg`), a dock at the bottom, and self-hosted type: the game's own cuts of Anybody for headings, buttons and labels, Rubik for sentences (Noto Serif for the story's narrator and journal). `scripts/build-fonts.py` cuts the display fonts. Logos, icons, islands, cards and platforms are 3D models rendered in code by the scripts in `scripts/`. Font licenses are in `assets/fonts/`. On an iPad or phone, use **Share → Add to Home Screen** (Safari) or **Install app** (Chrome) to open the arcade full screen from its own icon. It still needs an internet connection.

## Trainer accounts on Vercel

The arcade home page is the starting point for every game: choose **Create trainer**,
**Sign in**, or **Play as a guest for now**. Signup asks only for a trainer name
(used to sign in) and password (8–128 characters). No email is needed. Existing
accounts keep their usernames and display names. Each trainer keeps separate
Beybattle stars, wins, trophies and Wind Road progress, plus Skybound stages,
medals, best height, gems, Bey and settings, and Foam Rush stars, hero and best wave. The active trainer appears in each game header;
the signed-in arcade shows progress in every game. Guest play remains available,
including on GitHub Pages.

After signup choose **Download my code** and ask a grown-up to keep the recovery
code safe: it can reset the password without email. Recovery codes are stored only as
hashes, work once, and are replaced after a reset. Password resets invalidate old
sessions. A signed-in trainer can generate a replacement code using their current
password. Switching trainers signs out and reloads the game; it also switches
other open game tabs. Pending saves stay in that trainer's local storage.

Account saves sync automatically and restore on another signed-in device. Offline
play queues saves locally; keep the device's browser data until syncing finishes.
The trainer window shows whether saves reached the cloud, and a notice under the
logo appears when something needs an answer; tap it to open that window. Concurrent
device edits require choosing **this device** or **cloud save** in Trainer before
sync resumes. League, story, Skybound and Foam Rush saves resolve separately; keeping one version
replaces the other. A session that expires must sign in again to upload pending
progress. Storage-blocked browsers can still play, but should keep the tab open
until cloud saving succeeds.

On a returning visit, the arcade home shows the last saved trainer and progress
from this device while it checks the session and fetches the latest cloud saves.
The home updates if the trainer or progress changed. Games wait for that check
before loading or writing trainer saves.
Vercel lets browsers reuse the home page's versioned scripts and styles for a day;
account API responses remain uncached. Bump a changed asset's `?v=` value when
publishing it.

Guest progress is never assigned automatically. After signing in, choose
**Import guest progress**, review the summary, select individual saves and confirm. This
affects only the current trainer. The guest save remains available. Browser saves
belong to their original host: to import an existing GitHub Pages save into the
Vercel version, open Trainer on GitHub Pages and choose **Download guest progress**. On
Vercel, sign in, open Trainer and choose **Import a progress file**, review the
summary, choose the saves to bring, and confirm. Existing account progress is
not selected for replacement by default. The signed-in arcade offers to bring
guest progress from this device. Older progress files with only League and story
saves remain compatible. Signing in alone cannot read another site's localStorage.

### Production setup

1. Import `jekkiechan/pattern-game` into Vercel. `vercel.json` builds playable
   assets into `public/` and explicitly rewrites `/api/:path*` to the account Node
   Function (`api/trainer.js`). No framework
   conversion is needed. The repository root remains playable on GitHub Pages.
2. Connect a Neon Postgres database through Vercel Marketplace (or an existing
   Postgres database) and supply `DATABASE_URL`. Use the provider's TLS-enabled
   pooled connection string. Never put it in browser code.
3. Set `BETTER_AUTH_SECRET` to a random secret of at least 32 characters and
   `BETTER_AUTH_URL` to the exact site's origin, e.g. `https://your-game.vercel.app`.
   Auth uses Better Auth's username plugin, password hashing, session cookies and
   database-backed rate limits. The library requires an internal email identifier;
   the server generates a random `@trainer.invalid` value and never sends email.
4. Run the included migration with server-side variables securely supplied. For
   local development, link the project and pull Development variables into
   `.env.local`, then run `npm run db:migrate`. Vercel does not return Production
   Secret values from `env pull`; run a reviewed one-time migration in a trusted
   server environment for production instead of printing or copying credentials.
   The migration creates the
   Better Auth schema plus progress, hashed recovery-code and rate-limit tables.
   Run migrations again when changing auth plugins/schema. Do not run migrations
   during the public build.
5. Deploy and verify sign-up → code saved → battle → sign-out → another account →
   sign-in on a separate device. Preview deployments need their own database and
   exact `BETTER_AUTH_URL`; do not point previews at production account data.

Without the server variables/schema, guest play still works and account actions
explain that the service is unavailable. Only `build:site` enables the account
client on every published page; the committed Pages HTML does not probe an API that
Pages cannot serve. The client loads the current trainer and all three save slots
with one `/api/trainer/bootstrap` request before starting a game. API responses
are never cached. Progress endpoints use the
authenticated session, expected trainer ID, parameterized SQL and optimistic
revisions; another user's ID in the payload cannot select their save.

### Account validation

`npm run test:accounts` uses a real Postgres engine in WASM (PGlite), the production
`pg` driver and Better Auth to check account isolation, revision conflicts,
cross-origin rejection, single-use recovery, session revocation and rate limits.
`node tests/account-server.mjs` starts an isolated in-memory account test server
on port 8000; then run `python tests/accounts_check.py` for real browser flows,
cross-device restoration, offline conflicts, selective guest imports,
two-field signup and mobile arcade/dialog layouts. These test tools
never connect to production. The same server runs `python tests/friend_check.py`: two browsers
meet by code, battle, pause, lose the line, leave and rematch, then two seats share one screen at 13 sizes.
CI requires these suites alongside existing checks.

## Run and build

The game works offline once it has been opened online and finished downloading (about 15 MB). `npm run build` writes `sw.js`, which lists those files; rebuild and commit it after changing any page or asset. An update installs itself: it downloads only the files that changed in the background, goes on where it stopped if the connection breaks, and a page that is open reloads once, at a quiet moment on its home screen, never during a battle, a climb or an open dialog.

Serve this directory with `python -m http.server 8000`. The committed bundles run without installing packages or contacting a CDN. To change game or shared account source, run `npm ci` and `npm run build` (Node 20+). Commit the rebuilt `assets/beybattle.js` and `assets/accounts.js` alongside source changes. GitHub Pages publishes the repository root of `main`.

## A match, start to finish

1. **Entrance.** A new rival opens with a skippable scene: a crane shot over the
   crowd, a close-up of each blade with its spirit behind it, a versus card and a
   3-2-1. Later rounds show a quick title. Turn it off under **Settings → Entrance
   scenes**; reduced motion shows still cards.
2. **Launch.** Stop the marker in the blue for +14 energy, then the ripcords pull
   and the blades drop into the bowl.
3. **Battle.** Blades steer themselves around a real bowl slope. Dash, Guard and
   Special as before. A round lasts about 35 seconds (`WEAR` in `engine.js` sets it). Numbers show how much spin each hit took.
4. **High ground.** Dash from further up the bowl than your rival and the hit does
   80% more damage. Arrows on the floor and **Downhill!** on the button say when; it
   still counts for 0.4 seconds after you slip down. A guard blocks it as usual.
5. **Spin clash.** A clash is charged 6 seconds into a round, and again 11 seconds after
   each one. **Next hit: clash!** says so, and then the next dash to land, yours or the
   rival's, locks the blades together, unless a guard blocks it or a special is playing. A
   round has about two. A white ring closes on a gold one: tap the big button (or any
   battle key) once, as they meet, 1.5 seconds in. The button says *Wait…* until then.
   The lit band round the gold ring is every tap that counts (within 0.22 seconds), the
   gold line itself a perfect one (0.08). Both taps are shown as rings once yours is
   made, so the closer one can be seen to win. Only the first tap counts, so hammering
   loses. The loser drops 5 spin, or 8 to a perfect tap, and the winner gains 15 energy;
   two perfect taps are even.
6. **Finish.** *Spin* – a blade runs out of spin. *Burst* – a rush, counter or
   special lands the last hit and the blade flies apart. *Over* – a blade below 20
   spin is thrown through one of the three red gates before the final spin at 44
   seconds; guarding prevents it. *Time* – most spin after 62 seconds. Every finish
   is worth one round.

## Playing a friend

**2 players** on the home screen. First to two rounds, then play again as often as you like. Nobody needs an account; each player picks from the blades they have won.

- **Two devices, online.** One player taps **Start a battle** and reads out the four letters or sends the link. The other taps **2 players**, types them and taps **Join** (`beybattle.html#join-ABCD` does it in one tap). The host picks the arena. Pausing holds both players; if the line breaks, both wait while it is laid again, and the round goes on. Works from anywhere, next to each other or in two countries.
- **One device, no internet.** Tap **Play here**. Held upright, lay it flat between you: each player has their own buttons at their own end. Held sideways, the seats are side by side. On a keyboard, Blue has WASD, Q, E and Space; Orange has the arrows, comma (Dash), full stop (Guard) and slash (launch, Special).

The two devices talk directly to each other (WebRTC); the server only introduces them. Only button presses travel, and both devices play the same battle from them, so neither has an advantage. As in any direct call, each device learns the other's internet address, so share the code only with people you know. Your own blade answers a press after about 0.04 seconds on the same Wi-Fi or between two homes and 0.09 on a busy mobile network (simulated networks, `tests/friend.mjs`). A late packet does not stop the battle: the game carries on with a guess for up to a third of a second and quietly corrects it.

Both devices need the same version of the game. Opening **2 players** fetches a newer one if there is one, and if two versions still meet, the older device updates itself and comes back to the same battle.

Some mobile, school and hotel networks refuse direct lines. Setting `TURN_KEY_ID` and `TURN_KEY_API_TOKEN` (a [Cloudflare TURN](https://developers.cloudflare.com/realtime/turn/) key) in Vercel adds a relay for them; without it those players see a message instead of a battle. The function runs in Singapore (`regions` in `vercel.json`) to be next to the database; keep the two together, because every call asks the database a few questions. Preview deployments cannot play online, because the API only answers the address in `BETTER_AUTH_URL`. The room table creates itself.

## Learning to play

- **Watch.** **How to play** on the home screen (or **?** anywhere) shows ten short clips recorded from the real game: how to win, launch, dash, guard, counter, special, spin clash, knock-out, steering and high ground. Each has one short line of text.
- **Try it.** Every clip has a **Try it!** button. It opens the real arena with the real buttons, points a hand at the one to tap, slows time until you do, and quietly tries again after a miss. Practice cannot be lost, and it returns you to the battle you came from.
- **First battle.** A new player is offered the warm-up once, with a one-tap skip.
- **Picture guide.** `how-to-play.html` has the same clips, and Foam Rush’s and Skybound’s own, with the full rules folded away underneath.

One or two clips play at a time to keep phones cool. With reduced motion or performance mode, or when a video cannot load, each lesson becomes three numbered pictures. Links open lessons directly: `beybattle.html#learn-guard` shows a clip, `beybattle.html#try-guard` starts its practice and `beybattle.html#blade-31` shows a blade.

`scripts/capture-lessons.py` records every clip and picture from the shipped game, one frame at a time. Rerun it when the arena, blades or buttons change (see the notes at its top).

## Controls and mobile

- Launch: press Launch in the blue zone / Space for 14 starting energy, or skip timing for a standard launch.
- Dash: button / Q. Guard: button / E. A guard timed within 0.35 seconds of an incoming rush or special blocks 90% and opens a 1.8-second counter-dash window; a landed counter adds 3 damage. The one special a guard cannot stop is The Unknown's Black Hole: a closing ring shows the time left, and a dash just before it shuts gets you out. When a top-tier move has a rival caught, a dash without an aim heads for the way out and the button says **Escape!**; steer or flick to aim it yourself. Special: one tap / Space when energy is full. A move says what it does as it happens: its ready word on the button, a line on the name card, spin healed or saved over the blade with a green stretch on the spin bar, and a scoreboard word while a rush or shield is still to pay off. Top-tier moves count there too: gold tiles, gates, sips, stars, bites or thorns.
- Blades move automatically. Optionally hold the stadium or use arrows / WASD to steer. A quick flick across the arena dashes that way.
- Spin clash: tap the clash button, or Q / E / Space, once, as the white ring meets the gold one.
- High ground: hold the arena near the rim to climb, then dash when the button says **Downhill!**.
- Two players on one keyboard: see [Playing a friend](#playing-a-friend).
- Pause: button / P / Escape. Losing focus or switching tabs pauses the battle.
- On iPads, and on phones held sideways, Guard sits under the left thumb and Dash and Special under the right. In phone portrait they share one row at the bottom. Settings include sound, music, entrance scenes, reduced motion and performance mode. Settings and trophies save on this device; previous trophies migrate.
- Skybound: arrows / A and D, the two arrow buttons (slide between them without lifting), or hold either side of the sky. Space / Burst adds an air jump at full charge: a Perfect adds 35, a star 45, a bop 30, a wind ring 15. Hold Down / S / Drop to pass through platforms. Pause with P / Escape or the button. Sound and motion switches are in Settings and on the pause card.
- Wind Road islands: thumb stick or tap to walk and the launch button, or arrows / WASD and Space.

## Architecture and rendering

`src/beybattle/engine.js` is a deterministic simulation independent of the UI and renderer; `signature-rules.js` adds the nine top-tier special moves and the answer to each; `roster.js` holds blade roles, motifs, normalized special strengths and arena rules. The simulation is flat (x/z). `surface.js` lifts it onto the bowl, so the picture is fully 3D while the rules stay testable in Node. `app.js` owns screens, input and persistence and sends each engine event to the picture, sound and words. The module table in [src/beybattle/AGENTS.md](src/beybattle/AGENTS.md) lists every file.

Everything is generated in code: no downloaded models, textures or sound samples, and no CDN. `models.js` (with `blade-*.js`) sculpts 34 blades of crest, layer, forged disc and tip plus the launcher; `stadium*.js` builds six arenas with crowds, lights and screens; `beast*.js` builds the skinned spirits; `vfx*.js` pools every spark, ring, shell and streak; `audio*.js` synthesizes the sound effects, crowd and an adaptive soundtrack. `camera.js` directs the shots, hit-stop and slow motion. `post.js` renders to a multisampled HDR buffer with bloom, filmic tone mapping and light lens effects. The Three.js bundle is self-hosted; its MIT notice is in `THIRD_PARTY_NOTICES.txt`.

Simulation runs at 120 Hz with interpolated rendering. Three quality tiers scale geometry, shadows, bloom, crowds and particles. Phones start in the middle tier. When one frame in ten comes late the display lowers resolution first, then scenery, then the tier, and says so after the round. It remembers what suited the device and tries one step sharper after a smooth fight. A battery saver that limits the screen to 30 frames a second does not count as slow. Dense screens are capped at 3.2 million pixels a frame, and everything a fight can show is made ready before it starts. Performance mode uses the lowest tier. Add `?quality=0`, `1` or `2` to the address to fix a tier while testing. The live blade cache is limited to eight, spirits to four, and the collection uses pre-rendered images of the actual models (`assets/blades/`). Reduced motion removes shots, shake, slow motion and moving effects and keeps static feedback. `fallback.js` keeps a playable Canvas 2D view with the same rules.

Special moves summon the blade's spirit in a short slowed-down cut-in; name banners identify the player's and rival's moves (`special-effects.js`, which also draws the Canvas fallback's effects). The nine top-tier signature moves are staged by `signatures.js` and built by `vfx-sig-*.js`, which draw the state of the rule itself; only the two blades on stage ever load theirs. Impacts follow actual damage events, including blocked hits and reflected counters; visuals do not change combat timing or balance. Pause freezes effects and new rounds clear them.

`python tests/special_effects_check.py` checks every move type and all nine signature moves in WebGL and Canvas, pause, expiry, simultaneous specials, mobile layouts, reduced motion, performance mode and finishing hits. It runs as a separate browser job in CI, required by the merge gate.

Skybound uses classic scripts under `js/climber/`. `engine.js` is a page-free 60 Hz simulation that reports events; `render.js` draws them over the whole screen between steps, and `sound.js` synthesizes every sound and the quiet tune. The platforms, Beys, gems and Hushlings are pictures rendered from 3D models by `scripts/sky-art.py`, with plain shapes standing in until they load. Stage routes are authored, the Storm Run is made as you climb, moving-platform travel is bounded, and crumbled platforms return after three seconds. Wind is telegraphed before it pushes. Medals are stored as earned bits, so replays cannot remove them. If browser storage is blocked, play continues for the current visit. The climb behind the menus is the real game playing itself.

The Wind Road's islands are written as text maps in `field-maps.js`. `field-sim.js` walks, launches and solves them without a page or 3D, and `field-view.js` draws them. Each island is one merged mesh with moving parts on top, about 50–115 draw calls in all. The cast lives in `cast/`: one file per person holds the clothes, hair and moods, and both the drawn portrait and the 3D figure are built from it.

## Validation

`npm test` runs engine, frame-governor and story-state regressions, plays pretend children against all five rival levels, plays two-player battles between simulated devices over five kinds of network and compares every step, plays all six Wind Road islands and all 40 Skybound stage routes, makes 48 storm runs, and finishes with a mirrored round robin. `node tests/balance.mjs --seeds=32 --seed=98765 --gate` reproduces the standard-arena holdout. Other stadiums use `--arena=rail|glacier|volcano|cyber --seeds=32 --seed=145 --gate`, and `--arena=void --seeds=128 --seed=145 --gate`. Detailed results: `tests/balance-report.json`.

The current rules pass at the actual 120 Hz game step in all six arenas plus an independent standard-arena holdout, using 32 seeds per blade pair, and 128 in the void (179,520 mirrored matches). THE PATTERN ranks first in all seven runs with 56.3–59.2%; every other blade falls between 43.7% and 56.2%. THE TAR wins 51.9–55.9%, above THE UNKNOWN (49.9–54.7%) in every run. A 32-seed run is good to about 1.5 points: in the void it put THE TAR 0.1 ahead of THE PATTERN, so that arena was played with four times as many, which separates them (57.1% to 54.7%). The gate also fails if any other blade ranks first, or if those two change places. `tests/engine.mjs` covers spin clashes, gates and the four finish kinds; `tests/tactics.mjs` verifies that timed defensive play outperforms mashing in a fixed 400-seed God-tier matchup, and `tests/engine.mjs` also checks that following the lit button .4 seconds late beats doing nothing against each top-tier move. These are automated comparisons, not a substitute for playtesting with children.

With Python Playwright and Chromium installed, run `python tests/browser_check.py`, `python tests/lessons_check.py`, `python tests/touch_check.py`, `python tests/layout_check.py`, `python tests/journey_check.py`, `python tests/field_check.py` and `python tests/climber_check.py` against the local server (`GAME_URL` and `QA_OUTPUT` are optional). Beybattle checks locked and won blades, tier order and search, THE PATTERN's place in front, keyboard/touch input, lesson clips, every coached practice move, thirteen iPad and phone sizes, pause, first-to-two progression, rematches, championship, guided practice, saved league unlocks, model-cache bounds, portrait/landscape layout and Canvas fallback, plus the entrance scene, spin clash, flick dash and an over finish. Skybound draws all 40 stage/Bey routes and one long Storm Run with unchanged physics, and checks 30/60/120 Hz display timing, star-preserving rescues, gems, saved medals/tiers, saves from the first version, two real thumbs, twelve screen sizes for play and menus, reduced motion and blocked storage. `python tests/table_check.py` and `python tests/table_hitch_check.py` play two players on one screen in 3D: graphics memory stays level from round to round, the picture always comes back, and nothing is built during a fight. These run in Chromium. Safari, physical-device performance and child playtesting have not been measured.

`src/beybattle/journey.js` owns the authored chapters and validated save transitions; `journey-ui.js` renders the partner choice, sky map, talking scenes, finale and journal. `app.js` connects story encounters to the existing battle engine. `python tests/journey_check.py` checks the six-chapter ending, losses/retries, choices, reloads, locked routes, journal, confirmed reset, four responsive layouts, local fonts, and blocked storage with Canvas fallback. `python tests/field_check.py` explores with two real touches, tap to walk and keys, and checks saved steps, focus loss, reduced motion and performance mode. Battle outcomes are forced through the existing inspection surface to test progression; engine/tactics tests cover battle mechanics.

## CI and automatic merging

GitHub Actions runs on PRs to `main`, pushes to `main`, and manual dispatch. CI verifies a clean rebuild of the committed bundle, engine/story/auto-merge regressions, the 32-seed balance gate, and twelve Chromium browser suites (game flow, lessons, touch play, every screen size, special effects, Skybound, Foam Rush, Trainer Journey, the Wind Road islands, updates, and two for the shared screen in 3D). Browser screenshots and reports are retained as workflow artifacts for 14 days. The **CI passed** job succeeds only when every build and browser job succeeds.

After successful PR CI, a separate **Auto-merge after CI** workflow squash-merges open, non-draft PRs from branches in this repository, authored by owners, members or collaborators. It rechecks every job, the current PR head SHA, branch, and GitHub mergeability. Forks, stale runs, failed/skipped jobs and blocked reviews do not merge. The privileged workflow executes its script from `main`, never from the PR branch, and does not download PR artifacts. GitHub’s existing branch rules still apply. This workflow performs the CI-gated merge directly; it does not depend on GitHub’s repository-level auto-merge setting.

Token-based merges do not automatically start the usual branch-based Pages build, so the workflow explicitly requests that build after merging. The initial PR that installs these workflows must be merged after its checks pass; subsequent PRs use the automation. Keep a PR in draft to prevent automatic merging.

To run browser checks locally, install `python -m pip install -r tests/requirements.txt` and `python -m playwright install chromium`. Tests use `CHROMIUM_PATH` if set, otherwise system Chromium when available, otherwise Playwright’s downloaded Chromium.
