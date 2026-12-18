---
title: Release process and monitoring
type: wayfinder:grilling
mode: HITL
status: open
claimed-by: bwmccauley
blocked-by: none
---

## Question

How are releases made and how do we notice the site or its data going stale or broken? Currently: versions in `CHANGELOG.md`, tags cannot be pushed from the agent sandbox (an archive branch was used), no alert if readings stop or the site fails.

Decide: a version and release routine the owner can do from the web UI; whether a scheduled check flags "no new reading in N days" or a broken Pages deploy (and how the owner is told); and what v1.0.0 requires before it is called 1.0. Leaning: owner-made GitHub releases from the web UI; a scheduled check that opens a GitHub issue or emails on staleness; a written v1.0.0 checklist.
