---
title: Records across mixed sources
type: wayfinder:grilling
mode: HITL
status: closed
claimed-by: bwmccauley
blocked-by: none
---

## Question

How do records, charts and "today at a glance" treat values with different sources, and fields that new readings no longer carry (wind, gust, rain)? Old readings have outside-source wind and rain; new readings have none.

Decide: do wind and rain records stay (labelled with their source and the date range they cover), or are they hidden from "records" once the field stops being collected? How do charts show gaps in a series? Leaning: keep the old records, labelled with source and date range; charts break lines across gaps rather than joining them; never show 0 for "not measured".

## Resolution

Decided (2026-12-18, with the owner, all recommended):

- **Wind, gust and rain records stay**, each labelled with its source and the dates it covers, e.g. "Strongest wind 13 mph (Apple Weather, Dec 13 to 18)". They are real history, and the label explains why they stop changing.
- **Computation:** temperature, humidity and pressure records come from the console's values. Wind and rain records use only readings that have those values. A missing value is never treated as 0, in any record, total or chart.
- **Live NWS wind** is not stored, so it never appears in records or history. It appears on the current conditions card and as its own labelled cell in "Today at a glance", with its station and age.
- **Chart gaps:** break the line when two readings are more than a fixed interval apart (starting point: 12 hours, documented), with dots marking real readings.
- **Today at a glance:** cells with no value stay hidden; the live NWS wind is a separate labelled cell; a cell never shows 0 for "not measured".
- **Scales:** the pressure bars use the console's fixed scale, not an autoscale that exaggerates small changes. Other charts may autoscale but show their axis range clearly.
