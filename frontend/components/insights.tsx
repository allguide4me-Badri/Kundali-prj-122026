"use client";

import { useLanguage } from "./language";
import { DoshaSummary } from "./dosha-summary";
import { YogaSummary } from "./yoga-summary";
import { Journey } from "./journey";

import { useEffect, useRef, useState } from "react";
import type { BirthRequest, InsightsReport } from "../lib/types";

export function InsightsPanel({ birthRequest, chartLabel, chartBusy, customChartLabel = false }: { birthRequest: BirthRequest; chartLabel: string; chartBusy: boolean; customChartLabel?: boolean }) {
  const { locale, t, localize, formInvalid, clearValidity } = useLanguage();
  const [asOf, setAsOf] = useState("");
  const [includeSecond, setIncludeSecond] = useState(true);
  const [report, setReport] = useState<InsightsReport | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [tab, setTab] = useState<"review" | "outlook">("outlook");
  const [eventTab, setEventTab] = useState<"past" | "future">("future");
  const controller = useRef<AbortController | null>(null);
  useEffect(() => { setAsOf(new Date().toISOString().slice(0, 10)); return () => controller.current?.abort(); }, []);
  function clear() { controller.current?.abort(); setBusy(false); setReport(null); setError(""); setNotice(""); }
  async function generate() {
    controller.current?.abort(); const abort = new AbortController(); controller.current = abort;
    setBusy(true); setError(""); setNotice(""); setReport(null);
    try {
      const response = await fetch("/api/insights", {method: "POST", headers: {"Content-Type": "application/json"}, signal: abort.signal,
        body: JSON.stringify({...birthRequest, as_of: asOf, manglik_include_second: includeSecond})});
      const data = await response.json();
      if (!response.ok) throw new Error(data.error?.details?.map((e: {message: string}) => e.message).join("; ") || data.error?.message || "Unable to generate insights");
      if (!abort.signal.aborted) setReport(data);
    } catch (e) { if (!abort.signal.aborted) setError(e instanceof Error ? e.message : "Unable to generate insights"); }
    finally { if (!abort.signal.aborted) setBusy(false); }
  }
  const date = (value: string, timed = false) => new Intl.DateTimeFormat(locale, {timeZone: report?.timezone || birthRequest.timezone, year: "numeric", month: "short", day: "2-digit", ...(timed ? {hour: "2-digit", minute: "2-digit", hourCycle: "h23" as const} : {})}).format(new Date(value));
  const cycle = report?.sade_sati.current_or_next_cycle;
  const events = report?.events.filter(e => eventTab === "future" ? Date.parse(e.at) >= Date.parse(report.reference) : Date.parse(e.at) < Date.parse(report.reference)) ?? [];
  async function copySummary() {
    if (!report) return;
    const saturn = report.sade_sati;
    const summary = [t("Grahaved - traditional chart insights"), `${t("Reference:")} ${date(report.reference,true)}; ${t("Ayanamsa")}: ${t(report.ayanamsa)}; ${t("Lunar nodes")}: ${t(report.nodes)}`,
      `${t("Natal Moon:")} ${t(saturn.natal_moon_sign)}`, `${t("Dasha:")} ${report.current_dasha.map(p=>t(p.lord)).join(" / ") || t("Outside coverage")}`,
      `${t("Sade Sati:")} ${saturn.active ? t(saturn.phase + " phase active") : t("Not active at the reference time")}`,
      ...(cycle ? [`${t("Current/next broad cycle:")} ${date(cycle.start)} ${t("to")} ${date(cycle.end)}. ${t("Retrograde pauses may occur.")}`] : []),
      `${t("Manglik:")} ${t(report.patterns.manglik.status)}; ${t("Mars houses checked:")} ${t(report.patterns.manglik.matched_houses.join(", "))}`,
      `${t("Kala Sarpa:")} ${t(report.patterns.kala_sarpa.status)}`, t(report.interpretation_note)].join("\n");
    try { await navigator.clipboard.writeText(summary); setNotice("Summary copied. Birth name, birth time and coordinates are omitted."); }
    catch { setNotice("Clipboard unavailable. Use Print / Save PDF to keep the visible report."); }
  }
  return localize(<section className="panel insights-panel" id="insights" aria-busy={busy}>
    <div className="table-heading"><div><div className="section-kicker">YOUR CHART, EXPLAINED</div><h2>Life periods &amp; planetary insights</h2></div><span className="subtle-badge">5-YEAR REVIEW + 3-YEAR OUTLOOK</span></div>
    <div className="insights-intro"><p>Explore <strong translate={customChartLabel ? "no" : undefined}>{chartLabel}</strong> using the calculated natal Moon, Dasha periods and Saturn transits. Generate again after changing your birth details.</p><p>Traditional interpretations offer reflection and planning themes; they cannot establish past events or guarantee future outcomes.</p></div>
    <form onInvalidCapture={formInvalid} onInputCapture={clearValidity} className="insights-controls" onSubmit={e => {e.preventDefault(); void generate();}}>
      <label>Reference date (12:00 UTC)<input type="date" value={asOf} min="1213-01-01" max="2358-12-31" required onChange={e=>{clear();setAsOf(e.target.value);}} /></label>
      <label>Manglik house convention<select value={includeSecond ? "six" : "five"} onChange={e=>{clear();setIncludeSecond(e.target.value === "six");}}><option value="six">Houses 1, 2, 4, 7, 8, 12</option><option value="five">Houses 1, 4, 7, 8, 12</option></select></label>
      <button className="primary-button" disabled={!asOf || busy || chartBusy} type="submit">{busy ? "Calculating your report..." : "Generate personal insights"}</button>
    </form>
    {chartBusy && <p className="insights-intro" role="status">Birth chart is being recalculated. Generate insights once it finishes.</p>}
    {busy && <p className="insights-intro" role="status">Checking natal patterns, Dasha transitions and Saturn sign changes, including retrograde returns...</p>}
    {error && <div className="error-banner" role="alert">{error}<button onClick={()=>void generate()} disabled={busy || chartBusy}>Retry</button></div>}
    {report && <div className="insights-report">
      <div className="insights-toolbar"><p>Reference: <strong>{date(report.reference, true)}</strong> ({report.timezone})<br />Range: {date(report.report_start)} to {date(report.report_end)}</p><div><button className="outline-button" onClick={()=>void copySummary()}>Copy summary</button><button className="outline-button" onClick={()=>window.print()}>Print / Save PDF</button></div></div>
      {notice && <p className="report-notice" role="status">{notice}</p>}
      <DoshaSummary patterns={report.patterns} />
      <YogaSummary yogas={report.patterns.yogas} />
      <Journey key={`${report.birth}-${report.reference}`} report={report} />
      <div className="insights-summary">
        <article><small>DASHA AT REFERENCE TIME</small><h3>{report.current_dasha.map(p=>p.lord).join(" / ") || "Outside Dasha coverage"}</h3><p>Mahadasha / Antardasha / Pratyantardasha. Fixed {report.year_days}-day year.</p></article>
        <article><small>SHANI SADE SATI</small><h3>{report.sade_sati.active ? `${report.sade_sati.phase} phase active` : "Not active"}</h3><p>Saturn in {report.sade_sati.saturn_sign}, house {report.sade_sati.house_from_moon} from natal Moon in {report.sade_sati.natal_moon_sign}.</p>{report.sade_sati.dhaiya_active && <p>Separate Dhaiya / Ashtama Shani sign condition: Saturn is in the fourth or eighth sign from the Moon.</p>}</article>
        <article><small>NATAL HOUSE PATTERNS</small><h3>Manglik: {report.patterns.manglik.status}</h3><p>Data and school-specific limits are explained below. A detected pattern is not a verdict about your life.</p></article>
      </div>
      <section className="insights-section" aria-labelledby="saturn-title"><div className="insights-section-heading"><h3 id="saturn-title">Sade Sati start, end &amp; phases</h3><span className="subtle-badge">SIDEREAL SATURN</span></div>
        {cycle ? <><div className="cycle-dates"><div><small>CURRENT / NEXT BROAD CYCLE START</small><strong>{cycle.start_complete ? date(cycle.start, true) : "Before the search window"}</strong></div><div><small>FINAL EXIT FOR THIS CYCLE</small><strong>{cycle.end_complete ? date(cycle.end, true) : "After the search window"}</strong></div></div>
        <p>A broad cycle can contain pauses when Saturn moves outside the three-sign band. The rows below show the actual active windows, including retrograde returns. Dates use {report.timezone}; search boundaries are refined to a {report.sade_sati.boundary_tolerance_seconds}-second bracket.</p>
        <div className="table-scroll"><table><thead><tr><th>Phase</th><th>Saturn sign</th><th>Start (inclusive)</th><th>End (exclusive)</th></tr></thead><tbody>{cycle.windows.map((w,i)=><tr key={i} className={Date.parse(w.start)<=Date.parse(report.reference) && Date.parse(report.reference)<Date.parse(w.end) ? "selected-row" : ""}><td>{w.phase}<small>{w.entry_motion} entry</small></td><td>{["Aries","Taurus","Gemini","Cancer","Leo","Virgo","Libra","Scorpio","Sagittarius","Capricorn","Aquarius","Pisces"][w.sign]}</td><td>{date(w.start,true)}</td><td>{date(w.end,true)}</td></tr>)}</tbody></table></div>
        {!report.sade_sati.active && report.sade_sati.next_active_window && <p>Next active window begins <strong>{date(report.sade_sati.next_active_window.start,true)}</strong> ({report.sade_sati.next_active_window.phase.toLowerCase()} phase).</p>}</> : <p>No complete upcoming cycle was identified inside the stated search window.</p>}
        <details><summary>Method and previous cycles</summary><p>{report.sade_sati.method}</p><p>Search: {date(report.sade_sati.search_start)} to {date(report.sade_sati.search_end)}. This is a transit calculation relative to the natal Moon; a cycle may begin before birth.</p>{report.sade_sati.cycles.map((c,i)=><p key={i}>{c.start_complete ? date(c.start) : "Before search start"} to {c.end_complete ? date(c.end) : "After search end"}</p>)}</details>
      </section>
      <section className="insights-section" aria-labelledby="outlook-title"><div className="insights-section-heading"><h3 id="outlook-title">Your eight-year timeline</h3><div className="segmented" aria-label="Timeline view"><button aria-pressed={tab==="review"} className={tab==="review" ? "active" : ""} onClick={()=>setTab("review")}>Past 5 years</button><button aria-pressed={tab==="outlook"} className={tab==="outlook" ? "active" : ""} onClick={()=>setTab("outlook")}>Next 3 years</button></div></div>
        <p>{tab === "review" ? "Use these traditional themes to reflect on your own records; the app does not claim these events happened." : "These are traditional planning themes, not promises of specific events."} Each interval runs between anniversaries of the reference date.</p>
        <div className="year-outlook-grid">{report.timeline.filter(y=>y.kind===tab).map(y=><article key={y.start} className="year-outlook"><div className="section-kicker">{date(y.start)} - {date(y.end)}</div><h4>{y.dominant_period || y.status}</h4>{y.coverage_note && <p className="report-notice">{y.coverage_note}</p>}{y.traditional_theme && <p>{y.traditional_theme}</p>}{y.constructive_focus && <p><strong>Constructive focus:</strong> {y.constructive_focus}</p>}{y.watchpoint && <p><strong>Watchpoint:</strong> {y.watchpoint}</p>}{y.sade_sati_windows.length ? <p><strong>Sade Sati:</strong> {y.sade_sati_windows.map(w=>`${w.phase}: ${date(w.start)} to ${date(w.end)}`).join("; ")}</p> : <p>No Sade Sati active window overlaps this interval after birth.</p>}<details><summary>Why this reading? See exact Dasha dates</summary><p>{y.evidence || y.status}</p>{y.segments.map((s,i)=><p key={i}>{s.mahadasha} / {s.antardasha}: {date(s.start,true)} to {date(s.end,true)}</p>)}</details></article>)}</div>
      </section>
      <section className="insights-section" aria-labelledby="patterns-title"><h3 id="patterns-title">Dosha checks &amp; supportive patterns</h3><p>{report.patterns.scope}</p><div className="pattern-grid">
        <article className="pattern-card"><h4>{report.patterns.manglik.name}</h4><span className="pattern-status">{report.patterns.manglik.status}</span><p>{report.patterns.manglik.rule} Checked houses: {report.patterns.manglik.matched_houses.join(", ")}.</p><dl className="placement-facts">{report.patterns.manglik.anchors.map(a=><div key={a.reference}><dt>From {a.reference}</dt><dd>Mars house {a.mars_house} - {a.matched ? "matches" : "does not match"}</dd></div>)}</dl><p>{report.patterns.manglik.limitation}</p>{report.patterns.manglik.anchors.some(a=>a.matched) ? <p><strong>Optional practice:</strong> {report.patterns.manglik.practice}</p> : <p>No Mars house pattern matched these references under the selected convention. No pattern-specific practice is suggested.</p>}</article>
        <article className="pattern-card"><h4>{report.patterns.kala_sarpa.name}</h4><span className="pattern-status">{report.patterns.kala_sarpa.status}</span><p>{report.patterns.kala_sarpa.rule}</p><p>{report.patterns.kala_sarpa.limitation}</p><details><summary>See each planet's arc</summary>{report.patterns.kala_sarpa.evidence.map(e=><p key={e.planet}><strong>{e.planet}:</strong> {e.arc} ({e.degrees_from_rahu.toFixed(4)} degrees from Rahu)</p>)}</details>{report.patterns.kala_sarpa.status === "Not detected" ? <p>The planets occupy both sides of the nodal axis. No Kala Sarpa practice is suggested.</p> : report.patterns.kala_sarpa.status === "Pattern detected" ? <p><strong>Optional practice:</strong> {report.patterns.kala_sarpa.practice}</p> : <p>A planet lies on a node boundary. The result is uncertain; no dosha-specific remedy is assigned.</p>}</article>
        <article className="pattern-card"><h4>{report.patterns.supportive_pattern.name}</h4><span className="pattern-status">{report.patterns.supportive_pattern.status}</span><p>{report.patterns.supportive_pattern.evidence}</p><p>{report.patterns.supportive_pattern.focus}</p><p>{report.patterns.supportive_pattern.limitation}</p>{report.patterns.sign_dignities.length>0 && <><h4>Sign-level dignities</h4>{report.patterns.sign_dignities.map(p=><p key={p.planet}>{p.planet} in {p.sign}: <strong>{p.status}</strong>.</p>)}</>}</article>
      </div></section>
      <section className="insights-section" aria-labelledby="effects-title"><h3 id="effects-title">Planetary nature, nakshatra &amp; effects</h3><p>Natural benefic/malefic labels are traditional shorthand. Functional nature depends on the complete chart and is not scored here; a challenging label does not mean a planet is always harmful.</p><div className="planet-insight-grid">{report.planets.map(p=><details className="planet-insight" key={p.name}><summary><strong>{p.name}</strong><span>{p.sign} - House {p.house}</span><span>{p.nakshatra}, pada {p.pada}</span></summary><div><p><strong>Natural classification:</strong> {p.nature}{p.moon_phase ? ` (${p.moon_phase})` : ""}.</p><p><strong>Nakshatra lord:</strong> {p.nakshatra_lord}. <strong>Sign lord:</strong> {p.sign_lord}.</p><p><strong>Calculated basis:</strong> {p.evidence}</p><p><strong>Traditional themes:</strong> {p.themes}. House emphasis: {p.house_topic}.</p><p><strong>Constructive focus:</strong> {p.constructive_focus}</p><p><strong>Watchpoint:</strong> {p.watchpoint}</p><p><strong>Optional practice:</strong> {p.optional_practice}</p></div></details>)}</div></section>
      <section className="insights-section" aria-labelledby="key-dates-title"><div className="insights-section-heading"><h3 id="key-dates-title">Key transition dates</h3><div className="segmented" aria-label="Event dates"><button aria-pressed={eventTab==="past"} className={eventTab==="past" ? "active" : ""} onClick={()=>setEventTab("past")}>Past</button><button aria-pressed={eventTab==="future"} className={eventTab==="future" ? "active" : ""} onClick={()=>setEventTab("future")}>Upcoming</button></div></div><p>These are calculated planetary and Dasha transitions, not predicted life events.</p><ol className="insight-events">{events.map((e,i)=><li key={i}><time dateTime={e.at}>{date(e.at,true)}</time><strong>{e.title}</strong><span>{e.kind}</span></li>)}</ol>{!events.length && <p>No transitions in this part of the report window.</p>}</section>
      <section className="insights-section" aria-labelledby="practices-title"><h3 id="practices-title">Optional practices for your active periods</h3><p>{report.remedy_note}</p>{report.remedies.map(r=><p key={r.planet}><strong>{r.planet}:</strong> {r.practice}</p>)}{!report.remedies.length && <p>No current Dasha or matched-pattern practices selected. The planet cards offer general reflective practices.</p>}</section>
      <details className="insights-method"><summary>Sources, conventions &amp; limits</summary><p>{report.interpretation_note}</p><p>Vimshottari uses a {report.year_days}-day year. Interpretations use D1 placements with {report.ayanamsa} ayanamsa and {report.nodes} nodes; selecting another displayed varga does not change this natal report. Times are start-inclusive and end-exclusive. Small birth-time errors and different conventions can change results.</p><ul>{report.sources.map(s=><li key={s.url}><a href={s.url} target="_blank" rel="noreferrer">{s.title}</a></li>)}</ul></details>
    </div>}
  </section>);
}
