# Changelog

## 1.0.4

- The town now reads "Ferndale, Michigan" under the title and in "Forecast for Ferndale, Michigan" (setting in the data file), so it is not confused with Ferndale, California.
- Page title, social preview and the no-JavaScript text name Michigan; added a small block of site data for search engines (town, ZIP 48220 and the area's rough coordinates, no street address).

## 1.0.3

- Search engine basics, nothing visible: canonical address, social preview tags, `robots.txt` and `sitemap.xml`, so Google can find the site and knows which address is the real one.

## 1.0.2

- New ambient music (the "Play ambient music" button): still generated in the browser, no audio files. E minor centre, 80 beats a minute, a dark slow pad, a faint low heartbeat and a few soft notes in a lot of silence. Tuned toward the mid range so it carries on phone speakers.

## 1.0.1

- Seasonal look for Dec 24 and 25, 2026 only (Eastern time): deep teal night, warm amber accents, soft string lights along the top, slow snow, and the line "Everything is closed. The lights are still on." Switches itself off at midnight on Dec 26. The console, hazards and all numbers are unchanged. `?xmas=off` turns it off, `?xmas=on` previews it.

## 1.0.0

First stable release. All decisions in the plan are built and checked: readings in their own repository, schema 2, live NWS wind, records and charts that name their sources, owner sign-in and edit control, weekly backup (restore rehearsed), daily staleness and live-site checks, hardened page with self-hosted fonts.
- The footer's "Beta" notice is replaced by a plain statement that the readings are hand-entered from a home weather console and are not an official source.
- Pressure settled: the console shows station pressure, 650 ft elevation confirmed against KDET (see `wayfinder/tickets/11-pressure-mode-and-elevation.md`). No change to the numbers.

## 0.9.0-beta.14

- Barlow and Barlow Condensed are now hosted on the site (`fonts/`, Latin subset, same five weights as before, about 140 KB in all) with their SIL Open Font License. The page no longer contacts Google Fonts, and the content-security policy no longer allows it.
- The footer credit now reads "Fonts: Barlow, SIL Open Font License."
- `SECURITY.md` and the README are updated.

## 0.9.0-beta.13

- Fix: the Forecast check compared each day's observed low with the wrong forecast low. The saved forecast stores the evening's overnight low under that evening's date, but it falls on the next morning. The check now uses the overnight low that ends on the day being checked. Example: Dec 17's observed low of 20°F was compared with a forecast low of 28°F and now with the correct 20°F.
- The check no longer shows "-0°" for a difference that rounds to zero, and its note explains the forecast low.

## 0.9.0-beta.12

- Weekly backup (Sundays, and on demand): a dated JSON and CSV copy of the readings goes into `backups/`. The copy is read back and compared value for value, and the backup stops if the source has no readings. A first backup, `data-2026-12-19.json`, is included.
- Daily checks, with an issue opened when something is wrong and closed when it recovers: no reading in 3 days, and the live site, its files, the readings and `forecasts.json` must load.
- Footer shows "Last backup" with the date, read from `backup.json`. It is left out if that file is missing.
- `tools/backup.py` and `tools/monitor.py` hold the logic, so both can be run by hand.

## 0.9.0-beta.11

- Station owner: each recent reading has an Edit button. It opens "Correct a reading" with the time shown (not editable), the values, the forecast picture and the source of wind, gust and rain. "Review correction" shows the old and new values side by side, and nothing is saved until "Save correction".
- A corrected reading gets a `corrected` date, shown as a small "corrected Dec 19" under its time in Recent readings and as a note on the current card. The earlier values stay in Git history.
- The in-page Delete button is gone. Readings are deleted only in Git, with the reason in the commit message.
- Fix: saving a reading or settings no longer drops the file's `schema` field.
- CSV export has a `corrected_utc` column.

## 0.9.0-beta.10

- The page is now three files: `index.html`, `style.css`, `app.js`.
- Content-security policy: scripts only from the site, no inline scripts, and connections only to the site, bwmccauley.github.io, api.weather.gov, air-quality-api.open-meteo.com and api.github.com. Google Fonts stays allowed until Barlow is hosted on the site.
- Station owner token: kept for the browser tab only. A new "Keep me signed in on this device" box keeps it across visits. A token already saved on a device stays as it was.
- Added `SECURITY.md`.
- Checked: the page text is identical before and after, no console or policy errors, CSV export still downloads, an injected inline script is blocked.

## 0.9.0-beta.9

- Pressure bars use a fixed scale (28.5 to 30.5 inHg) instead of stretching to the last six readings, so small changes are no longer exaggerated. The value still prints above each bar.
- History chart: the line breaks where two readings are more than 12 hours apart, dots mark real readings, and the axis range is stated under the chart.
- Station records: gust and rain records say where they come from and the dates they cover, and that they only change when such readings are added.
- Today at a glance: a separate "Wind now" cell with the National Weather Service station and age. It is never saved or counted in records.

## 0.9.0-beta.8

- Live wind and gusts from the nearest National Weather Service station, looked up in the visitor's browser every 10 minutes. The card names the station and the age of the observation. If the nearest station has no wind newer than 90 minutes, the next of the four closest is used and the card says so. With none, it says there is no recent observation. A missing gust says "no gust reported", never 0.
- Wind direction is shown in this live line only. Nothing from the live lookup is saved to the readings.
- Rain: "not measured here", with the forecast chance of precipitation.

## 0.9.0-beta.7

- Readings can now say where each value came from, field by field (`sources`, schema 2), instead of one flag for wind, gust and rain. The site reads both the old and the new format, marks only the sourced values with `*`, and names the source in the note. An unknown source shows as "another source".
- Checked: the page renders identically from the old and the new data (every number and note).
- CSV export: the last column is now `sources` (for example `w:apple g:apple r:apple`) instead of `wind_source`.

## 0.9.0-beta.6

- Removed the temporary `raw.githubusercontent.com` backup route. Readings now come only from the data repository's Pages address, with the saved-copy fallback if it cannot be reached.

## 0.9.0-beta.5

- The site reads readings from the data repository's GitHub Pages address (`bwmccauley.github.io/ferndale-forecast-data/data.json`). For this release only, `raw.githubusercontent.com` is a live backup route if Pages cannot be reached. It will be removed once Pages has been confirmed in use.
- If no source can be reached, the site shows the last good copy saved in that browser, with its date, or a plain "Readings unavailable" message. It never shows the old frozen copy.
- The frozen `data.json` moved to `backups/data-2026-12-17-frozen-before-pages.json`.
- The daily forecast Action now reads the station settings from the data repository.
- `tools/check_data.py` here now checks `forecasts.json` and treats `data.json` as optional.

## 0.9.0-beta.4

- The site now has its own address, https://ferndaleforecast.com/, with HTTPS. The old github.io address redirects to it. Readings stay on their own `github.io` address (the data repo's Pages site), which is one of the five allowed connections in the planned content-security policy.
- Because the browser ties the owner sign-in to the address, the Station owner box needs one fresh sign-in on the new address.

## 0.9.0-beta.3

- The drone card is now "Drone weather", a percentage instead of Good/Marginal/Poor. It multiplies factors for wind, gusts, rain/snow/thunder, fog, temperature and darkness. Every factor that lowers it is listed. It is a weather index only; it does not count or detect drones.

## 0.9.0-beta.2

- New "Drone conditions" card after the Forecast. It rates the next hours Good, Marginal or Poor for a small consumer drone using the last reading (if under 3 hours old), the next two National Weather Service forecast periods, and daylight. Every reason is listed and the thresholds are printed on the card. It does not count or predict drones.

## 0.9.0-beta.1

- Readings now live in a separate repository, `ferndale-forecast-data`. The site reads `data.json` from there. The owner token is limited to that repository, so it can no longer change the site's code.
- If the data repository cannot be reached, the site falls back to the frozen copy of `data.json` in this repository. That copy stops at 5:10 PM on Dec 17, 2026 and is not updated.
- All 10 readings were copied byte for byte (checked with `cmp`).

## 0.8.1 (beta hardening, first step)
- A bad or incomplete reading can no longer blank the page. Bad rows are left out of the display, every section fails on its own, and a clear message shows while data loads or fails.
- The Hazards strip now times out after 10 seconds, shows when warnings were last checked, rechecks every 3 minutes while the page is open and when you return to it, and lists when each alert ends. If a check fails it says so and warns that earlier alerts may be out of date.
- Air quality times are correct in daylight saving time, and show the model time.
- Added a footer with a safety disclaimer, credits and version, plus a no-JavaScript message.
- Wind, gust and rain from other sources are marked `*` everywhere, including records and today at a glance. The two oldest readings are now labelled as Apple Weather.
- Added `tools/check_data.py` and a workflow that runs it on every push.
- Station coordinates rounded to 2 decimals.
- README rewritten.

## 0.8.0 (soft launch)
First shared version. Saved as the branch `archive/v0.8.0-soft-launch`.
