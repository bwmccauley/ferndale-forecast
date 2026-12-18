---
title: Backup and restore
type: wayfinder:grilling
mode: HITL
status: closed
claimed-by: bwmccauley
blocked-by: 07-public-data-delivery
---

## Question

What counts as an adequate backup? Now: Git history in the same account is the only copy. Options: that alone; or a scheduled Action that saves a dated snapshot (JSON and CSV) somewhere separate, plus a written restore guide that has been tested once.

Leaning: weekly snapshot, separate from the repo it protects, tested restore. Where the snapshot lives depends on the data delivery decision.

## Resolution

Decided (2026-12-18, with the owner, all recommended):

- **Where:** two copies. (a) An Action writes dated snapshots into the site repo's `backups/` folder (a second repo, protects against a bad edit). (c) A copy the owner keeps outside GitHub (cloud drive or computer), downloaded now and then, protects against losing the account.
- **How often:** weekly automatic snapshots, plus one automatic snapshot before each schema migration.
- **Format:** both, in dated files: `data-YYYY-MM-DD.json` and `readings-YYYY-MM-DD.csv`, like the two files already in `backups/`. The CSV must quote text fields correctly.
- **Retention:** keep all snapshots. Revisit pruning only when the files are large enough to matter.
- **Verification:** the Action checks each snapshot (it parses, passes the data check, and has at least as many readings as the previous snapshot). A restore guide goes in the data repo README. One real rehearsal is done before v1.0.0: restore a snapshot into a scratch copy and confirm every value matches.
- **Notice of failure:** a failed check makes the Action fail visibly (GitHub emails the owner), and the site footer shows the date of the last backup so a stale one is noticeable. The data repo gets activity from readings and the site repo from the daily forecast bot, which keeps scheduled workflows from being switched off.
