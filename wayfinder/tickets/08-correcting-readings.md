---
title: Correcting readings
type: wayfinder:grilling
mode: HITL
status: closed
claimed-by: bwmccauley
blocked-by: 06-reading-schema-and-provenance
---

## Question

How are mistakes corrected? Now: edit the file in Git. Options: keep that; or an "edit this reading" feature in the Station owner box that writes the change with a clear commit message.

Leaning: the edit feature, with a visible "corrected" mark on edited readings so history stays honest. Decide what an edit may change (any field? the time?), whether deletion exists, and how corrections are recorded in the schema. Depends on the schema decision.

## Resolution

Decided (2026-12-18, with the owner, all recommended):

- **Edit control:** an "edit" action on each reading in the Station owner box rewrites the reading and commits it with a clear message. Git keeps every earlier version.
- **What an edit may change:** temperature, humidity, pressure, forecast picture and sources. Not the time. A wrong time means delete the reading in Git and add it again.
- **Deletion:** only in Git, never from the owner box, with the reason in the commit message (stated in the data repo README). Historical readings stay preserved by default.
- **How the site shows it:** a small "corrected" mark with the correction date in the log and the current card. The history of what changed stays in Git, not on the page.
- **How it is stored:** overwrite the values and add `"corrected": <timestamp in ms>` to that reading. The data check accepts the new field. This is a field in schema 2.
- **Guard against editing the wrong reading:** the form shows the reading's date and time and the old and new values side by side, and saves only after the owner presses "Save correction". Afterwards it says what was corrected.
