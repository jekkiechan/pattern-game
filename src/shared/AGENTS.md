# Pattern Arcade accounts

Read the root and server guides before changing account behavior. This shared
layer is loaded on the arcade, every game and the field guide. `entry.js` exposes
`patternAccountsReady` and the resolved `patternAccounts` storage instance.
Games must await it before reading progress; Skybound's boot loader then loads
its classic scripts in order so the existing global simulation stays intact.
The arcade home may display a read-only local preview while the session check
runs. Only `patternAccountsReady` may establish the active trainer for games and
save writes; replace the preview with the server result, including sign-out.

Keep signup to trainer name + password, optional guest play, downloadable recovery
codes, and a visible active trainer in each game. Account switching reloads the
page. Preserve existing usernames, cookies, guest keys and per-account local keys.
Guest imports select individual saves and never automatically replace a trainer.
New trainers start with the first of `STARTERS`. Beybattle, not this layer, swaps a saved blade
that is not won yet.

`server/rooms.js` introduces two devices for a Beybattle duel: a four-letter code, no account, one offer and one
answer, gone after a while. With `wait=1` a call is held for up to 8 s until the other side's note arrives, so nobody polls.
The battle never passes through the server. `server/ice.js` hands out STUN, plus a
relay when `TURN_KEY_ID` and `TURN_KEY_API_TOKEN` are set; the token never reaches the browser.

`update.js` (called by `entry.js` on all five pages) installs new versions. `sw.js` takes over as soon as it has saved
the whole release, and the open page reloads once when it is at rest: no open dialog, no recent tap, and
`window.patternAtRest()` true where a page defines it (Beybattle, Foam Rush and Skybound: only on their home screens). Without
one, the page must be hidden or near its top. A page that keeps unsaved work anywhere else must define it.
An update must survive a phone that sleeps or loses its signal: `sw.js` copies unchanged files from the copy it has (by their
print in `FILES`), retries each download and keeps what it saved, and the page asks again after a failed try. It once had to
fetch every file in one go, and a single failure left players on the old version.
`patternOutdated()` and `patternRenew()` are for two players who need the same version now: ask, then reload past the saved copy.

`save-data.js` validates League, story, Skybound and Foam Rush slots on client and server, and
drops any field it does not know. Skybound saves without `best` are from before Storm Run.
Changing the allowed slots also needs the SQL constraint migration, applied
before production deployment. Preserve session/expected-user/revision checks.
Never put credentials in browser assets. Build and commit both generated bundles;
run account API/browser checks plus all affected game suites and review phone UI.
