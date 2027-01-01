# Skyfield replacement experiment — blocked from rollout

This directory is outside setuptools' `backend` package discovery. It is not
selected by the application, and its requirements do not replace the production
lock. No Swiss source or protected data tables were copied into the prototype.

Install the exact experimental requirements into an isolated evaluation environment,
also installing the application's ordinary test/runtime dependencies as needed.
Provision an official-data excerpt explicitly, outside any runtime request:

```powershell
.venv/Scripts/python.exe -B scripts/prepare_ephemeris.py --output .local-logs/kundali-de441-full-candidate.bsp
```

The prototype accepts the kernel path explicitly and never downloads data. The
generated JSON records source URLs, date/body selection, producer, byte count
and checksum. The binary remains ignored/local. Its preparation code checks
actual polynomial coverage at segment edges as well as summary headers. The
official source's two parts overlap across June/July 1969; both are needed.

Current artifact: 124,320,832 bytes, SHA-256
`89cfe113dd29c7244665beedd143b5fb22742f47b09f6ab215570152f315384c`.
See `docs/migration/candidate-kernel.json` for the provenance record.

The independent JPL Horizons fixtures test seven apparent tropical coordinates
at J2000. They do not validate all astrology conventions or the full historical
range. The legacy comparison records differences rather than copying reference
position tables. All sampled dates used synthetic inputs.

**Do not switch production to this prototype:** the full-range comparison found
material ascendant/time-model differences. At the sampled 2399 date, UT1 differs
by about 236 seconds and the Lahiri ascendant by about 0.84 degrees. Historical
and future Earth-rotation predictions require independent validation. Raman/KP
epoch/precession compatibility and historical node/solar-event coverage remain
unresolved. Known implementation limitations include derivative stencils at
the outer input-year edges and a five-minute solar search grid that has not
been validated for grazing polar events.

Lahiri J2000 origin was checked against the Indian Astronomical Ephemeris value
reported by the MIT-licensed Zodiacs Vedic documentation; the original IMD
printed edition was not obtained here. Candidate Raman and KP epoch values are
mathematical conventions, not protected tabular datasets, and have not received
independent historical acceptance. Their propagation uses Skyfield's precession;
it is not a claim of exact compatibility with every similarly named zodiac.

References: [Skyfield](https://rhodesmill.org/skyfield/),
[Zodiacs' documented sources](https://github.com/zodiacs-org/engine/blob/main/docs/vedic.md),
[JPL Horizons](https://ssd.jpl.nasa.gov/horizons/manual.html),
[NAIF data rules](https://naif.jpl.nasa.gov/naif/rules.html).
