"use client";

import { useEffect, useRef, useState } from "react";
import { useLanguage } from "./language";
import { PublicHeader } from "./public-header";
import { PlacePicker } from "./place-picker";
import seed from "../lib/default-place.json";
import type { GeoPlace } from "../lib/types";
import { localDate, type DailyReport } from "../lib/daily";

const initial = {country:seed.country_code,place:seed.name,latitude:String(seed.latitude),longitude:String(seed.longitude),timezone:seed.timezone,date:"",time:"12:00",ayanamsa:"lahiri",nodes:"mean",fold:""};

export function DailyDashboard() {
  const { language, t, localize, locale, formInvalid, clearValidity } = useLanguage();
  const [form,setForm] = useState(initial), [selected,setSelected] = useState<GeoPlace|null>(seed), [manual,setManual] = useState(false);
  const [report,setReport] = useState<DailyReport|null>(null), [busy,setBusy] = useState(false), [error,setError] = useState("");
  const [reportPlace,setReportPlace] = useState(seed.name);
  const controller=useRef<AbortController|null>(null);
  function clear() {controller.current?.abort();setReport(null);setBusy(false);setError("");}
  function update(key:keyof typeof initial,value:string) {clear();setForm(prev=>({...prev,[key]:value}));}
  const ready=Boolean(form.date && form.time && form.country && form.place.trim() && form.latitude.trim() && form.longitude.trim() && form.timezone.trim() && (manual || selected?.country_code===form.country));
  async function calculate(values:typeof initial) {
    controller.current?.abort();const abort=new AbortController();controller.current=abort;setBusy(true);setError("");setReport(null);
    try {
      const response=await fetch("/api/daily",{method:"POST",headers:{"Content-Type":"application/json"},signal:abort.signal,body:JSON.stringify({local_datetime:`${values.date}T${values.time}:00`,latitude:Number(values.latitude),longitude:Number(values.longitude),timezone:values.timezone,ayanamsa:values.ayanamsa,nodes:values.nodes,fold:values.fold===""?null:Number(values.fold)})});
      const data=await response.json();
      if(!response.ok)throw new Error(data.error?.details?.map((e:{message:string})=>e.message).join("; ")||data.error?.message||"Calculation failed");
      if(!abort.signal.aborted){setReport(data);setReportPlace(values.place);}
    } catch(e) {if(!abort.signal.aborted)setError(e instanceof Error?e.message:"Calculation failed");}
    finally {if(!abort.signal.aborted)setBusy(false);}
  }
  useEffect(()=>{const values={...initial,date:localDate(new Date(),initial.timezone)};setForm(values);void calculate(values);return()=>controller.current?.abort();},[]);
  const field=(key:keyof typeof initial)=>({value:form[key],onChange:(e:React.ChangeEvent<HTMLInputElement|HTMLSelectElement>)=>update(key,e.target.value)});
  const stamp=(value:string|null)=>value?new Intl.DateTimeFormat(locale,{timeZone:report?.timezone||form.timezone,year:"numeric",month:"short",day:"2-digit",hour:"2-digit",minute:"2-digit",hourCycle:"h23",timeZoneName:"shortOffset"}).format(new Date(value)).replace("GMT",t("GMT")):t("Unavailable");
  return localize(<main className="daily-shell">
    <PublicHeader />
    <section className="panel daily-intro"><div className="section-kicker">YOUR LOCAL SKY</div><h1>Daily Panchang &amp; planetary state</h1><p>Choose a place and local date for Rahu Kalam and Panchang. Planetary positions use the selected local time; Panchang uses sunrise when available.</p></section>
    {report&&<nav className="daily-jump" aria-label="Daily sections"><a href="#daily-times">Rahu Kalam</a><a href="#daily-panchang">Five Panchang elements</a><a href="#daily-planets">Planetary positions</a><a href="#daily-settings">Change place or date</a></nav>}
    <section className="panel daily-form" id="daily-settings"><h2>Place, date and calculation settings</h2>
      <form onInvalidCapture={formInvalid} onInputCapture={clearValidity} onSubmit={e=>{e.preventDefault();if(ready)void calculate(form);}}>
        <PlacePicker purpose="daily" country={form.country} query={form.place} selected={selected} manual={manual}
          onCountry={country=>{clear();setSelected(null);setForm(prev=>({...prev,country,place:"",latitude:"",longitude:"",timezone:"",fold:""}));}}
          onQuery={place=>{clear();setSelected(null);setForm(prev=>manual?{...prev,place}:{...prev,place,latitude:"",longitude:"",timezone:"",fold:""});}}
          onSelect={place=>{if(place.country_code!==form.country)return;clear();setSelected(place);setForm(prev=>({...prev,place:place.name,latitude:String(place.latitude),longitude:String(place.longitude),timezone:place.timezone,fold:""}));}}
          onManual={value=>{clear();setManual(value);setSelected(null);if(!value)setForm(prev=>({...prev,place:"",latitude:"",longitude:"",timezone:"",fold:""}));}} />
        <div className="daily-fields daily-core-fields">
          <label>Local date<input type="date" required min="1201-01-01" max="2398-12-31" {...field("date")} /></label>
          <label>Planetary snapshot time<input type="time" required {...field("time")} /></label>
        </div>
        <details className="daily-advanced" open={manual?true:undefined}><summary>Coordinates and calculation options</summary><div className="daily-fields">
          <label>Latitude<input type="number" step="any" required min="-89.999999" max="89.999999" readOnly={!manual} {...field("latitude")} /></label>
          <label>Longitude<input type="number" step="any" required min="-180" max="180" readOnly={!manual} {...field("longitude")} /></label>
          <label>IANA timezone<input required readOnly={!manual} {...field("timezone")} translate="no" /></label>
          <label>Ayanamsa<select {...field("ayanamsa")}><option value="lahiri">Lahiri</option><option value="raman">Raman</option><option value="krishnamurti">Krishnamurti</option></select></label>
          <label>Lunar nodes<select {...field("nodes")}><option value="mean">Mean nodes</option><option value="true">True nodes</option></select></label>
          <label>DST overlap<select {...field("fold")}><option value="">Ask if ambiguous</option><option value="0">Earlier occurrence</option><option value="1">Later occurrence</option></select></label>
        </div>
        </details>
        <button className="primary-button" type="submit" disabled={!ready||busy}>{busy?"Calculating daily sky...":"Show daily Panchang"}</button>
      </form>
      {busy&&<p role="status">Calculating daily sky...</p>}{error&&<div className="error-banner" role="alert">{error}</div>}
    </section>
    {report&&<>
      <section className="panel daily-results" id="daily-times"><h2>Rahu Kalam &amp; daylight</h2><p><strong translate="no">{language==="hi"&&selected?.name_hi?selected.name_hi:reportPlace}</strong> · {report.weekday} · <span translate="no">{report.timezone}</span></p>
        <div className="daily-cards"><article><h3>Sunrise</h3><p>{stamp(report.sunrise)}</p></article><article><h3>Sunset</h3><p>{stamp(report.sunset)}</p></article><article className="rahu-card"><h3>Rahu Kalam</h3>{report.rahu_kalam?<><p>{stamp(report.rahu_kalam.start)} — {stamp(report.rahu_kalam.end)}</p><small>Daytime eighth: {report.rahu_kalam.part}</small></>:<p>No usable local sunrise-to-sunset interval. Rahu Kalam is unavailable for this date and place.</p>}</article></div>
        <p>Rahu Kalam is a traditional timing convention, not evidence that an activity is unsafe or will fail.</p>
      </section>
      <section className="panel daily-results" id="daily-panchang"><h2>Five Panchang elements</h2><p>Calculation basis: {report.panchang_basis} · {stamp(report.panchang_at)}</p><div className="daily-cards"><article><h3>Vara / weekday</h3><p>{report.weekday}</p></article>{(["tithi","nakshatra","yoga","karana"] as const).map(key=><article key={key}><h3>{t(({tithi:"Tithi",nakshatra:"Nakshatra",yoga:"Nitya Yoga",karana:"Karana"})[key])}</h3><p>{report.panchang[key].paksha} {report.panchang[key].name}</p><small>Ends at: {stamp(report.panchang[key].ends_at)}</small></article>)}</div><p>End times are the next change after the calculation basis and may fall on the next date. Nitya Yoga is a daily Sun-Moon angle, distinct from natal yogas.</p></section>
      <section className="panel daily-results" id="daily-planets"><h2>Planetary state at selected time</h2><p>{stamp(report.instant)} · {report.ayanamsa} · {report.nodes}</p><div className="daily-table"><table><thead><tr><th>Planet</th><th>Sign</th><th>Degrees in sign</th><th>Nakshatra</th><th>Pada</th><th>Motion</th><th>Speed (degrees/day)</th><th>Sign dignity</th></tr></thead><tbody>{report.planets.map(p=><tr key={p.name}><th scope="row">{p.name}</th><td>{p.sign}</td><td>{new Intl.NumberFormat(locale,{maximumFractionDigits:4}).format(p.degrees_in_sign)}°</td><td>{p.nakshatra}</td><td>{p.pada}</td><td>{p.motion}</td><td>{new Intl.NumberFormat(locale,{maximumFractionDigits:4}).format(p.daily_speed)}</td><td>{p.dignity}</td></tr>)}</tbody></table></div></section>
      <section className="panel daily-results"><details><summary>Daily calculation method &amp; sources</summary><p>{report.sunrise_method}</p><p>Flat sea-level horizon; local terrain and weather are not modelled. Timings can differ from almanacs using atmospheric refraction, elevation or another ayanamsa. Festival and fasting rules are not calculated.</p><p>Rahu Kalam divides sunrise-to-sunset into eight equal parts. Monday through Sunday use parts 2, 7, 5, 6, 4, 3 and 8.</p><p>Tithi uses Moon minus Sun in 12-degree parts; karana uses 6-degree parts. Nakshatra uses the sidereal Moon; Nitya Yoga uses the sidereal Sun-Moon sum in 27 equal parts.</p><p>Planetary dignity is a limited sign-level classification, not a health, luck or strength score.</p><ul>{report.sources.map((url,i)=><li key={url}><a href={url} target="_blank" rel="noreferrer">{["Swiss Ephemeris documentation","Rashtriya Panchanga explanation","Rahu Kalam convention"][i]}</a></li>)}</ul></details></section>
    </>}
  </main>);
}
