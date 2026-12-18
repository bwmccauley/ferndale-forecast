---
title: Wind gust rain source
type: wayfinder:grilling
mode: HITL
status: closed
claimed-by: bwmccauley
blocked-by: 03-research-nws-observations
---

## Question

Where should wind, gusts and rain come from long term? The console has no sensors for them; they are hand-copied from Apple Weather today and direction and rain are skipped.

Options: (a) keep copying from Apple; (b) the nearest National Weather Service station's observations, fetched automatically and labelled with station name and age; (c) buy a wind and rain sensor or a new station.

Leaning: (b) as the target, Apple route in the meantime, (c) stays in the fog until budget and mounting are decided. Depends on what the research finds about freshness and coverage.

## Resolution

Decided (2026-12-18, with the owner, all recommended):

- **Wind and gusts:** from the nearest National Weather Service station's latest observation, looked up live in the visitor's browser and labelled with the station name and the observation's age. A wind sensor stays in the fog under hardware.
- **Not saved:** the live values are not written into `data.json`. New readings simply carry no wind or gust. Existing Apple values stay, labelled as outside-source. A daily saved observations file (for records such as peak wind) is a later decision, in the fog.
- **Rain:** no measured rain number. The research found NWS rain values are rounded down to the nearest centimetre and can read 0 during real precipitation. The site shows "Rain: not measured here" with the forecast's chance of precipitation. The Dec 14 "1.80 in" reading stays, marked as outside-source. A rain gauge stays in the hardware fog.
- **Station choice:** ask the NWS points endpoint for stations around Ferndale in distance order; use the first with a recent observation and name it on the card. If it has no fresh observation or no gust, fall back to the next and say so. Past about 90 minutes of age, show "no recent observation" instead of a number.
- **Direction:** shown in the live display only; not stored.
- **Apple route:** keep the owner's Apple screenshots for about a week as a check against the live values (the agent reports how close they are), then stop copying wind from Apple.
- Basis: the site already calls the NWS API from the browser for alerts and forecasts without a custom header, so a plain browser lookup of observations should work; this is inferred, not yet tested live.
