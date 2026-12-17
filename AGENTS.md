# dcui-allow-nl

Patches DC Universe Infinite `/api/claims/` responses (XHR and fetch) so Dutch browsers count as allowed, and blocks navigation to `/coming-soon-apps`. Single-file Tampermonkey userscript (`dcui-allow-nl.user.js`), no build step, no dependencies.

## Cold start
- Read `HANDOFF.md`, `TASKS.md` and `DECISIONS.md` before exploring or editing.

## Commands
- Syntax check: `node --check dcui-allow-nl.user.js`
- There is no test suite.

## Rules
- Bump `@version` on every script change. Pushing to `main` publishes it: `@updateURL`/`@downloadURL` point there.
- Keep `@name` unchanged: Tampermonkey treats a new name as a new script.
- Must stay `@run-at document-start` with `@grant none`, so the patches are in place before the site's own code runs.
- `@icon` uses Google's favicon service for dcuniverseinfinite.com.
- License: GPL-3.0-or-later.
