---
title: Token and page hardening
type: wayfinder:grilling
mode: HITL
status: closed
claimed-by: bwmccauley
blocked-by: none
---

## Question

How far do we harden the page and the owner token for v1.0.0? Origins are now known: the site, GitHub Pages for the data repo, `api.weather.gov`, `api.github.com` (owner only), the Open-Meteo air quality API, and Google Fonts. A strict content-security policy needs fonts self-hosted and the script and style moved out of `index.html`. The token sits in localStorage.

Decide: do we ship a content-security policy for v1.0.0 (and the self-hosting and file split it needs)? Do we keep the token in localStorage or ask for it per session? What is the minimum acceptable security bar? Leaning: yes to a policy and self-hosted fonts; keep localStorage with the 90-day, single-repo token, since the blast radius is one data file.

## Resolution

Decided (2026-12-18, with the owner, all recommended):

- **Content-security policy:** ships in v1.0.0, as a `<meta http-equiv>` tag, because GitHub Pages cannot set HTTP headers. Known limit, to be written down: a meta policy cannot stop other sites from framing the page. The owner token is the only sensitive thing on the site, which is why the policy is worth it.
- **File split:** `index.html` becomes `index.html`, `app.js` and `style.css`, with the version number in the file addresses so browsers fetch fresh copies. The console look must stay unchanged: verify before and after by comparing the DOM and the rendered pixels, as for 0.8.1.
- **Fonts:** self-host Barlow (SIL Open Font Licence allows it). No request to Google on any page view.
- **Token storage:** session-only by default, with an optional "Keep me signed in on this device" box. The owner uses the chat route most days.
- **Allowed connections** (the policy's checklist): the site itself (`ferndaleforecast.com`), `bwmccauley.github.io` (data repo on Pages), `api.weather.gov`, `air-quality-api.open-meteo.com`, and `api.github.com` (owner only). Adding any new outside connection is a recorded decision: a line in `CHANGELOG.md` saying why.
- **`SECURITY.md`:** short; how to report a problem privately through GitHub's private vulnerability reporting; what the site collects (nothing beyond what GitHub and the weather services see).
