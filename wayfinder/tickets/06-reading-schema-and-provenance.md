---
title: Reading schema and provenance
type: wayfinder:grilling
mode: HITL
status: open
claimed-by: bwmccauley
blocked-by: 05-wind-gust-rain-source
---

## Question

How should a reading record where each number came from? Now: one `src` flag covers wind, gust and rain together. Options: keep it; or a per-field `sources` map with a schema version number and a migration checked value for value.

Leaning: per-field `sources` and a schema version. All existing readings must come out identical after migration. The vocabulary of sources depends on the wind/gust/rain decision. Also decide: which fields exist (wind direction? station id and observation time for outside values?) and how the site marks sourced values.

Note from the wind, gust and rain decision: new readings carry no wind or gust; existing Apple values stay and must be labelled outside-source. Live NWS values are not stored. Direction is not stored.
