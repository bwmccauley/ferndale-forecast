# Data delivery limits for a frequently updated JSON file

Ticket: wayfinder/tickets/04-research-data-delivery-limits.md
Researched: 2026-12-18. Primary sources are GitHub docs, the GitHub changelog, and a GitHub staff reply in the official `github/docs` repo. Quotes are as returned by the fetch tool. Some fetches were stored copies (dates noted), so recheck before a final decision.

## Summary

| Option | Freshness | Hard facts | Biggest gap |
|---|---|---|---|
| A. raw.githubusercontent.com | Cache duration undocumented | No official docs page. Staff-relayed limit of 5000 req/hr/IP. Unauthenticated limits tightened in 2025. | CORS, caching and support status are not documented anywhere official that I found. |
| B. Pages on a second (data) repo | Build/deploy delay not documented | 1 GB site, 10 min deploy timeout, soft 100 GB/month bandwidth, soft 10 builds/hour | Cache TTL and build latency not documented on the limits page. |
| C. Actions copying data into the site repo | Schedule min 5 min, may be delayed | GITHUB_TOKEN limited to the workflow's own repo; 6 h job limit; artifact/cache storage caps | Cross-repo credential setup was not documented on the page I could fetch. |

## A. raw.githubusercontent.com

- Not documented as a supported delivery mechanism. The only docs mention found is that files over 5 MB "are only available through their raw URLs, which are served through raw.githubusercontent.com" (as summarised from https://github.com/github/docs/issues/8031).
- Cache duration: not documented. No official source found.
- CORS: not documented. No official source found. Needs an empirical header check from a machine with internet access.
- Rate limit: GitHub staff (stevecat) wrote that engineering reports "a limit of 5000 requests per hour per IP address", that the figure is not exact because of routing and caching, and that the endpoint "is unauthenticated, so supplying a token won't make a difference." The issue was closed with the docs change moved to an internal repo, and publication was not confirmed. Source: https://github.com/github/docs/issues/8031 (stored copy dated 2026-09-27).
- Tightened limits: the changelog says "we're rolling out updates to rate limits for requests made without authentication", applying to operations like "downloading files from raw.githubusercontent.com". Source: https://github.blog/changelog/2025-05-08-updated-rate-limits-for-unauthenticated-requests/ (stored copy dated 2026-12-01). Exact numbers were not captured.
- Support status: no official support commitment found.

## B. GitHub Pages on a second repo

Source: https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits (stored copy dated 2026-10-27).

- "GitHub Pages source repositories have a recommended limit of 1 GB."
- "Published GitHub Pages sites may be no larger than 1 GB."
- "GitHub Pages deployments will timeout if they take longer than 10 minutes."
- Soft bandwidth limit: 100 GB per month.
- Soft build limit: 10 builds per hour. "This limit does not apply if you build and publish your site with a custom GitHub Actions workflow."
- "rate limits may apply", returning HTTP 429.
- The page says nothing about caching or Cache-Control, and nothing about typical build latency. Both are unknown from primary sources.
- Implication: with branch-based builds, a data push every few minutes would exceed the soft 10 builds/hour limit. A custom Actions workflow is exempt from that figure.

## C. Actions workflow copying data into the site repo

Triggers. Source: https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows (stored copy dated 2026-11-08).
- schedule: "The `schedule` event can be delayed during periods of high loads of GitHub Actions workflow runs."
- schedule: "The shortest interval you can run scheduled workflows is once every 5 minutes."
- schedule: "Scheduled workflows will only run on the default branch."
- schedule: "In a public repository, scheduled workflows are automatically disabled when no repository activity has occurred in 60 days."
- repository_dispatch: runs only if the workflow file is on the default branch. `event_type` is limited to 100 characters, `client_payload` to 10 top-level properties and 65,535 characters.
- workflow_run: cannot "chain together more than three levels of workflows."
- A push-triggered flow from the data repo to the site repo needs repository_dispatch (or similar) with a credential that can reach the site repo.

Cross-repo token. Source: https://docs.github.com/en/actions/concepts/security/github_token (stored copy dated 2026-10-30).
- "The token's permissions are limited to the repository that contains your workflow." So the default GITHUB_TOKEN cannot write to the other repo. A PAT or GitHub App token is needed. The fetched page did not state this explicitly for cross-repo writes; the first sentence is the basis for the inference.
- "events triggered by the `GITHUB_TOKEN` will not create a new workflow run", except `workflow_dispatch` and `repository_dispatch` (and some pull_request activity types). A commit pushed with GITHUB_TOKEN will therefore not trigger a Pages build workflow in the same repo. Use an explicit dispatch or a single workflow that builds and deploys.

Limits. Source: https://docs.github.com/en/actions/reference/limits (stored copy dated 2026-11-23).
- Job time: GitHub-hosted jobs 6 hours. Workflow run 35 days.
- REST API: GITHUB_TOKEN 1,000 requests/hour per repository; PAT 5,000/hour; GitHub App installation 5,000, up to 12,500/hour.
- Concurrency (Free): 20 concurrent jobs. Queued job cancelled after 24 hours.
- Storage: artifacts 500 MB on Free, 10 GB cache per repository.
- Minutes: free-plan minute allowances were not captured from a primary page and need checking at https://docs.github.com/en/billing/reference/product-usage-included.
- Commit noise: not covered by a primary doc. It follows from design: each run that commits data adds a commit, and a 5-minute schedule would produce up to 288 commits/day. Avoid by deploying via Pages artifact rather than committing, or committing only when data changed.

## Open questions (not answerable from primary sources found)

1. raw.githubusercontent.com cache TTL and CORS headers. Verify with `curl -I` from an internet-connected machine, and label as observed behaviour, not documented.
2. Pages CDN cache TTL and typical deploy latency.
3. Exact post-2025 unauthenticated rate numbers for raw.githubusercontent.com.
4. Free-plan Actions minutes for private repos (public repos on standard runners are documented as free elsewhere; not verified here).
