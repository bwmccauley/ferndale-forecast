---
title: Public data delivery
type: wayfinder:grilling
mode: HITL
status: closed
claimed-by: bwmccauley
blocked-by: 04-research-data-delivery-limits
---

## Question

How does a visitor's browser get the readings? Now: raw.githubusercontent.com, roughly 5 minutes of cache, no uptime promise.

Options: keep raw; GitHub Pages on the data repo; an Action that copies the latest data into the site repo so it is served with the site.

Leaning: the Action copy, which removes the second origin (helps a strict content-security policy later) and gives one cache behaviour, at the cost of a delay of a minute or two. Depends on the research on limits.

## Resolution

Decided (2026-12-18, with the owner, all recommended):

- **Path:** GitHub Pages on the data repo. Visitors' browsers read `https://bwmccauley.github.io/ferndale-forecast-data/data.json`. No secrets, no copy Action, no extra commits. Rejected: keep raw.githubusercontent.com (no documented cache or CORS, about 5000 requests per hour per IP, no support promise); a push or pull Action into the site repo (needs a cross-repo token as a secret, scheduled workflows are disabled after 60 days without repo activity in public repos, commit noise). The Action pull from the public data repo with no secret stays as the fallback if a single origin is ever required.
- **Freshness target:** a new reading is visible within 10 minutes (Pages publish after a push plus the browser's 5-minute poll).
- **Failure behaviour:** if the data cannot be loaded, show the last good copy stored in that browser, labelled with its age; if there is none, show a plain error. Never fall back to the frozen copy in the site repo.
- **The frozen `data.json` in the site repo** moves to `backups/` as a labelled snapshot when the switch ships, so it is never mistaken for live data.
- **Domain:** originally `github.io` for v1.0.0. Superseded 2026-12-19: the owner bought `ferndaleforecast.com` (Cloudflare, DNS only records, domain verified on GitHub, HTTPS enforced). The data repo stays on its `github.io` Pages address.
- The owner's Station owner box keeps reading and writing through the GitHub API (fresh, not cached).
- Not verified: Pages cache duration, publish latency and CORS headers (the research found no documentation; this must be checked once live with `curl -I`).

## Follow-up task for the owner

Turn on GitHub Pages for `bwmccauley/ferndale-forecast-data` (Settings, Pages, deploy from branch `main`, folder `/ (root)`). Only the owner can do this.
