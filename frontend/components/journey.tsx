"use client";

import { useState } from "react";
import { useLanguage } from "./language";
import { journeyYear } from "../lib/journey";
import type { InsightsReport } from "../lib/types";

export function Journey({ report }: { report: InsightsReport }) {
  const { localize, locale, t } = useLanguage();
  const [selected, setSelected] = useState(Math.max(0, report.timeline.findIndex(y => y.kind === "outlook")));
  const index = Math.min(selected, report.timeline.length - 1);
  const year = report.timeline[index];
  if (!year) return null;
  const date = (value: string) => new Intl.DateTimeFormat(locale,{timeZone:report.timezone,year:"numeric",month:"short",day:"2-digit"}).format(new Date(value));
  const percent = (value: number | null) => value === null ? t("No data") : new Intl.NumberFormat(locale,{style:"percent",maximumFractionDigits:0}).format(value);
  const linked = journeyYear(year,report.planets);
  const names = new Set(year.segments.flatMap(s => [s.mahadasha,s.antardasha]));
  return localize(<section className="insights-section journey" aria-labelledby="journey-title">
    <h3 id="journey-title">Your yearly journey: career, family and wellbeing</h3>
    <p>Select a year to explore its planning themes and exact evidence. Past years are reflection prompts, not claims about what happened.</p>
    <p>The bars show the share of covered Dasha time linked to selected natal houses. A longer bar means more time linked to that topic, not a better year or a predicted outcome. Career and family can overlap.</p>
    <div className="journey-scroll" role="region" aria-label="Yearly journey graph" tabIndex={0}>
      <div className="journey-grid">
        {report.timeline.map((row,i) => {
          const value = journeyYear(row,report.planets);
          return <button type="button" key={row.start} className={`journey-year ${index === i ? "selected" : ""}`} aria-pressed={index===i} onClick={() => setSelected(i)}>
            <strong>{new Intl.DateTimeFormat(locale,{timeZone:report.timezone,year:"numeric"}).format(new Date(row.start))}</strong>
            <small>{row.kind === "review" ? "Review" : "Outlook"}</small>
            <span className="journey-topic">Career</span><span className="journey-bar" aria-hidden="true"><span style={{width:`${(value.career ?? 0)*100}%`}} /></span><span>{percent(value.career)}</span>
            <span className="journey-topic">Family</span><span className="journey-bar family" aria-hidden="true"><span style={{width:`${(value.family ?? 0)*100}%`}} /></span><span>{percent(value.family)}</span>
            <span className="journey-topic">Wellbeing</span><span>{row.segments.length ? "Routine planning" : "No data"}</span>
          </button>;
        })}
      </div>
    </div>
    <div className="journey-detail" role="region" aria-label="Selected year details" aria-live="polite">
      <h4>{date(year.start)} — {date(year.end)}</h4><p>{year.dominant_period || year.status}</p>
      {year.coverage_note && <p className="report-notice">{year.coverage_note}</p>}
      {year.segments.length > 0 ? <>
        <div className="journey-cards">
          <article><h5>Career</h5><p>Linked Dasha time: {percent(linked.career)}</p><p>Review skills, work routines, responsibilities and professional connections. This measure does not predict a promotion, income or job loss.</p></article>
          <article><h5>Family</h5><p>Linked Dasha time: {percent(linked.family)}</p><p>Plan time for home, communication and close relationships. This measure does not predict marriage, children or family conflict.</p></article>
          <article><h5>Health and wellbeing</h5><p>Use this year to review rest, balanced routines and the care recommended by your clinician. Astrology cannot determine health status or predict illness, lifespan or recovery. No health score is calculated.</p></article>
        </div>
        <h5>Dasha themes for reflection</h5><p>{year.traditional_theme}</p>
        {year.constructive_focus && <p>{year.constructive_focus}</p>}
        <details><summary>Why does the graph look like this?</summary>
          <p>Career uses natal houses 2, 6, 10 and 11. Family uses houses 2, 4 and 7. These are editorial topic groups, not a validated prediction model.</p>
          <p>Each Dasha segment counts once per topic if either its Mahadasha or Antardasha lord occupies one of that topic's houses. Percentages use only the covered part of the year. Zero means no link under this rule, not a bad year.</p>
          <p>Covered part of this interval: {percent(linked.coverage)}</p>
          <ul>{report.planets.filter(p => names.has(p.name)).map(p => <li key={p.name}>{p.name}: {p.sign} · <span>Natal house</span> {p.house}</li>)}</ul>
          {year.segments.map((s,i) => <p key={i}>{s.mahadasha} / {s.antardasha}: {date(s.start)} — {date(s.end)}</p>)}
        </details>
        <details><summary>Saturn context for this year</summary>{year.sade_sati_windows.length ? year.sade_sati_windows.map((w,i) => <p key={i}>{w.phase}: {date(w.start)} — {date(w.end)}</p>) : <p>No Sade Sati active window overlaps this interval after birth.</p>}<p>Saturn transit dates are context, not evidence of a career, family or health event.</p></details>
      </> : <p>No personal journey reading is assigned outside the available birth-to-120-year Dasha coverage.</p>}
    </div>
  </section>);
}
