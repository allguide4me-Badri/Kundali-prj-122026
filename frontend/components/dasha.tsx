"use client";

import { useLanguage } from "./language";

import { useEffect, useState } from "react";
import type { Dasha, DashaPeriod } from "../lib/types";
import { activeDasha } from "../lib/dasha";

const levels = ["Mahadasha", "Antardasha", "Pratyantardasha"];

export function DashaPanel({ dasha, timezone }: { dasha: Dasha; timezone: string }) {
  const { locale, t, localize } = useLanguage();
  const [asOf, setAsOf] = useState("");
  const now = () => setAsOf(new Date().toISOString().slice(0, 16));
  useEffect(() => { now(); }, []);
  const instant = asOf ? Date.parse(asOf + "Z") : NaN;
  const active = activeDasha(dasha.periods, instant);
  const formatter = new Intl.DateTimeFormat(locale, { timeZone: timezone, year: "numeric", month: "short", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" });
  const date = (value: string) => formatter.format(new Date(value));
  const range = (period: DashaPeriod) => `${date(period.visible_start)} ${t("to")} ${date(period.visible_end)}`;
  const isActive = (p: DashaPeriod) => active.some(a => a.start === p.start && a.end === p.end && a.lord === p.lord);
  return localize(<section className="panel dasha-panel" id="dasha">
    <div className="table-heading"><div><div className="section-kicker">PLANETARY PERIODS</div><h2>Vimshottari Dasha</h2></div><span className="subtle-badge">120 YEARS FROM BIRTH</span></div>
    <div className="dasha-intro"><p>Birth nakshatra: <strong>{dasha.birth_nakshatra}</strong> - Starting lord: <strong>{dasha.birth_lord}</strong></p><p>Balance at birth: <strong>{dasha.balance_years.toFixed(4)} years</strong> ({dasha.balance_days.toFixed(2)} days) of {dasha.birth_lord} Mahadasha.</p><p>Dates below use {timezone}. One Dasha year = {dasha.year_days} days. Each interval includes its start and excludes its end. The first and final rows show only the part inside the 120-year window.</p></div>
    <div className="dasha-asof"><label>Check periods at (UTC)<input type="datetime-local" value={asOf} onChange={e => setAsOf(e.target.value)} /></label><button className="outline-button" onClick={now}>Use current time</button></div>
    <div className="dasha-current" aria-live="polite">{active.length ? active.map((p, i) => <div key={i}><small>{levels[i]}</small><strong>{p.lord}</strong><span>{range(p)}</span></div>) : <p>{!asOf ? "Choose a time to see the active periods." : "The selected time is outside this timeline. Choose a time from birth to the end of the 120-year window."}</p>}</div>
    <div className="dasha-timeline">{dasha.periods.map(md => <details className={isActive(md) ? "dasha-period is-active" : "dasha-period"} key={md.start}><summary><strong>{md.lord} Mahadasha</strong><span>{range(md)}</span>{isActive(md) && <b>Selected time</b>}</summary><div className="dasha-subperiods">{md.subperiods?.map(ad => <details className={isActive(ad) ? "is-active" : ""} key={ad.start}><summary><strong>{md.lord} / {ad.lord}</strong><span>{range(ad)}</span>{isActive(ad) && <b>Selected time</b>}</summary><div className="table-scroll"><table><caption>Pratyantardasha within {md.lord} / {ad.lord} ({timezone})</caption><thead><tr><th>Period</th><th>Start (inclusive)</th><th>End (exclusive)</th></tr></thead><tbody>{ad.subperiods?.map(pd => <tr key={pd.start} className={isActive(pd) ? "selected-row" : ""}><td>{md.lord} / {ad.lord} / {pd.lord}{isActive(pd) ? " (selected time)" : ""}</td><td>{date(pd.visible_start)}</td><td>{date(pd.visible_end)}</td></tr>)}</tbody></table></div></details>)}</div></details>)}</div>
    <p className="dasha-footnote">Expand a Mahadasha to see Antardashas, then expand an Antardasha for Pratyantardashas. These are traditional timing periods; their lords alone do not determine life outcomes. Birth time, ayanamsa and year convention can shift dates.</p>
  </section>);
}
