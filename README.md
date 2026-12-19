# Ferndale Forecast

A small weather site for a backyard weather station in Ferndale, Michigan. It shows hand-entered station readings in the style of the station's own console, next to the National Weather Service forecast and warnings, air quality, moon phase and sun times.

Live site: https://ferndaleforecast.com/ (the older address https://bwmccauley.github.io/ferndale-forecast/ redirects to it)

**Status: beta (v0.8.1).** Not an official weather source. For safety decisions use [weather.gov](https://www.weather.gov/) and local emergency alerts.

## Where the numbers come from

| Shown on the site | Source |
| --- | --- |
| Temperature, humidity, pressure | The station console, typed in by the owner |
| Wind, gusts, rain | Marked with `*` when they come from another source (currently the Apple Weather app), not the station |
| Forecast, warnings | National Weather Service (api.weather.gov), checked in the visitor's browser |
| Air quality | Open-Meteo (CAMS model estimate, about 45 km resolution), checked in the browser |
| Moon, sunrise, sunset | Calculated in the browser |
| Sea-level pressure | Estimated from station pressure and the elevation in Station settings |

Indoor readings are never stored or shown.

## Files

- `index.html` the whole site (HTML, CSS, JavaScript)
- The readings and settings are not in this repository any more: they live in [ferndale-forecast-data](https://github.com/bwmccauley/ferndale-forecast-data) (`data.json`). That is the record to protect.
- `forecasts.json` forecasts saved each morning by `.github/workflows/forecast.yml`, used by the Forecast check section
- `tools/check_data.py` checks `forecasts.json` here and runs on every push (`.github/workflows/validate-data.yml`); the data repository has its own copy that checks the readings
- `backups/` dated copies of the data (`.json` and `.csv`) taken before major changes, including the frozen copy from before the move

## Adding a reading

Owner only. Open the site, expand **Station owner** at the bottom, paste a GitHub access token, then use **Add a reading**. Saving writes to `data.json` in the data repository through the GitHub API. Visitors see it within a few minutes.

**Token safety.** Use a fine-grained token limited to this one repository, with **Contents: Read and write** and an expiry date. The token is limited to the data repository, so it cannot change the site code. Never paste it anywhere else and revoke it at github.com/settings/personal-access-tokens if a device is lost. (Planned for v0.9: readings move to a separate data repository so a token can only touch data.)

## Rules for the data

- One object per reading. Required: `ts` (time in milliseconds since 1970) and `t` (temperature, °F). Optional: `h`, `p`, `w`, `g`, `r`, `sky`, `src`.
- `src` means wind, gust and rain in that reading came from somewhere other than the station.
- Never remove a reading to fix a mistake without a reason. Git keeps history, but the site only shows what is in `data.json`.
- Station coordinates are kept to 2 decimals (about 1 km) on purpose. Do not add a street address anywhere.
- Run `python3 tools/check_data.py` before committing by hand.

## Backup and restore

Every save is a Git commit, so all earlier versions of `data.json` are in the history. To restore: find the commit with `git log -- data.json`, then `git checkout <commit> -- data.json` and commit it. The branch `archive/v0.8.0-soft-launch` holds the complete site as it was at the soft launch. The site also has a **Download all readings (CSV)** button.

## Credits

Forecast and warnings: National Weather Service. Air quality: [Open-Meteo.com](https://open-meteo.com/) (CC BY 4.0), using Copernicus Atmosphere Monitoring Service information. Fonts: Barlow, hosted on this site under the SIL Open Font License.

See `CHANGELOG.md` for what changed in each version.

## Where the readings live (since 0.9.0-beta.1)

Readings and settings are in the separate repository [ferndale-forecast-data](https://github.com/bwmccauley/ferndale-forecast-data). Visitors' browsers read them from its GitHub Pages address, https://bwmccauley.github.io/ferndale-forecast-data/data.json (since 0.9.0-beta.5). If it cannot be reached, the site shows the last good copy saved in that browser, labelled with its date, or a plain error. The old copy of the data that used to sit in this repository is kept in `backups/` and is never shown as live.

## Files and releases

The page is `index.html` (structure and security policy), `style.css` and `app.js`. When changing `style.css` or `app.js`, change the `?v=` number on their links in `index.html` and `VERSION` in `app.js` to the same version, so browsers do not use old copies. See `SECURITY.md` for what the page may connect to and how the token is handled.

## Backups and checks

- **Weekly backup:** `.github/workflows/backup.yml` saves `backups/data-<date>.json` and `backups/readings-<date>.csv`, proves the copy restores, and updates `backup.json` (shown in the footer). All backups are kept. Run it any time from the Actions tab ("Run workflow"). To restore, copy a backup JSON over `data.json` in the data repository and let its check run.
- **Keep a copy outside GitHub:** now and then use "Download all readings (CSV)" in the Station owner box and keep the file somewhere of your own.
- **Daily checks:** `.github/workflows/monitor.yml` opens an issue labelled `monitor` if there is no reading for 3 days or the live site, its files or its data fail to load, and closes it when things recover. Run `python3 tools/monitor.py site` or `staleness` by hand to see the same result.
