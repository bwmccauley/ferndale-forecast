---
title: Token and page hardening
type: wayfinder:grilling
mode: HITL
status: open
claimed-by: bwmccauley
blocked-by: none
---

## Question

How far do we harden the page and the owner token for v1.0.0? Origins are now known: the site, GitHub Pages for the data repo, `api.weather.gov`, `api.github.com` (owner only), the Open-Meteo air quality API, and Google Fonts. A strict content-security policy needs fonts self-hosted and the script and style moved out of `index.html`. The token sits in localStorage.

Decide: do we ship a content-security policy for v1.0.0 (and the self-hosting and file split it needs)? Do we keep the token in localStorage or ask for it per session? What is the minimum acceptable security bar? Leaning: yes to a policy and self-hosted fonts; keep localStorage with the 90-day, single-repo token, since the blast radius is one data file.
