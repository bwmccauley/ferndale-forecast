---
title: Saved outside observations
type: wayfinder:grilling
mode: HITL
status: closed
claimed-by: bwmccauley
blocked-by: none
---

## Question

Should a daily Action save hourly NWS observations (wind, gust and the like) to a file so records such as peak wind exist again, or does v1.0.0 only show live NWS wind and no history of it?

Considerations: the observations API keeps only 7 days; a saved file needs the schema and storage decisions (settled) plus a User-Agent header and a place to live (the site repo, like `forecasts.json`); rain stays unmeasured regardless. Leaning: not in v1.0.0; revisit after the live display has run for a while. Decide yes or no, and if yes, where the file lives.

## Resolution

Decided (2026-12-18, with the owner, all recommended):

- **v1.0.0 does not save outside observations.** Live NWS display only. A saved history is a second dataset with its own storage, schema and station questions, and it adds machinery before the live display has proved useful.
- **Trigger to revisit:** after the live wind has run for about a month, if the owner wants history such as "peak wind this week", or if the week-long comparison with Apple (in the wind, gust and rain decision) shows the NWS station is a good stand-in.
- **If added later:** a separate file, never mixed into the console's readings, in the site repo next to `forecasts.json`, with the station name and observation time on every row.
- **Forecast periods:** `forecasts.json` (daily forecast save for the Forecast check) is unchanged.
