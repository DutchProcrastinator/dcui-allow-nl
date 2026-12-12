# DCUI: treat NL as allowed on web

A Tampermonkey userscript that patches DC Universe Infinite's claims response so that Dutch (NL) browsers are treated as allowed on the web.

## What it does

On `https://www.dcuniverseinfinite.com/*` the script intercepts responses from `/api/claims/` (both `XMLHttpRequest` and `fetch`) and rewrites the premium claims data before the site reads it:

- Sets `coming_soon_apps_enabled` to `'0'`.
- Removes `NL` from `coming_soon_countries_dcui`.
- Adds `NL` to `allowlist_countries_dcui`.

It also blocks navigation to `/coming-soon-apps` via `history.pushState`, `history.replaceState`, and the Navigation API, so the site does not redirect away.

The script runs at `document-start` and uses no special grants.

## Installation

1. Install a userscript manager such as [Tampermonkey](https://www.tampermonkey.net/).
2. Open `dcuniverseinfinite-allow-dutch-browsers.user.js` from this repository and install it.
3. Visit DC Universe Infinite. The browser console should show `[DCUI] claims patched` when the claims response is processed.

## Disclaimer

This is an unofficial script that changes data the site receives in the browser. It is not affiliated with or endorsed by DC Universe Infinite or its operators. Use it at your own risk and make sure it complies with the service's terms and your local laws.

## License

GPL-3.0-or-later. See [LICENSE](LICENSE).
