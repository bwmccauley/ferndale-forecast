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
- [Research: NWS observations](tickets/03-research-nws-observations.md): KDET gives wind, gust, temperature and pressure with up to 20 minutes lag; rain is rounded to the centimetre, so weak; CORS unconfirmed; other stations not checked.
- [Research: data delivery limits](tickets/04-research-data-delivery-limits.md): raw has about 5000 requests per hour per IP and no documented cache or CORS; an Action copy needs a cross-repo token and is switched off after 60 days of inactivity in public repos.

## Not yet specified

- **Station hardware.** Whether to add wind and rain sensors or replace the console with a station that has a data output. Wind now comes live from the NWS and there is no rain number, so this hangs on budget and mounting.
- **Saved outside observations.** Whether a daily Action saves hourly NWS observations to a file so records such as peak wind can exist again. Hangs on the schema and data delivery decisions.
- **Owner token and page hardening.** Token scope and storage beyond the 90-day token, a content-security policy (needs self-hosted fonts and the script and style split out of `index.html`). Hangs on the data delivery decision.
- **Accessibility of the data views.** Focus loss on the 60-second re-render, alert announcements, table semantics, control contrast.
- **Forecast check.** Likely compares forecast night lows with the wrong calendar day. Hangs on the schema and observation-time decisions.
- **Pressure mode and elevation.** Whether the console reports absolute or relative pressure, and whether the 650 ft elevation is right; needs several days of readings compared with a nearby station's altimeter setting.
- **Records and charts across mixed sources.** How records and charts treat station values versus outside values, and gaps. Hangs on the schema decision.
- **Browser and device testing.** Real iOS Safari, Firefox and older iOS (a regex lookbehind risk) and CI browser tests.
- **Release process and monitoring.** Versioning, changelog, a way to notice the site or the data going stale.

## Out of scope

- **Counting or detecting drones** (a Remote ID receiver). A separate effort with its own hardware and privacy decisions. The Drone weather card stays a weather-only index.
- **The non-data cards** (forecast, hazards, moon, air quality, drone weather) except where a data decision changes them.
