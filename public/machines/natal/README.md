# Horoskopos: files

- `engine.js`: the engine itself (small-body table, the Fates' table, core, library, drawing, page logic), written for this site.
- `astronomy.min.js`: Astronomy Engine 2.1.19 by Don Cross, MIT licence (https://github.com/cosinekitty/astronomy). Planet positions, sidereal time and the gravity simulator.
- `cities.json`: 31,781 places of 15,000 people or more, with coordinates, time zones, country names, US state names and other names (translations and former names such as Bombay). Fetched only when the chart library opens; the place lookup runs in the browser.
- `cities-towns.json`: 107,154 places of 1,000 to 14,999 people, in the same format. Fetched only when a birthplace search comes up short in `cities.json`, or when the visitor asks for smaller towns.

Both lists are from [GeoNames](https://www.geonames.org/), licensed [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), as packaged by the npm package `i18n-cities` 1.2.0 (MIT licence). The data is modified: only names, first-level regions, countries, coordinates rounded to two decimals and time zones are kept, places are ordered by population, and doubles are dropped. `scripts/horoskopos-places.mjs` builds both files and says how to rebuild them; `tests/horoskopos-places/` checks the search against them. The page credits GeoNames under "How it is made".

Chiron, Ceres, Pallas, Juno and Vesta start from JPL Small-Body Database elements (epoch JD 2461200.5), integrated offline and saved as a state every five years, 1440 to 2110.
The Fates, 97 Klotho, 120 Lachesis, 273 Atropos and 638 Moira, start from JPL Horizons osculating elements (epoch JD 2461212.5 TDB), integrated offline with Astronomy Engine 2.1.19's gravity simulator and saved as a state every ten years, 1440 to 2110 (the Fates' table and `NatalFates` near the top of `engine.js`). They match Horizons to about 0.1°.
Library birth data and the standing of each birth time are as listed by Astrotheme. One exception: Jutes (Jordan Lutes) is not listed there, so his birth date comes from public biographies and his chart is cast for noon.
