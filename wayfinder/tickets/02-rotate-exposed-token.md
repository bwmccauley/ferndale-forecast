---
title: Rotate exposed token
type: wayfinder:task
mode: HITL
status: closed
claimed-by: bwmccauley
blocked-by: none
---

## Question

The owner pasted a fine-grained token into chat on Dec 17. Before anything else relies on the Station owner box: delete that token, make a new one limited to `ferndale-forecast-data` (Contents read and write, 90-day expiry), keep it only in a password manager or the Station owner box, sign in on the live site, then revoke the old repo-wide token.

Done when: the new token signs in on the live site, a test save works (and is removed or is a real reading), and the old token is revoked. Record only that it was done, never the token.

## Resolution

Done by the owner on 2026-12-18. Old token deleted, new fine-grained token limited to `ferndale-forecast-data` (Contents read and write, 90-day expiry), and sign-in on the live site worked. The token itself is not recorded anywhere. Expiry is roughly 2027-03-18; the owner sets a calendar reminder a week before.
