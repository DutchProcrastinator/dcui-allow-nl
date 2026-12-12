// ==UserScript==
// @name         DCUI: treat NL as allowed on web
// @namespace    https://github.com/DutchProcrastinator/dcuniverseinfinite-allow-dutch-browser
// @version      0.1.0
// @description  Patches DC Universe Infinite claims responses so Dutch (NL) browsers are treated as allowed on the web.
// @license      GPL-3.0-or-later
// @updateURL    https://raw.githubusercontent.com/DutchProcrastinator/dcuniverseinfinite-allow-dutch-browser/main/dcuniverseinfinite-allow-dutch-browsers.users.js
// @downloadURL  https://raw.githubusercontent.com/DutchProcrastinator/dcuniverseinfinite-allow-dutch-browser/main/dcuniverseinfinite-allow-dutch-browsers.users.js
// @match        https://www.dcuniverseinfinite.com/*
// @run-at       document-start
// @grant        none
// ==/UserScript==
(function () {
    const CLAIMS = /\/api\/claims\//;
    const BLOCK = /\/coming-soon-apps/;

    // --- Rewrite the claims response ---
    function patchClaims(obj) {
        try {
            const p = obj && obj.data && obj.data['urn:df:clm:premium'];
            if (!p) return obj;
            p.coming_soon_apps_enabled = '0';
            if (typeof p.coming_soon_countries_dcui === 'string') {
                p.coming_soon_countries_dcui = p.coming_soon_countries_dcui
                    .split(',').map(s => s.trim()).filter(c => c && c !== 'NL').join(', ');
            }
            p.allowlist_countries_dcui = ((p.allowlist_countries_dcui || '') + ', NL')
                .replace(/^,\s*/, '');
            console.log('[DCUI] claims patched');
        } catch (e) { console.warn('[DCUI] patch failed', e); }
        return obj;
    }
    function patchValue(v) {
        if (typeof v === 'string') {
            try { return JSON.stringify(patchClaims(JSON.parse(v))); } catch (e) { return v; }
        }
        if (v && typeof v === 'object') return patchClaims(JSON.parse(JSON.stringify(v)));
        return v;
    }

    // XHR (axios)
    const origOpen = XMLHttpRequest.prototype.open;
    XMLHttpRequest.prototype.open = function (m, u) {
        this._dcuiUrl = String(u);
        return origOpen.apply(this, arguments);
    };
    for (const prop of ['responseText', 'response']) {
        const d = Object.getOwnPropertyDescriptor(XMLHttpRequest.prototype, prop);
        Object.defineProperty(XMLHttpRequest.prototype, prop, {
            get() {
                const v = d.get.call(this);
                if (this.readyState === 4 && this._dcuiUrl && CLAIMS.test(this._dcuiUrl)) {
                    return patchValue(v);
                }
                return v;
            }
        });
    }

    // fetch
    const origFetch = window.fetch;
    window.fetch = async function (input, init) {
        const res = await origFetch.apply(this, arguments);
        const url = typeof input === 'string' ? input : input.url;
        if (CLAIMS.test(url)) {
            const text = await res.clone().text();
            return new Response(patchValue(text), {
                status: res.status, statusText: res.statusText, headers: res.headers
            });
        }
        return res;
    };

    // --- Safety net: still block the redirect ---
    for (const m of ['pushState', 'replaceState']) {
        const orig = history[m];
        history[m] = function (s, t, url) {
            if (url && BLOCK.test(String(url))) { console.log('[DCUI] blocked', url); return; }
            return orig.apply(this, arguments);
        };
    }
    if (window.navigation) {
        navigation.addEventListener('navigate', e => {
            if (e.cancelable && BLOCK.test(e.destination.url)) e.preventDefault();
        });
    }
})();