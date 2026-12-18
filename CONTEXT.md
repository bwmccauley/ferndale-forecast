# Ferndale Forecast

A public weather site for Ferndale, Michigan, fed by hand-entered readings from a display-only home weather station.

## Language

**Console**: The DreamSky display unit that shows outdoor temperature, outdoor humidity and pressure. It has no data output and no wind or rain sensors.

**Reading**: One timestamped set of values the owner records from the console and other sources at a moment in time.

**Outside source**: Any value in a reading that did not come from the console, such as wind from Apple Weather. Marked with an asterisk on the site.

**Forecast picture** (`sky`): The picture in the console's "Next 12 To 24 Hours" panel: sunny, partly, cloudy, rain or snow.

**Source**: Where a value in a reading came from. Console unless the reading says otherwise.

**Station owner**: The one person who may add readings.

**Data repo**: The repository that holds the readings and settings (`ferndale-forecast-data`), kept apart from the site's code.

**Frontier** (wayfinding): The open tickets that can be worked now.

## Rules of the domain

- A reading never contains indoor values or an address.
- A value's source and age are always visible.
