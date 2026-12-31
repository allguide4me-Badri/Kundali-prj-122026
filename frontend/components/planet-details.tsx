"use client";

import { useLanguage } from "./language";

import type { Planet, Positions } from "../lib/types";

function degree(value: number) {
  const total = Math.floor(((value % 30 + 30) % 30) * 3600);
  return `${Math.floor(total / 3600)}° ${Math.floor(total % 3600 / 60)}′ ${total % 60}″`;
}

const dignityLabels: Record<string, string> = {
  exalted: "Exalted", debilitated: "Debilitated", neutral: "Neither exalted nor debilitated", not_assigned: "Not assigned for lunar nodes",
};

export function PlanetDetails({ planet, natal, planets, division, chartName, ascendant, result, onSelect }: {
  planet: Planet; natal: Planet; planets: Planet[]; division: number; chartName: string;
  ascendant: number; result: Positions; onSelect: (name: string) => void;
}) {
  const { locale, t, localize } = useLanguage();
  const date = (value: string, timeZone: string) => new Intl.DateTimeFormat(locale, {timeZone, year: "numeric", month: "short", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23"}).format(new Date(value));
  const ascSign = ["Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo", "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces"][Math.floor(ascendant / 30)];
  const companions = planets.filter(p => p.name !== planet.name && p.house === planet.house);
  return localize(<div className="chart-notes planet-details" aria-label="Planet details">
    <div className="chart-badge">D{division} - {chartName.toUpperCase()}</div>
    <label className="planet-selector">View planet<select value={planet.name} onChange={e => onSelect(e.target.value)}>{planets.map(p => <option key={p.name} value={p.name}>{p.name}</option>)}</select></label>
    <h3>{planet.name} details</h3>
    <p className="placement-summary">{t(`${planet.name} is in ${planet.sign} at ${degree(planet.degrees_in_sign)}, in house ${planet.house} of D${division} (${chartName}).`)}</p>
    <dl className="placement-facts">
      <div><dt>Chart ascendant</dt><dd>{ascSign} {degree(ascendant)}</dd></div>
      <div><dt>D{division} sign</dt><dd>{planet.sign} (sign {planet.sign_number})</dd></div>
      <div><dt>D{division} house</dt><dd>{planet.house} of 12</dd></div>
      <div><dt>{division === 1 ? "Sidereal longitude" : `D${division} mapped longitude`}</dt><dd>{planet.longitude.toFixed(6)}°</dd></div>
      <div><dt>Sign dignity</dt><dd>{dignityLabels[planet.dignity] ?? planet.dignity.replaceAll("_", " ")}</dd></div>
      <div><dt>Also in house {planet.house}</dt><dd>{companions.length ? companions.map(p => p.name).join(", ") : "No other grahas"}</dd></div>
    </dl>
    <h4>Natal position and motion</h4>
    <dl className="placement-facts">
      <div><dt>Natal sign and degree</dt><dd>{natal.sign} {degree(natal.degrees_in_sign)}</dd></div>
      <div><dt>Natal nakshatra</dt><dd>{natal.nakshatra}</dd></div>
      <div><dt>Nakshatra pada</dt><dd>{natal.pada} of 4</dd></div>
      <div><dt>Natal motion</dt><dd>{natal.motion === "retrograde" ? "Retrograde" : "Direct"}</dd></div>
      <div><dt>Longitude speed</dt><dd>{natal.daily_speed.toFixed(6)}° / day</dd></div>
    </dl>
    <p className="placement-note">{division > 1 ? "Divisional positions are mapped from the natal chart. Nakshatra and motion above remain natal. " : ""}Sign dignity describes exaltation or debilitation only; it is not an overall strength score.</p>
    <details className="placement-settings"><summary>Calculation settings and time</summary>
      <dl className="placement-facts">
        <div><dt>Zodiac</dt><dd>Sidereal</dd></div>
        <div><dt>House system</dt><dd>Whole sign</dd></div>
        <div><dt>Ayanamsa</dt><dd>{result.ayanamsa[0].toUpperCase() + result.ayanamsa.slice(1)} ({result.ayanamsa_degrees.toFixed(6)}°)</dd></div>
        <div><dt>Lunar nodes</dt><dd>{result.nodes === "true" ? "True" : "Mean"}</dd></div>
      </dl>
      <div className="chart-timestamp"><small>CALCULATED MOMENT ({result.timezone})</small><span>{date(result.local_time,result.timezone)}</span><small>UTC</small><span>{date(result.utc,"UTC")}</span></div>
    </details>
  </div>);
}
