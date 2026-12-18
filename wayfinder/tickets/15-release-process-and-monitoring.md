---
title: Release process and monitoring
type: wayfinder:grilling
mode: HITL
status: closed
claimed-by: bwmccauley
blocked-by: none
---

## Question

How are releases made and how do we notice the site or its data going stale or broken? Currently: versions in `CHANGELOG.md`, tags cannot be pushed from the agent sandbox (an archive branch was used), no alert if readings stop or the site fails.

Decide: a version and release routine the owner can do from the web UI; whether a scheduled check flags "no new reading in N days" or a broken Pages deploy (and how the owner is told); and what v1.0.0 requires before it is called 1.0. Leaning: owner-made GitHub releases from the web UI; a scheduled check that opens a GitHub issue or emails on staleness; a written v1.0.0 checklist.

## Resolution

Decided (2026-12-18, with the owner, all recommended):

- **Releases:** the owner publishes a GitHub Release from the web page when a version is ready, with the changelog entry as the notes; that creates the tag (tags cannot be pushed from the agent sandbox). The agent prepares the notes and the exact version number to type.
- **Stale readings:** the site keeps showing observation age; a daily scheduled check opens a GitHub issue ("no new reading in 3 days") which emails the owner. The owner closes it if away on purpose.
- **Broken site or data:** a daily scheduled check loads the live data file and the site page, confirms the data parses and passes the data check, and opens an issue if not. It also catches Pages being off for the data repo.
- **Version scheme:** `0.9.0-beta.N` until the checklist below is done, then `1.0.0`; later fixes are `1.0.x` and new features `1.1.0`.
- **v1.0.0 checklist** (draft, from the owner's agreement; add or drop with the owner):
  1. Every decision on this map is built.
  2. The schema 2 migration is verified value for value.
  3. The content-security policy and self-hosted fonts are in place.
  4. Pressure mode and elevation are settled.
  5. A restore from a snapshot is rehearsed.
  6. The staleness and live-site checks are running.
  7. A real-device pass on an iPhone and one other browser.
  8. The footer's beta notice is replaced with a version, a disclaimer and the last-backup date.
  9. `SECURITY.md` and the README are current.
