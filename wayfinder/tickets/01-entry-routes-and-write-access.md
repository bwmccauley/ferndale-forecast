---
title: Entry routes and write access
type: wayfinder:grilling
mode: HITL
status: closed
claimed-by: bwmccauley
blocked-by: none
---

## Question

Who may add readings to the data repo, and by which routes? Today: (1) the owner sends a console photo and an Apple Weather screenshot in chat and the agent pushes via the Claude GitHub app; (2) the owner types it into the Station owner box with a fine-grained token.

Decide: is the chat route a supported, documented route or a stopgap? What guards every route (data check on every push, token scope, expiry)? Is the Claude app's access limited to the data repo, and is that enough?

Leaning (from charting): supported for now, listed in the README, with the data check as the safety net.

## Resolution

Decided (2026-12-18, with the owner, all recommended):

- The chat route (owner sends a console photo and an Apple Weather screenshot, the agent pushes to the data repo) is a **supported** route, documented in the README, next to the Station owner box.
- Safety net: the data check on every push plus the site tolerating bad rows when displaying. No pull-request step for readings.
- The owner token expires after 90 days. A calendar reminder one week before expiry and the renewal steps in the README. The site already signs out cleanly when a token stops working.
- **One owner** for v1.0.0. Adding a second person is a new decision.
- The console clock's time is the observation time, entered as Eastern and stored as UTC. If it differs from the Apple screenshot's time by more than a few minutes, the agent tells the owner before saving.
- Noted fact: the Claude GitHub app is installed on both repos, so it can also write site code; the owner token is limited to the data repo.

