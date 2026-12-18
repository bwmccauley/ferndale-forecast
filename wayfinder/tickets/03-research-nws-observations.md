---
title: Research nws observations
type: wayfinder:research
mode: AFK
status: closed
claimed-by:
blocked-by: none
---

## Question

What does the National Weather Service observations API offer for wind, gusts, precipitation, pressure and temperature near Ferndale, MI? Find the nearest stations (candidates: KDET, KDTW, KYIP, KPTK, KVLL), what fields each reports, how fresh and how often, known gaps and quality flags, rate limits, required headers, licence and attribution, and whether browser CORS works.

Answer needed by the decision ticket on the wind, gust and rain source. Use primary sources (weather.gov API documentation). Cite exactly.

## Resolution

Findings are in `wayfinder/research/nws-observations.md` on branch `research/nws-observations` (throwaway; not merged).

- Observations come from `/stations/{id}/observations` and `/latest`; only 7 days kept. `/points` lists nearby stations sorted by distance. KDET is the only candidate confirmed.
- Wind with gust, temperature and pressure are available; gusts can be null; observations can lag up to 20 minutes and stay null until quality processing finishes.
- Precipitation values are rounded down to the nearest centimetre, so amounts under about 0.4 in may show as 0: a weak rain source.
- A User-Agent header is required; the rate limit is unpublished; no key now but the docs say one will be required later. Open data, no attribution requirement found.
- Browser CORS is not in the official docs; a 2020 report says a plain fetch works but a custom User-Agent fails preflight. Untested.
- Not confirmed: KDTW, KYIP, KPTK, KVLL; exact JSON property names and quality-control values; station reporting cadence.

