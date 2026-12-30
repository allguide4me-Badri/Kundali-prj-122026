# Calculation conventions and verification

Coordinates: apparent geocentric ecliptic longitude/latitude of date, sidereal through Swiss Ephemeris. Longitude is east-positive; geographic latitude north-positive. `daily_speed` is sidereal longitude degrees per day. A negative value is retrograde; exactly zero is classified as direct (station searches are deferred). Distance is in AU. Lunar nodes are mathematical points, not physical planets; Ketu is defined as Rahu plus 180 degrees, with identical longitudinal speed and mirrored latitude. Node distance is the binding's node distance, not a physical object distance.

Default ayanamsa is Lahiri; Raman and Krishnamurti are selectable. Whole-sign house 1 is the ascendant's sign. Longitude is normalized to [0, 360). Nakshatras divide the ecliptic into 27 equal segments of 13 degrees 20 minutes starting with Ashwini at sidereal zero; each has four padas. Labels use unrounded longitude, so rounded DMS may display zero at the final arcsecond while the label still belongs to Pisces/Revati.

Sign-level exaltation: Sun Aries, Moon Taurus, Mars Capricorn, Mercury Virgo, Jupiter Cancer, Venus Pisces, Saturn Libra. Debilitation is the opposite sign. These are conventional Parashari sign assignments, not exact-degree strength scores. Rahu and Ketu dignity is `not_assigned` because traditions differ. Other signs are `neutral` in this limited classifier; this does not evaluate ownership, friendship or strength.

Input uses proleptic Gregorian civil dates and IANA timezones, including historical offsets via `zoneinfo`/`tzdata`. It does not infer a historical Julian calendar. DST gaps are rejected. Repeated local times require `fold=0` for the earlier instant or `fold=1` for the later instant. Offset-bearing local inputs are rejected to prevent conflicting timezone interpretations. UTC is converted through Swiss `utc_to_jd` to UT1; pre-1972 UTC is treated by Swiss as UT1. Future UT1/Delta-T estimates and historical civil records limit accuracy. Leap-second civil timestamps cannot be supplied through Python datetime. The supported interval is conservatively 1200–2399 UTC, and the geographic poles are excluded.

The adapter serializes Swiss settings/calls and sets ayanamsa for every calculation. Swiss 3 also uses thread-local settings; the concurrency test verifies different modes remain isolated. Version 3 aliases obsolete `FLG_MOSEPH` to `FLG_SWIEPH`; v2 fallback-bit checks are invalid. The adapter checks the returned Swiss backend flag and translates computation failures to service errors.

Tests cover all nine bodies, both node modes, opposite nodes, retrograde Mercury across April 2024, all supported ayanamsas under concurrency, DST gaps/overlaps, the historical Kolkata offset, representative sign/nakshatra/pada boundaries, DMS carry, validation, API execution and backend failure. Direct Swiss calls cross-check adapter output, but are not independent ephemeris validation. A coarse J2000 solar regression detects gross time/unit errors. An independent published Meeus solar example checks tropical longitude on 1992-10-13 TT with a 0.01-degree tolerance: https://pkg.go.dev/github.com/soniakeys/meeus/v3/solar (ApparentLongitude example). This coarse method is not an arcsecond precision reference.

Double precision output does not imply equivalent physical accuracy. Before production or further claims of verification, compare a grid of all grahas/dates with independently obtained JPL/Horizons or almanac fixtures under matched reference frame, time scale, aberration and nutation conventions; record tolerances per body and date range. That comprehensive independent reference validation is still pending. Later dasha and transit-event algorithms require their own tests and precision contracts.


## D1 through D10 divisional charts

The positions endpoint now adds `charts`, an ordered array of ten charts, without changing natal `planets`. Every chart includes its division, name, method, mapped ascendant, and nine mapped placements. Whole-sign houses are counted from that chart's own ascendant. The dashboard selector updates both chart layouts and the placement table; summary cards remain natal. Motion, speed and nakshatra/pada shown alongside a varga are explicitly natal data. Divisional degrees describe a mapping, not another astronomical sky position.

Every sign is split into N equal, start-inclusive/end-exclusive parts. The remainder within a part is scaled to 0?30 degrees in the target sign. Apply the same mapping independently to the ascendant and all bodies, including both nodes; never force Ketu opposite Rahu after mapping.

