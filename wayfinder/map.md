# Map: the weather station data app, route to v1.0.0

Label: `wayfinder:map`. Tracker: local Markdown in this folder (the GitHub issue tracker cannot be written from the agent sandbox). A ticket is a file in `tickets/` with `status:`, `claimed-by:` and `blocked-by:` in its header. The frontier is every `open` ticket that has no `claimed-by` and whose blockers are all `closed`.

## Destination

A decided route to Ferndale Forecast v1.0.0 for the data path: how a reading goes from the DreamSky console (and outside sources) to a visitor's screen, covering capture, entry, storage, provenance, delivery, corrections, backup and the owner's access. The map is done when every decision that blocks building is made and nothing is left to decide. Building is separate work.

## Notes

Domain: a public weather site fed by hand-entered readings from a display-only DreamSky console in Ferndale, MI. Terms are in `CONTEXT.md`. Standing rules for every session:

1. No indoor readings and no street address, ever. The site shows public readings, not a private residence.
2. Keep the DreamSky console look.
3. Keep every historical reading, byte for byte unless a ticket decides a migration (and then verify value for value).
4. Show the source and age of every value.
5. Scales and hazards are never truncated or hidden.
6. Tokens go only in the Station owner box. Never in chat, a repo or this map.
7. Any visual change needs the owner's approval through a before and after screenshot.

Plan, don't do: tickets resolve decisions. Where a change is "just do it", hand it off at the end instead.

Out-of-box facts: data lives in `bwmccauley/ferndale-forecast-data` (`data.json`); the site is `bwmccauley/ferndale-forecast`. Run `python3 tools/check_data.py` before every data push.

## Decisions so far

- [Entry routes and write access](tickets/01-entry-routes-and-write-access.md): the chat route is supported; the data check plus the site's tolerance of bad rows is the safety net; one owner; 90-day token with a reminder; the console clock is the observation time.
- [Rotate the exposed token](tickets/02-rotate-exposed-token.md): done; new token limited to the data repo with a 90-day expiry; live sign-in verified.
- [Wind, gust and rain source](tickets/05-wind-gust-rain-source.md): wind and gusts live from the nearest NWS station, labelled with station and age, not stored; no measured rain number (NWS rounds to the centimetre); direction shown live only; Apple copying stops after a week of comparison.
- [Reading schema and provenance](tickets/06-reading-schema-and-provenance.md): `schema: 2` with per-field `sources` listing only non-console values; fixed source names; per-field `*` with a named legend; migration verified value for value; Dec 13 provenance unconfirmed so all its values are marked outside; `sky` is the console's forecast picture; units fixed and documented.
- [Public data delivery](tickets/07-public-data-delivery.md): GitHub Pages on the data repo (no secrets, no copy Action); new readings within 10 minutes; show the browser's last good copy with its age if loading fails, never the frozen repo copy; the frozen file moves to `backups/`; stay on github.io.
- [Correcting readings](tickets/08-correcting-readings.md): an edit control in the owner box; values and sources editable, time not; deletion only in Git with a reason; a `corrected` timestamp and a small mark on the site; old and new values previewed before saving.
- [Backup and restore](tickets/09-backup-and-restore.md): weekly snapshots into the site repo's `backups/` plus a copy the owner keeps outside GitHub; JSON and CSV; keep all; automatic check and one rehearsed restore; failure is visible and the footer shows the last backup date.
- [Token and page hardening](tickets/10-token-and-page-hardening.md): ship a meta content-security policy (GitHub Pages cannot set headers); split into `index.html`, `app.js`, `style.css` with an unchanged console look; self-host Barlow; token session-only with an optional remember box; five allowed connections, any new one recorded in the changelog; a short `SECURITY.md`.
- [Records across mixed sources](tickets/12-records-across-mixed-sources.md): wind, gust and rain records stay, labelled with source and date range; missing is never 0; live NWS wind never enters records; chart lines break across gaps over about 12 hours; pressure bars use the console's fixed scale.
- [Saved outside observations](tickets/13-saved-outside-observations.md): not in v1.0.0; live NWS display only; revisit after about a month of live wind or if the Apple comparison shows the station is a good stand-in; if added, a separate file with station and time on every row.
- [Station hardware in or out](tickets/14-station-hardware-in-or-out.md): out of scope for v1.0.0; a later effort; triggers are stopping hand entry, finding a mounting spot, or wanting own wind and rain; the console stays a labelled source.
- [Pressure mode and elevation](tickets/11-pressure-mode-and-elevation.md): the console shows absolute (station) pressure, about 0.69 inHg below KDET's altimeter; the implied elevation is 647 ft, so the 650 ft setting is right; no code change.
- [Release process and monitoring](tickets/15-release-process-and-monitoring.md): owner-made GitHub Releases from the web page; a daily check opens an issue if no reading arrives in 3 days; a daily live-site and data check; `0.9.0-beta.N` until a nine-item v1.0.0 checklist is done.
- [Research: NWS observations](tickets/03-research-nws-observations.md): KDET gives wind, gust, temperature and pressure with up to 20 minutes lag; rain is rounded to the centimetre, so weak; CORS unconfirmed; other stations not checked.
- [Research: data delivery limits](tickets/04-research-data-delivery-limits.md): raw has about 5000 requests per hour per IP and no documented cache or CORS; an Action copy needs a cross-repo token and is switched off after 60 days of inactivity in public repos.

## Not yet specified

- **Forecast check defect.** Likely compares forecast night lows with the wrong calendar day. A bug to fix, not a decision: it goes to the build list at handoff.

Graduated into tickets on 2026-12-18: token and page hardening, pressure mode and elevation, records across mixed sources, saved outside observations, station hardware in or out, release process and monitoring.

## Out of scope

- **Counting or detecting drones** (a Remote ID receiver). A separate effort with its own hardware and privacy decisions. The Drone weather card stays a weather-only index.
- **The non-data cards** (forecast, hazards, moon, air quality, drone weather) except where a data decision changes them.
- **New station hardware** (wind and rain sensors, or a station with a data output). Ruled out of scope by [Station hardware in or out](tickets/14-station-hardware-in-or-out.md): v1.0.0 needs none. Returns only as a fresh effort.
- **Accessibility work and a full browser and device test matrix.** Ruled out of scope by the owner on 2026-12-18: site-wide rather than data path, so separate efforts. The small real-device check in the v1.0.0 checklist (an iPhone and one other browser) stays in scope as a smoke test, not a matrix. Known issues for the later effort: the whole page re-renders every 60 seconds and on each click (focus is lost, alerts are re-announced); tables lack captions and scope; control borders are low contrast; Firefox and WebKit untested; older iOS (a regex lookbehind) risk.
