"use client";

import { useLanguage } from "../components/language";

import { FormEvent, useEffect, useRef, useState } from "react";
import { PlacePicker } from "../components/place-picker";
import defaultPlace from "../lib/default-place.json";
import { Brand } from "../components/brand";
import { SiteLinks } from "../components/site-links";
import { InsightsPanel } from "../components/insights";
import { DashaPanel } from "../components/dasha";
import { PlanetDetails } from "../components/planet-details";
import { KundaliChart } from "../components/chart";
import type { BirthRequest, GeoPlace, Positions } from "../lib/types";

const signs = ["Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo", "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces"];
const glyphs: Record<string, string> = { Sun: "☉", Moon: "☽", Mars: "♂", Mercury: "☿", Jupiter: "♃", Venus: "♀", Saturn: "♄", Rahu: "☊", Ketu: "☋" };
const initial = { name: "", date: "1990-01-01", time: "12:00", country: defaultPlace.country_code, place: defaultPlace.name, latitude: String(defaultPlace.latitude), longitude: String(defaultPlace.longitude), timezone: defaultPlace.timezone, ayanamsa: "lahiri", nodes: "mean", fold: "" };
function angle(degrees: number) { const total = Math.round((degrees % 30) * 3600); return `${Math.floor(total / 3600)}° ${Math.floor(total % 3600 / 60)}′ ${total % 60}″`; }

