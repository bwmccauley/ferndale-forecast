---
title: Public data delivery
type: wayfinder:grilling
mode: HITL
status: open
claimed-by: bwmccauley
blocked-by: 04-research-data-delivery-limits
---

## Question

How does a visitor's browser get the readings? Now: raw.githubusercontent.com, roughly 5 minutes of cache, no uptime promise.

Options: keep raw; GitHub Pages on the data repo; an Action that copies the latest data into the site repo so it is served with the site.

Leaning: the Action copy, which removes the second origin (helps a strict content-security policy later) and gives one cache behaviour, at the cost of a delay of a minute or two. Depends on the research on limits.
