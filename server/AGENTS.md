# Trainer account service

Read the root guide before editing. `api/trainer.js` is the single Vercel Node
Function; `vercel.json` explicitly rewrites all nested API paths to it using
`__trainer_route`. Preserve the original route/query via `requestURL` and keep
the account API/browser tests exercising that rewritten path. A Next.js-style
`api/[...path].js` does not capture nested paths in this plain static project.

Never log credentials or include server files in `public/`. The database chooses
the user from the session; preserve expected-trainer and save-revision checks.

Keep the function in the same region as the database (`regions` in `vercel.json`: Singapore, near the players). It used
to run in Washington, where every query took 0.22 s, two to four per call. That time is what points to a database in
Singapore; check the region in the database's own settings before you change either one.

A new game adds its slot to `SLOTS` in `src/shared/save-data.js` and to both lists in `schema.sql`. The live database keeps its
own list: `knowAllGames` in `app.js` reads it before an instance's first new save and makes it longer if a game is missing. It
never removes one, and a failed check must not stop the other games from saving. `npm run db:migrate` does the same by hand.
