---
title: Reading schema and provenance
type: wayfinder:grilling
mode: HITL
status: closed
claimed-by: bwmccauley
blocked-by: 05-wind-gust-rain-source
---

## Question

How should a reading record where each number came from? Now: one `src` flag covers wind, gust and rain together. Options: keep it; or a per-field `sources` map with a schema version number and a migration checked value for value.

Leaning: per-field `sources` and a schema version. All existing readings must come out identical after migration. The vocabulary of sources depends on the wind/gust/rain decision. Also decide: which fields exist (wind direction? station id and observation time for outside values?) and how the site marks sourced values.

Note from the wind, gust and rain decision: new readings carry no wind or gust; existing Apple values stay and must be labelled outside-source. Live NWS values are not stored. Direction is not stored.

## Resolution

Decided (2026-12-18, with the owner, all recommended):

- **Per-field sources.** Each reading may carry a `sources` map that lists only the fields that did NOT come from the console, e.g. `"sources": {"w": "apple", "g": "apple", "r": "apple"}`. A reading with no `sources` has every value from the console.
- **Source names:** a short fixed list: `console` (implicit), `apple` (Apple Weather for Ferndale), later `nws:<station id>`. The site marks only the sourced field with `*` and its legend names the source. An unknown source name shows as "other source" and never breaks the page.
- **Migration of the 13 existing readings:** replace the `src` flag with `sources` entries for the wind, gust and rain fields that are present, so every number in every reading stays identical and only `src` is replaced. The two oldest readings (Dec 13 and Dec 14): the Dec 14 reading's temperature, humidity and pressure are treated as console; the Dec 13 reading, whose provenance the owner has not confirmed, marks ALL its values as outside source (conservative: never claim console when unsure). **Open fact for the owner:** confirm or correct this before the migration is built.
- **Schema version:** a top-level `"schema": 2`. The site reads both versions: an old `src` flag is read as `sources` for wind, gust and rain. The data check validates by version. The migration is run once, verified value for value, and the old file is kept in `backups/`. A migration that cannot be proven identical does not ship.
- **`sky`** keeps its name and is defined in `CONTEXT.md` as the console's forecast picture.
- **Units** are fixed (°F, mph, inHg, inches), documented in the data repo README and the check script, not stored.
- New readings carry no wind or gust (see the wind, gust and rain decision). Live NWS values and wind direction are not stored.
