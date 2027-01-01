# Pattern Arcade — agent instructions

## Scope and reading order

This is the canonical entry point for shared project memory and instructions.
Read this file first, then the relevant scoped guide before changing that area.
Scoped guides add local detail; they do not replace these shared principles.

| Work area | Read before editing |
| --- | --- |
| Beybattle mechanics, UI, rendering or Trainer Journey | [src/beybattle/AGENTS.md](src/beybattle/AGENTS.md) |
| Foam Rush heroes, toys, missions, page or art | [src/foamrush/AGENTS.md](src/foamrush/AGENTS.md) |
| Skybound stages, physics or controls | [js/climber/AGENTS.md](js/climber/AGENTS.md) |
| Tests, balance, browser checks or CI | [tests/AGENTS.md](tests/AGENTS.md) |
| Shared trainer accounts, arcade entry or game saves | [src/shared/AGENTS.md](src/shared/AGENTS.md) |

Read these links explicitly when starting at the repository root; do not assume
your tool automatically loads every nested guide. For shared HTML, CSS or assets,
also read the guide for each game affected. [README.md](README.md) documents the
current player experience, controls and detailed validation results.

## Quick start

- Serve the repository: `python -m http.server 8000`.
- Install build tools: `npm ci` (Node 20+; CI uses Node 22).
- Build Beybattle: `npm run build`.
- Run the core checks: `npm test`.
- Browser setup and change-specific checks: [tests/AGENTS.md](tests/AGENTS.md).
- No build or install is needed to play the committed site; keep direct links and
  relative asset paths working.
- Entry points: `index.html` (arcade), `beybattle.html`, `foam-rush.html`,
  `beyblade-climber.html` (Skybound), `how-to-play.html` (field guide).

## Where the game is live

- The live game is on **Vercel**: https://pattern-games.vercel.app (Beybattle is
  `/beybattle.html`). Give players and the owner this address, never a `github.io` one.
- A merge to `main` deploys to Vercel production by itself. Before calling a change live,
  check that the merge commit's `Vercel` status passed and that the page above serves the
  new asset versions. A finished GitHub Pages build does not prove it.
- GitHub Pages still publishes a second copy of `main`, without trainer accounts. Keep it
  working: guests may have saves there that only that address can export.

## Product principles

- Build for ages 8–12, playing mostly on an iPad or a phone (iPhone, Pixel). Design
  for touch first; keyboard and mouse come second. Use clear choices, short prompts,
  visible selection states and a quick path into play.
- Show, don't tell: teach with clips of the real game and guided practice, in a few
  words per lesson. Keep detailed rules as optional reference.
- Make skill understandable: show what an action does, when it is ready, what
  hit or blocked, and why a round ended. Keep tutorials, descriptions, keyboard
  hints and touch controls aligned with the mechanics.
- One look everywhere: deep navy, cyan and gold, one ten-degree lean. Colours, fonts and tier
  colours are tokens in `css/premium.css`; buttons, tiles, dialogs, counters, the pause and result
  slab and the bottom dock are `css/game-ui.css`, used by every page. Give blades, rivals, worlds and
  specials distinct identities within that direction.
- Type: Pattern Display for headings and buttons, Pattern Wide for the one word a screen may shout
  (never two), Pattern Label for small labels, Rubik for sentences. Noto Serif is only for the Wind
  Road's narrator and journal. Letters get a dark edge only on top of artwork.
- Gold (green in Skybound) goes on, navy is a choice, red leaves. One gold button per screen.
- Controls and marks use `assets/ui/icons.svg` (`icon()` in `src/shared/icons.js`), never emoji or
  arrow, star and tick characters: fonts draw those differently on every device.
- THE PATTERN (blade 31) is the game's namesake and its strongest blade. Keep him first
  on every screen that shows blades, and first in every balance run. He is also the last league
  prize: shown locked, never lent or given to new players.
- The arcade's mark is a fight: THE PATTERN smashing into Impact Drake, on the logo, the home-screen
  icons and the browser tab. `crest.svg` is THE PATTERN's own badge, not the arcade's.
- Menus feel like a game, not a web page: each home is one full screen with a live scene,
  one big Play button and the dock. Show numbers and pictures before sentences.
- Complete the player flow: entry, selection, learning, play, results, retry/replay
  and saved progress. Story work needs meaningful callbacks and a complete ending.
- Reward timing, positioning and tactical choices. Rarity and names must not
  secretly multiply stats. THE PATTERN's edge is the one exception: it is stated in the
  game, shown on his stat bars and held inside the 40–60% balance gate. Difficulty
  changes AI decisions/reaction time, not hidden health or damage. Visual polish must
  not silently change combat rules.

