---
title: Station hardware in or out
type: wayfinder:grilling
mode: HITL
status: closed
claimed-by: bwmccauley
blocked-by: none
---

## Question

Is new hardware (a wind and rain sensor, or a station with a data output) part of the route to v1.0.0, a later effort, or never? Wind now comes live from the NWS and rain is deliberately unmeasured, so v1.0.0 does not need hardware. A station with a data output would also replace hand entry, which is a big change.

Decide: in scope, a later effort, or never; and if later, what would trigger it (budget, a mounting spot, the owner's wish to stop hand entry). Leaning: a later effort, kept out of this map.

## Resolution

Decided (2026-12-18, with the owner, all recommended):

- **Out of scope for v1.0.0.** A later, separate effort with its own map. Wind comes live from the NWS and rain is deliberately unmeasured, so v1.0.0 needs no new hardware. A station with a data output would also replace hand entry, a large change of its own.
- **Triggers to start it:** the owner decides to stop hand entry; the owner finds a mounting spot they are happy with; or the owner wants their own wind and rain measurements. Until one happens, nothing is planned.
- **Constraints that carry over:** no indoor readings or address on the site; all existing readings preserved; the console's readings stay a labelled source (`console`) even if a new station is added. A new station is a new source name in the existing schema, not a schema change.
- **Research:** none recorded here. If the effort starts, it begins with fresh research, since prices and models will have changed.