| Chart | Target sign rule |
| --- | --- |
| D1 Rashi | Original sidereal longitude |
| D2 Hora | Odd signs: Leo, Cancer; even signs: Cancer, Leo |
| D3 Drekkana | Original sign, fifth, ninth |
| D4 Chaturthamsa | Original sign, fourth, seventh, tenth |
| D5 Panchamsa | Odd: Aries, Aquarius, Sagittarius, Gemini, Libra; even: Taurus, Virgo, Pisces, Capricorn, Scorpio |
| D6 Shashthamsa | Count forward from Aries for odd signs, Libra for even signs |
| D7 Saptamsa | Count forward from original sign for odd signs, seventh for even signs |
| D8 Ashtamsa | Count forward from Aries for movable signs, Sagittarius for fixed, Leo for dual |
| D9 Navamsa | Count forward from original sign for movable signs, ninth for fixed, fifth for dual |
| D10 Dasamsa | Count forward from original sign for odd signs, ninth for even signs |

Odd/even refers to one-based zodiac signs (Aries=1). D5/D6/D8 are supplementary vargas outside the classical sixteen; different schools use alternatives. The API `method` field and dashboard state the selected convention. D2 uses the classical two-sign Sun/Moon method, not a twelve-sign Hora variant. Sign dignity is the same limited sign-level classifier described above, not a strength or interpretation score. Precise birth time is especially important for varga ascendants near subdivision boundaries.

Rule references: [common varga conventions](https://www.panchang.now/guides/divisional-charts-in-kundli), [supplementary varga rules](https://developers.astrologics.in/reference/kundli/kundli-minor-vargas), [Panchamsa convention](https://kundli.studio/panchamsa), [Ashtamsa convention](https://montheme.fr/en/vedic-astrology/d8-ashtamsha). Regression fixtures check explicit sign sequences, every subdivision boundary across the zodiac, normalization, D1 compatibility and chart-specific houses under every supported ayanamsa/node combination. These are rule tests, not independent birth-chart certification.


## Vimshottari Dasha

The positions response adds `dasha`: Moon-nakshatra Vimshottari with Mahadasha, Antardasha and Pratyantardasha. It is independent of the displayed varga. Use the natal sidereal Moon from the selected ayanamsa; Ashwini begins at zero and each nakshatra is 40/3 degrees. The lord sequence and full years are Ketu 7, Venus 20, Sun 6, Moon 10, Mars 7, Rahu 18, Jupiter 16, Saturn 19, Mercury 17 (120 total), repeated three times across the 27 nakshatras.

A fixed Dasha year is **365.25 days**. This is a declared convention, not calendar-year addition or a universal traditional standard. The elapsed fraction of the birth nakshatra times its lord's full duration locates the nominal Mahadasha start before birth. The balance is the remaining fraction. Child periods start with the parent lord and follow the same sequence; each duration equals the full parent duration times the child lord's years divided by 120. Subdivide the complete parent first, then filter to the visible lifetime window; never subdivide the remaining balance as though a fresh Mahadasha starts at birth.

The returned timeline covers exactly 120 fixed years after birth. A partial first Mahadasha may require a tenth row of the original lord to cover that horizon. `start`/`end` retain full nominal period boundaries; `visible_start`/`visible_end` clip display to the birth-to-horizon window. Pre-birth subperiods and subperiods after the horizon are omitted. All intervals are start-inclusive and end-exclusive. Boundaries are UTC ISO timestamps computed with Python datetime microsecond resolution; child endpoints are anchored to the parent to avoid cumulative rounding. The apparent timestamp precision is not a claim about birth-record or astronomical accuracy.

The dashboard displays the birth nakshatra, starting lord and balance; expandable rows show the three levels. A selected UTC date/time highlights its active periods, with all period dates formatted in the calculated birth timezone. The current-time button refreshes the chosen instant; it is a snapshot, not a live clock. Dates outside coverage show no active period. Example birth details are examples, not the user's personal Dasha. Current sky uses its calculation instant as a new hypothetical birth anchor. No automatic life-event predictions are generated.

References: [Vimshottari balance and proportional subdivision](https://astrokendra.app/reference/dasha/vimshottari), [matched-Moon worked fixture using 365.25 days](https://www.astronode.dev/tools/vimshottari-balance-calculator). Tests cover all 27 lords and nakshatra edges, balances, three-level continuity/proportions, a partially elapsed Venus/Rahu birth period, normalization, timezone equivalence, supported domain dates, API integration and frontend inclusive/exclusive selection. The matched-Moon fixture checks a first-period end within one second; it does not independently validate the ephemeris or every period against another implementation.
