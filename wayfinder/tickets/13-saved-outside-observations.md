---
title: Saved outside observations
type: wayfinder:grilling
mode: HITL
status: open
claimed-by: bwmccauley
blocked-by: none
---

## Question

Should a daily Action save hourly NWS observations (wind, gust and the like) to a file so records such as peak wind exist again, or does v1.0.0 only show live NWS wind and no history of it?

Considerations: the observations API keeps only 7 days; a saved file needs the schema and storage decisions (settled) plus a User-Agent header and a place to live (the site repo, like `forecasts.json`); rain stays unmeasured regardless. Leaning: not in v1.0.0; revisit after the live display has run for a while. Decide yes or no, and if yes, where the file lives.