## Experience and technical boundaries

- Support phones and iPads held either way, then desktop. Keep touch controls in
  thumb reach (48 px or more), clear of safe areas, with the arena, dialogue and
  warnings unobscured. Never rely on hover, and hide keyboard hints on touch.
- Anything that slides in from the side must be clipped (`main` does it): a phone zooms the
  whole page out to fit it. Check headers signed in with a long trainer name at 320 px.
- An iPad calls itself a Mac: detect touch with `pointer:coarse`, not the user agent.
  Safari needs `-webkit-` prefixes, `playsinline muted` H.264 video and no
  `ctx.filter` or WebP encoding. Two-thumb controls act on `pointerdown`, because a
  second finger sends no `click`. Time a tap or flick by `event.timeStamp`, never by when its
  handler runs: one slow frame in between would lose a real one.
- Effects must communicate actual events, including blocked and finishing hits.
  Keep simultaneous effects readable and clear temporary effects between rounds.
- Respect pause, focus loss, reduced motion and performance settings. Freeze
  gameplay effects with simulation; provide static feedback for reduced motion.
- Preserve fixed-step simulation and interpolated rendering. Bound caches, pools
  and pixel density; reuse and cull artwork/geometry to keep frame work bounded.
- Keep Canvas fallback playable. Self-host runtime assets, fonts and dependencies;
  retain licenses and attribution. Do not introduce runtime CDN dependencies.
- Two players: online with a four-letter code, or two seats on one screen. No strangers, no chat. Both seats get
  the same rules, information and room; neither is "player one" on screen.
- Good blades are won, not given: four plain starters, the rest from the League Run
  (`prize` in `progression.js`). Every locked blade says how to win it, on a button that goes there.
- Preserve earned unlocks, best results and achievements on losses/replays.
  Migrate existing saves when necessary. Blocked storage must leave play working
  for the visit with a clear persistence notice.
- In-game destructive resets require explicit confirmation and affect only the
  intended save. Keep mode saves and settings isolated as designed.
- Updates arrive by themselves (`src/shared/update.js`): a page reloads once when it is idle. A page with play in it sets
  `window.patternAtRest`; keep it false whenever a reload could cost a player anything.
- `sw.js` (offline play) is generated by `npm run build` from every page and asset. Rebuild and
  commit it after any change to those files, or CI fails.
- Edit Beybattle or Foam Rush source, then rebuild and commit `assets/beybattle.js` and `assets/foamrush.js`
  (they share models). Shared account source also rebuilds `assets/accounts.js`; commit every bundle that changed.
  Never hand-edit a generated bundle. Update affected asset cache versions
  so returning players receive fixes. Shared typography is `css/premium.css`;
  self-hosted font licenses are in `assets/fonts/`.

## Working and delivery agreements

- Inspect the affected code and guides first; keep changes focused and follow
  existing module boundaries. Fix root causes and verify the actual player path.
- Use the change-specific checks in [tests/AGENTS.md](tests/AGENTS.md). Gameplay
  and rendering need browser verification as well as simulation checks.
- Update player-facing explanations and documentation when behavior changes. Lesson
  clips, arcade cards, islands, icons and spirit stills are rendered from the game's own
  code; rerun their scripts (`scripts/`) when what they show changes.
  Treat code on `main` as shipped; an open PR is not evidence of a released feature.
- Use the existing CI-gated PR workflow for code changes. Preserve merge-policy,
  current-head checks, branch rules and the explicit Pages rebuild (for the second copy) after merging.
  Failed/skipped jobs and stale-head protection must not be bypassed. A draft PR
  prevents automatic merging.
- Report the concrete result, checks run and remaining limitations. Desktop
  emulation and automated balance do not establish phone performance or child usability.

## Maintaining project memory

- Store durable decisions, repeated corrections and non-obvious pitfalls in the
  nearest applicable `AGENTS.md`; keep shared rules here. Update an existing rule
  instead of appending a second version. Keep each guide short and scannable.
- Keep transient plans and run logs in issues/PRs. Keep detailed player/reference
  documentation in `README.md`; link to it instead of copying whole sections.
- Remove obsolete instructions as behavior changes. Preserve the reason for a
  surprising constraint, preferably beside the rule it explains.
- Use plain Markdown links and directory-scoped guides for portability. Do not
  recreate a parallel `CLAUDE.md` or tool-specific copy of this memory.
- Structure references: [Codex project instructions](https://developers.openai.com/codex/guides/agents-md/)
  and [Claude Code memory](https://code.claude.com/docs/en/memory).
  Claude Code direct discovery requires v2.1.277+ and enabled AGENTS.md support;
  check loaded instructions when configuring a client.
