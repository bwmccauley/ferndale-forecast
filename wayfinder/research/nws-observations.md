# Research: NWS observations API for wind, gusts, rain, pressure, temperature near Ferndale, MI

Ticket: wayfinder/tickets/03-research-nws-observations.md
Researched: 2026-12-18. Method: WebSearch and WebFetch only. The shell has no internet, and I did not call api.weather.gov directly.

Confidence tags: [doc] means stated on an NWS page. [obs] means seen in one NWS-hosted observation file. [unverified] means not confirmed from a primary source.

## Sources

- S1: NWS API documentation, https://www.weather.gov/documentation/services-web-api
- S2: NWS API change notice SCN25-44, https://www.weather.gov/media/notification/pdf_2025/scn25-44_API_latest_changesmay22_2025.pdf
- S3: weather-gov/api discussion #312 (CORS), https://github.com/weather-gov/api/discussions/312
- S4: weather-gov/api discussion #806 (User-Agent in browsers), https://github.com/weather-gov/api/discussions/806
- S5: Decoded METAR for KDET, https://tgftp.nws.noaa.gov/data/observations/metar/decoded/KDET.TXT
- S6: NWS OpenAPI spec, https://api.weather.gov/openapi.json. S1 names it but I could not fetch it, so the exact field list is [unverified].

## Endpoints

- Per-station observations are at `/stations/{stationId}/observations` and `/stations/{stationId}/observations/latest` [doc, S1].
- Only 7 days are kept: "since this service is designed for realtime data, only 7 days of observations are retained" [doc, S1].
- The `limit` option works for observations [doc, S2 item 3].
- Station names are included in the observations response [doc, S2 item 1].
- `/points/{lat},{lon}` returns an `observationStations` list. It is "sorted by distance from the WFO forecast gridpoint, closest to farthest" [doc, S1]. This is the way to get the nearest stations for Ferndale instead of guessing.

## Candidate stations

I did not confirm any of this against `/stations/{id}` or the `/points` result for Ferndale.

| Station | Result |
|---|---|
| KDET | Detroit City Airport, 42-25N 083-01W, elev 190 m. The decoded file shows wind with gust, temperature, dew point, pressure, visibility, sky and a precipitation note [obs, S5]. Observed 2026-12-15 02:53 UTC: wind 350 deg at 15 kt gusting 26 kt, 0.0 C, 1001 hPa. |
| KDTW, KYIP, KPTK, KVLL | Not verified. Fetches of their decoded files were refused by the session allowlist. I did not check which of them report gusts or precipitation. |

## Fields (wind, gust, precipitation, pressure, temperature)

- Wind speed, gust, pressure and temperature appear in the KDET decoded observation [obs, S5].
- Exact JSON property names (`windSpeed`, `windGust`, `precipitationLastHour`, `barometricPressure`, `seaLevelPressure`, `temperature`) and their unit codes come from the observation schema in S6. They are [unverified] here. Confirm them against openapi.json before building.
- Precipitation values in the observations endpoints are "rounded down to the nearest centimeter", and values under 0.4 in may be improperly rounded to 0 (resolution dated 15 Dec 2025) [doc, S1]. Check the exact wording against S1 before relying on it. This makes the observations API a poor source for rain amounts.
- Gusts: a MADIS bug was fixed (2 Oct 2025), so observations "no longer always show missing (null) wind gust values" [doc, S1]. Treat a null gust as possible and handle it.
- 24-hour max/min temperature is always null for stations outside the central time zone, which includes Michigan [doc, S1].
- Null wind direction can occur [doc, S2 item 11].

## Freshness and quality

- "Observations may be delayed up to 20 minutes from MADIS, the upstream source" [doc, S1].
- "API will contain null values for an observation until the data completes all levels of MADIS QC processing for that variable" [doc, S1]. So a recent observation can have nulls that fill in later.
- Reporting cadence per station (hourly METAR plus specials) is [unverified]. S5 shows a single observation only.
- A per-value `qualityControl` flag exists in the schema as I recall it, but S1 has no qualityControl section. The values (such as Z, C, S, V) are [unverified].
- MADIS provider data can be shown in the stations endpoints behind the `obs_station_provider` feature flag [doc, S2 item 13].

## Rate limits, headers, authentication

- A User-Agent is required to identify your application. Example: `User-Agent: (myweatherapp.com, contact@myweatherapp.com)` [doc, S1].
- "The rate limit is not public information." Exceeding it returns an error that can be retried after the limit clears (typically within 5 seconds) [doc, S1].
- No API key is required now. The page says "This will be replaced with an API key in the future" [doc, S1].
- A maintainer expects any key to "only require an API key for better rate limits", with anonymous browser access remaining under strict limits [S4]. That is a forum answer, not policy.
- Caching is designed around the information life cycle [doc, S1]. A community reply in S4 says caching and rate limiting use the User-Agent as part of the key. That claim is unofficial.

## Licence and attribution

"All of the information presented via the API is intended to be open data, free to use for any purpose", and no fees are charged [doc, S1]. I found no attribution requirement. Citing NWS as the source is good practice but not required by anything I read.

## Browser CORS

- S1 does not mention CORS.
- S3 (2020) has users reporting that a custom User-Agent set from browser JS fails the CORS preflight. The error was "header 'user-agent' is not allowed according to header 'Access-Control-Allow-Headers'".
- A maintainer replied in S3 that browsers set the User-Agent themselves and "Using the default UA in a client-side application is fine."
- So a plain `fetch` from a browser without a custom User-Agent is the reported working pattern. The thread is from 2020, and I did not test it today. Verify with a real browser request and check for `Access-Control-Allow-Origin` in the response.

## Open items for the decision ticket

1. Run `GET /points/{lat},{lon}` for Ferndale (about 42.46 N, 83.13 W) and record the `observationStations` order.
2. Fetch `/stations/{id}/observations/latest` for KDET, KDTW, KYIP, KPTK and KVLL. Record which of them return non-null `windGust` and precipitation.
3. Read openapi.json for the property names, unit codes and `qualityControl` values.
4. Test CORS from a browser.
5. Because of the 1 cm rounding in S1, decide whether rain should come from another source.
