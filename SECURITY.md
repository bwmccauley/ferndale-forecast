# Security

Ferndale Forecast is a static site. It has no server and no accounts. The only secret is the station owner's GitHub token.

## What the page may connect to

A content-security policy in `index.html` limits the page to:

- itself (`ferndaleforecast.com`)
- `bwmccauley.github.io` (the public readings)
- `api.weather.gov` (forecast, alerts, live wind)
- `air-quality-api.open-meteo.com` (air quality)
- `api.github.com` (only used when the station owner is signed in)

It also allows Google Fonts (`fonts.googleapis.com`, `fonts.gstatic.com`) until Barlow is hosted on the site. Scripts may only come from the site itself, and inline scripts are blocked. GitHub Pages cannot send security headers, so the policy is a `<meta>` tag. It cannot block framing of the page.

## The token

- It is a fine-grained GitHub token limited to the `ferndale-forecast-data` repository with Contents read and write, and it expires (90 days).
- It is typed only into the "Station owner" box on the site. It is never sent to chat, committed to a repository or written in the wayfinder map.
- By default it lives in the browser tab's session storage and is forgotten when the tab closes. If "Keep me signed in on this device" is ticked it is also kept in local storage until signing out.
- The page only sends it to `api.github.com`.
- If it leaks: revoke it at github.com/settings/personal-access-tokens, then make a new one.

## What is never published

No indoor readings and no street address. The station's readings are public, and the data repository is public.

## Reporting a problem

Open an issue on this repository, or contact the station owner. Do not post a token in an issue.
