---
title: Research data delivery limits
type: wayfinder:research
mode: AFK
status: closed
claimed-by:
blocked-by: none
---

## Question

What are the real limits and behaviours of the ways a static GitHub Pages site can get a frequently updated JSON file? Compare: fetching raw.githubusercontent.com (cache duration, CORS, rate limits, support status), GitHub Pages on a second repo (build delay, limits), and a scheduled or push-triggered GitHub Actions workflow that copies the data into the site repo (trigger latency, cross-repo token needs, minutes and storage limits, commit noise).

Answer needed by the data delivery decision ticket. Primary sources only (GitHub documentation). Cite exactly.

## Resolution

Findings are in `wayfinder/research/data-delivery-limits.md` on branch `research/data-delivery-limits` (throwaway; not merged).

- raw.githubusercontent.com: no official docs on cache, CORS or support status; a GitHub staff reply gives about 5000 requests per hour per IP.
- Pages on a second repo: 1 GB site cap, 10-minute deploy timeout, soft 100 GB per month bandwidth, soft 10 builds per hour (not for custom Actions workflows). Nothing on cache or build latency.
- Actions copy: scheduled runs no more often than every 5 minutes and can be delayed; run only from the default branch; disabled after 60 days without repo activity in public repos; the default `GITHUB_TOKEN` cannot write to another repo (needs a PAT or GitHub App token); commits made with `GITHUB_TOKEN` do not trigger other workflows except via `workflow_dispatch` and `repository_dispatch`. A 5-minute schedule could add up to 288 commits a day.
- Not found: CORS for raw, Pages cache and build latency, free-plan Actions minutes.