export default function Dashboard() {
  const { language, setLanguage, t, localize, formInvalid, clearValidity } = useLanguage();
  const [form, setForm] = useState(initial);
  const [selectedPlace, setSelectedPlace] = useState<GeoPlace | null>(defaultPlace);
  const [manualLocation, setManualLocation] = useState(false);
  const [result, setResult] = useState<Positions | null>(null);
  const [calculatedRequest, setCalculatedRequest] = useState<BirthRequest | null>(null);
  const [chartNameIsCustom, setChartNameIsCustom] = useState(false);
  const [chartName, setChartName] = useState("Example birth chart");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState<string | null>("Moon");
  const [division, setDivision] = useState(1);
  const [south, setSouth] = useState(false);
  const hindi = language === "hi";
  const controller = useRef<AbortController | null>(null);
  const text = (en: string, _hi: string) => t(en);
  const field = (key: keyof typeof initial) => ({ value: form[key], onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setForm(prev => ({ ...prev, [key]: e.target.value })) });

  const locationReady = Boolean(form.country && form.place.trim() && form.latitude.trim() && form.longitude.trim() && form.timezone.trim() && Number.isFinite(Number(form.latitude)) && Number(form.latitude) > -90 && Number(form.latitude) < 90 && Number.isFinite(Number(form.longitude)) && Number(form.longitude) >= -180 && Number(form.longitude) <= 180 && (manualLocation || selectedPlace?.country_code === form.country));
  function changeCountry(country: string) { setSelectedPlace(null); setForm(prev=>({...prev,country,place:"",latitude:"",longitude:"",timezone:"",fold:""})); }
  function changePlaceQuery(place: string) { setSelectedPlace(null); setForm(prev=>manualLocation ? {...prev,place} : {...prev,place,latitude:"",longitude:"",timezone:"",fold:""}); }
  function choosePlace(place: GeoPlace) { if(place.country_code!==form.country)return;setSelectedPlace(place);setForm(prev=>({...prev,place:place.name,latitude:String(place.latitude),longitude:String(place.longitude),timezone:place.timezone,fold:""})); }
  function changeLocationMode(manual: boolean) { setManualLocation(manual);setSelectedPlace(null);if(!manual)setForm(prev=>({...prev,place:"",latitude:"",longitude:"",timezone:"",fold:""})); }

  async function calculate(values: typeof initial, current = false) {
    if (!locationReady || !values.latitude.trim() || !values.longitude.trim() || !values.timezone.trim()) { setError("Select a place or enter complete manual coordinates."); return; }
    controller.current?.abort();
    const abort = new AbortController(); controller.current = abort;
    setBusy(true); setError("");
    try {
      const payload: BirthRequest = { local_datetime: `${values.date}T${values.time}:00`, timezone: values.timezone, latitude: Number(values.latitude), longitude: Number(values.longitude), ayanamsa: values.ayanamsa, nodes: values.nodes, fold: values.fold === "" ? null : Number(values.fold) };
      const response = await fetch("/api/positions", { method: "POST", headers: { "Content-Type": "application/json" }, signal: abort.signal,
        body: JSON.stringify(payload) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error?.details?.map((d: { message: string }) => d.message).join("; ") || data.error?.message || "Calculation failed");
      setResult(data); setChartNameIsCustom(!current && Boolean(values.name.trim())); setCalculatedRequest(payload); setSelected("Moon"); setChartName(current ? "Current sky · " + values.place : values.name.trim() || (values.date === initial.date && values.time === initial.time && values.latitude === initial.latitude && values.longitude === initial.longitude && values.timezone === initial.timezone ? "Example birth chart" : "Birth chart"));
    } catch (e) { if (!abort.signal.aborted) setError(e instanceof Error ? e.message : "Unable to calculate chart"); }
    finally { if (!abort.signal.aborted) setBusy(false); }
  }
  useEffect(() => { void calculate(initial); return () => controller.current?.abort(); }, []);
  function submit(e: FormEvent) { e.preventDefault(); void calculate(form); }
  function currentSky() {
    const now = new Date();
    const utc = now.toISOString();
    void calculate({ ...form, date: utc.slice(0, 10), time: utc.slice(11, 16), timezone: "UTC", fold: "" }, true);
  }
  const chart = result?.charts?.find(c => c.division === division);
  const chartPlanets = chart?.planets.map(p => ({ ...result!.planets.find(n => n.name === p.name)!, ...p })) ?? (division === 1 ? result?.planets : undefined);
  const chartAscendant = chart?.ascendant_longitude ?? (division === 1 ? result?.ascendant_longitude : undefined);
  const active = chartPlanets?.find(p => p.name === selected) ?? chartPlanets?.find(p => p.name === "Moon") ?? chartPlanets?.[0];
  const natalActive = result?.planets.find(p => p.name === active?.name);
  const moon = result?.planets.find(p => p.name === "Moon");
  const asc = result ? signs[Math.floor(result.ascendant_longitude / 30)] : "—";

  return localize(<div className="app-shell">
    <aside className="sidebar"><Brand /><div className="workspace-label">YOUR WORKSPACE</div><nav><a className="nav-active" href="#overview"><span>◈</span>{text("Birth chart", "जन्म कुंडली")}<span className="nav-dot" /></a><a href="/daily"><span>+</span>Daily Panchang</a><a href="#insights"><span>I</span>Personal insights</a><a href="#dasha"><span>D</span>Dasha periods</a><a href="#planetary"><span>☉</span>{text("Planetary positions", "ग्रह स्थिति")}</a><button onClick={currentSky} disabled={busy || !locationReady}><span>↗</span>{text("Current sky", "वर्तमान आकाश")}</button><a href="#birth-details"><span>⚙</span>{text("Calculation settings", "गणना सेटिंग")}</a><SiteLinks sidebar /></nav><div className="sidebar-bottom"><div className="orbit-mark">☼</div><h3>A little perspective,<br />written in the stars.</h3><p>Explore the sky. Discover the traditions. Stay curious.</p><div className="sidebar-foot"><span className="status-dot" /> SWISS EPHEMERIS ENGINE</div></div></aside>
    <div className="main-shell"><header className="topbar"><Brand mobile /><span className="workspace-breadcrumb">{text("Your workspace", "आपका कार्यक्षेत्र")} <b>/</b> {text("Birth chart", "जन्म कुंडली")}</span><div><a className="domain-link" href="/">grahaved.com</a><button className="language" aria-label={hindi ? "Switch to English" : "Switch to Hindi"} onClick={() => setLanguage(hindi ? "en" : "hi")}>{hindi ? t("Language: English") : "Language: English"}</button><span className="avatar">ॐ</span></div></header>
    <nav className="mobile-navigation" aria-label="Dashboard sections"><a href="/daily">Daily Panchang</a><a href="#overview">Birth chart</a><a href="#planetary">Planetary positions</a><a href="#dasha">Dasha periods</a><a href="#insights">Personal insights</a></nav><div className="mobile-education"><SiteLinks /></div>
    <main id="overview"><div className="page-heading"><div><div className="eyebrow">THE SKY AT YOUR FIRST BREATH</div><h1>{text("Your celestial blueprint", "आपकी जन्म कुंडली")}</h1><p>{text("A moment in time. A unique view of the cosmos.", "समय का एक पल। ब्रह्मांड का एक अनूठा दृश्य।")}</p></div><button className="outline-button" onClick={() => window.print()} disabled={!result}>↧ {text("Print / Save PDF", "प्रिंट / PDF")}</button></div>
    <div className="dashboard-grid"><section className="panel birth-panel" id="birth-details"><div className="panel-heading"><div className="panel-icon">✧</div><div><h2>{text("Birth details", "जन्म विवरण")}</h2><p>{text("Begin with your moment", "अपने जन्म पल से शुरू करें")}</p></div></div><form onInvalidCapture={formInvalid} onInputCapture={clearValidity} onSubmit={submit}>
      <label>{text("Full name", "पूरा नाम")}<input autoComplete="name" placeholder="Your name (optional)" maxLength={100} {...field("name")} /></label>
      <div className="form-row"><label>{text("Date of birth", "जन्म तिथि")}<input type="date" required min="1200-01-01" max="2399-12-31" {...field("date")} /></label><label>{text("Birth time", "जन्म समय")}<input type="time" required {...field("time")} /></label></div>
      <PlacePicker country={form.country} query={form.place} selected={selectedPlace} manual={manualLocation} onCountry={changeCountry} onQuery={changePlaceQuery} onSelect={choosePlace} onManual={changeLocationMode} />
      <div className="form-row"><label>{text("Latitude", "अक्षांश")}<input required type="number" readOnly={!manualLocation} step="any" min="-89.999999" max="89.999999" {...field("latitude")} /></label><label>{text("Longitude", "देशांतर")}<input required type="number" readOnly={!manualLocation} step="any" min="-180" max="180" {...field("longitude")} /></label></div>
      <label>{text("Time zone", "समय क्षेत्र")}<input required readOnly={!manualLocation} list="timezones" {...field("timezone")} /><datalist id="timezones">{["Asia/Kolkata", "America/New_York", "Europe/London", "Asia/Dubai", "Asia/Singapore", "Australia/Sydney", "UTC"].map(zone => <option key={zone} value={zone} />)}</datalist></label>
      {calculatedRequest && locationReady && (Number(form.latitude)!==calculatedRequest.latitude || Number(form.longitude)!==calculatedRequest.longitude || form.timezone!==calculatedRequest.timezone) && <p className="location-updated-note" role="status">Location updated. Generate the chart to apply this location.</p>}
      <div className="form-divider" /><div className="form-row"><label>{text("Ayanamsa", "अयनांश")}<select {...field("ayanamsa")}><option value="lahiri">Lahiri</option><option value="raman">Raman</option><option value="krishnamurti">Krishnamurti</option></select></label><label>{text("Lunar nodes", "चंद्र नोड")}<select {...field("nodes")}><option value="mean">Mean</option><option value="true">True</option></select></label></div>
      <details><summary>Daylight saving time options</summary><label>Repeated local time<select {...field("fold")}><option value="">Ask if ambiguous</option><option value="0">Earlier occurrence</option><option value="1">Later occurrence</option></select></label></details>
      <button className="primary-button" type="submit" disabled={busy || !locationReady}>{busy ? text("Calculating…", "गणना जारी…") : text("Generate birth chart", "कुंडली बनाएँ")} <span>→</span></button><p className="privacy-note">◇ Birth details are not saved to a database.</p>
    </form></section>
    <div className="results" aria-busy={busy} aria-live="polite">{error && <div className="error-banner" role="alert">{error}<button onClick={() => calculate(form)}>Retry</button></div>}
      <div className="summary-grid">{[{ label: text("NATAL ASCENDANT", "लग्न"), value: asc, detail: result ? angle(result.ascendant_longitude) : "Awaiting calculation", icon: "↗" }, { label: text("NATAL MOON SIGN", "चंद्र राशि"), value: moon?.sign || "—", detail: moon ? `${moon.nakshatra} · Pada ${moon.pada}` : "Your inner landscape", icon: "☽" }, { label: text("AYANAMSA", "अयनांश"), value: result ? result.ayanamsa[0].toUpperCase() + result.ayanamsa.slice(1) : "—", detail: result ? `${result.ayanamsa_degrees.toFixed(4)}° · Sidereal zodiac` : "Sidereal zodiac", icon: "✧" }].map(item => <div className="summary-card" key={item.label}><span className="summary-icon">{item.icon}</span><small>{item.label}</small><h3>{item.value}</h3><p>{item.detail}</p></div>)}</div>
      <section className="panel chart-panel"><div className="chart-heading"><div><div className="section-kicker">D{division} · {chart?.name.toUpperCase() || "RASHI"} CHART</div><h2 translate={chartNameIsCustom ? "no" : undefined}>{chartName}</h2></div><div className="segmented"><button className={!south ? "active" : ""} onClick={() => setSouth(false)}>North Indian</button><button className={south ? "active" : ""} onClick={() => setSouth(true)}>South Indian</button></div></div>
        <div className="division-controls"><label>Divisional chart<select value={division} onChange={e => setDivision(Number(e.target.value))}>{["Rashi", "Hora", "Drekkana", "Chaturthamsa", "Panchamsa", "Shashthamsa", "Saptamsa", "Ashtamsa", "Navamsa", "Dasamsa", "Rudramsa", "Dwadasamsa"].map((name, i) => <option key={i} value={i + 1}>D{i + 1} - {name}</option>)}</select></label><p>{chart?.method}<br />{chart ? `D${division} ascendant: ${chart.ascendant_sign} ${angle(chart.ascendant_longitude)}. ` : ""}{division > 1 ? "Divisional degrees are mapped positions. Exact birth time matters near division boundaries." : "Natal sidereal positions."}</p></div>
        <p className="chart-scroll-hint">Swipe the chart sideways to see all 12 houses. Labels stay large for easier reading.</p>
        <div className="chart-content"><div className="chart-area" tabIndex={0} role="region" aria-label="Scrollable chart">{chartPlanets && chartAscendant !== undefined ? <KundaliChart planets={chartPlanets} ascendant={chartAscendant} chartLabel={`D${division} ${chart?.name || "Rashi"}`} south={south} selected={selected} onSelect={setSelected} /> : <div className="empty-chart"><span>✺</span><p>{busy ? "Mapping your sky…" : "Your chart will appear here"}</p></div>}</div>{active && natalActive && chartAscendant !== undefined && result ? <PlanetDetails planet={active} natal={natalActive} planets={chartPlanets!} division={division} chartName={chart?.name || "Rashi"} ascendant={chartAscendant} result={result} onSelect={setSelected} /> : <div className="chart-notes"><h3>Planet details</h3><p>{busy ? "Calculating planetary placements..." : "Generate a chart to view planetary placements."}</p></div>}</div><div className="chart-footer"><span><i className="status-dot" /> {result ? `${result.engine.name} ${result.engine.version}` : "Swiss Ephemeris"}</span><span>Click a planet to explore ↗</span></div>
        <p className="chart-legend">Planet labels: Su Sun, Mo Moon, Ma Mars, Me Mercury, Ju Jupiter, Ve Venus, Sa Saturn, Ra Rahu, Ke Ketu. Motion details appear in the table below.</p>
      </section></div></div>
    <section className="panel planets-panel" id="planetary"><div className="table-heading"><div><div className="section-kicker">A CLOSER LOOK</div><h2>{text("Planetary positions", "ग्रह स्थिति")} - D{division}</h2></div><span className="subtle-badge">9 GRAHAS · {result?.nodes === "true" ? "TRUE" : "MEAN"} NODES</span></div><div className="table-scroll"><table><thead><tr>{["Planet", `D${division} sign & degree`, "Natal nakshatra", `D${division} house`, "Natal motion", "Sign dignity"].map(h => <th key={h}>{h}</th>)}</tr></thead><tbody>{chartPlanets?.map(p => <tr key={p.name} className={selected === p.name ? "selected-row" : ""}><td><button className="planet-name" onClick={() => setSelected(p.name)}><span>{glyphs[p.name]}</span>{p.name}</button></td><td><strong>{p.sign}</strong><small>{angle(p.degrees_in_sign)}</small></td><td>{p.nakshatra}<small>Pada {p.pada}</small></td><td><span className="house-pill">{p.house}</span></td><td><span className={`motion ${p.motion}`}>{p.motion === "retrograde" ? "℞ Retrograde" : "↗ Direct"}</span><small>{p.daily_speed.toFixed(4)}° / day</small></td><td><span className={`dignity ${p.dignity}`}>{p.dignity.replaceAll("_", " ")}</span></td></tr>) || <tr><td colSpan={6} className="table-empty">{busy ? "Calculating planetary positions…" : "Generate a chart to see planetary positions."}</td></tr>}</tbody></table></div></section>
    {result?.dasha && <DashaPanel key={result.utc + result.dasha.birth_nakshatra + result.ayanamsa} dasha={result.dasha} timezone={result.timezone} />}
    {calculatedRequest && <InsightsPanel key={JSON.stringify(calculatedRequest)} birthRequest={calculatedRequest} chartLabel={chartName} customChartLabel={chartNameIsCustom} chartBusy={busy} />}
    <footer className="page-footer"><div className="footer-identity"><Brand compact /><span>Vedic wisdom. A clearer view of your sky.</span></div><p>Astronomical positions are calculated. Astrological classifications reflect traditional beliefs, not scientific predictions.</p></footer>
    </main></div>
  </div>);
}
