"use client";

import { useEffect, useMemo, useState } from "react";
import { useLanguage } from "./language";
import countryCatalog from "../lib/countries.json";
import type { GeoPlace, PlaceCountry } from "../lib/types";

export function PlacePicker({country, query, selected, manual, onCountry, onQuery, onSelect, onManual, purpose = "birth"}: {
  country: string; query: string; selected: GeoPlace | null; manual: boolean;
  onCountry: (country: string) => void; onQuery: (query: string) => void;
  onSelect: (place: GeoPlace) => void; onManual: (manual: boolean) => void;
  purpose?: "birth" | "daily";
}) {
  const {language, localize, t} = useLanguage();
  const [localizedNames, setLocalizedNames] = useState(false);
  const [countries, setCountries] = useState<PlaceCountry[]>(countryCatalog);
  const [countryError, setCountryError] = useState("");
  const [reload, setReload] = useState(0);
  const [results, setResults] = useState<GeoPlace[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const countryNames = useMemo(()=>new Intl.DisplayNames([language === "hi" ? "hi" : "en"],{type:"region"}),[language]);
  const countryName = (code: string) => (localizedNames ? countryNames.of(code) : undefined) || countries.find(c=>c.code===code)?.name || code;
  const placeName = (place: GeoPlace) => language === "hi" && place.name_hi ? place.name_hi : place.name;
  const regionName = (value: string) => language === "hi" ? t(value) : value;
  const regionLabel = (place: GeoPlace) => [place.district,place.region].filter((name,index,all)=>name && all.indexOf(name)===index && name!==place.name).map(regionName).join(", ");
  // Initial markup uses the same source names/order on Node and the browser.
  // ICU region names and collation can differ across those two runtimes.
  const options = [...countries].sort((a,b)=>localizedNames ? countryName(a.code).localeCompare(countryName(b.code),language) : a.name < b.name ? -1 : a.name > b.name ? 1 : 0);
  useEffect(()=>setLocalizedNames(true),[]);
  useEffect(()=>{
    const abort=new AbortController();setCountryError("");
    fetch("/api/places/countries",{signal:abort.signal}).then(async response=>{const data=await response.json();if(!response.ok)throw new Error(data.error?.message || "Unable to load countries");if(!abort.signal.aborted)setCountries(data.countries);}).catch(e=>{if(!abort.signal.aborted)setCountryError("Country list could not refresh. The bundled list is available.");});
    return ()=>abort.abort();
  },[reload]);
  useEffect(()=>{
    setResults([]);setError("");setBusy(false);
    if(manual || selected || !country || query.trim().length<2)return;
    const abort=new AbortController();setBusy(true);
    const timer=setTimeout(async()=>{
      try {
        const params=new URLSearchParams({country,q:query.trim()});
        const response=await fetch(`/api/places/search?${params}`,{signal:abort.signal});
        const data=await response.json();if(!response.ok)throw new Error(data.error?.message || "Unable to search places");
        if(!abort.signal.aborted){setResults(data.results);setActive(0);setOpen(true);}
      } catch(e) {if(!abort.signal.aborted)setError(e instanceof Error ? e.message : "Unable to search places");}
      finally {if(!abort.signal.aborted)setBusy(false);}
    },350);
    return ()=>{clearTimeout(timer);abort.abort();};
  },[country,query,manual,selected,reload]);
  function choose(place: GeoPlace){if(place.country_code!==country)return;setOpen(false);setResults([]);onSelect(place);}
  return localize(<div className="location-picker">
    <label>Country / territory<select required value={country} onChange={e=>{setOpen(false);setResults([]);onCountry(e.target.value);}} aria-label={purpose === "daily" ? "Country" : "Birth country"}><option value="">Select a country</option>{country && !countries.some(c=>c.code===country) && <option value={country} translate="no">{countryName(country)}</option>}{options.map(c=><option key={c.code} value={c.code} translate="no">{countryName(c.code)}</option>)}</select></label>
    {countryError && <p className="location-error" role="alert">{countryError} <button type="button" onClick={()=>setReload(r=>r+1)}>Retry</button></p>}
    <div className="place-combobox"><label>{purpose === "daily" ? "Place" : "Birthplace"}<input required value={selected && !manual ? placeName(selected) : query} placeholder={manual ? "Enter the place name" : "Type a city or town"} disabled={!country} role={manual ? undefined : "combobox"} aria-label={purpose === "daily" ? "Place search" : "Birthplace search"} aria-autocomplete={manual ? undefined : "list"} aria-expanded={manual ? undefined : open && results.length>0} aria-controls={manual ? undefined : "birth-place-results"} aria-activedescendant={open && results[active] ? `place-${results[active].id}` : undefined} aria-describedby="place-search-hint" autoComplete="off" onFocus={()=>{if(results.length)setOpen(true);}} onBlur={()=>setOpen(false)} onChange={e=>{setResults([]);setOpen(true);setError("");onQuery(e.target.value);}} onKeyDown={e=>{
      if(manual)return;
      if(e.key==="ArrowDown" && results.length){e.preventDefault();setOpen(true);setActive(i=>open ? (i+1)%results.length : 0);}
      else if(e.key==="ArrowUp" && results.length){e.preventDefault();setOpen(true);setActive(i=>(i-1+results.length)%results.length);}
      else if(e.key==="Escape"){e.preventDefault();setOpen(false);}
      else if(e.key==="Enter" && !selected){e.preventDefault();if(open && results[active])choose(results[active]);}
    }} /></label>
    {open && results.length>0 && !manual && <ul className="place-results" id="birth-place-results" role="listbox" aria-label="Matching places">{results.map((p,i)=><li role="presentation" key={p.id}><button type="button" tabIndex={-1} id={`place-${p.id}`} role="option" aria-selected={active===i} onMouseDown={e=>e.preventDefault()} onMouseEnter={()=>setActive(i)} onClick={()=>choose(p)}><strong translate="no">{placeName(p)}</strong><span translate="no">{regionLabel(p)}</span><small translate="no">{countryName(p.country_code)}</small></button></li>)}</ul>}
    </div>
    <div className="location-feedback" id="place-search-hint" aria-live="polite">
      {manual ? <p>Manual mode: enter and verify latitude, longitude and time zone below.</p> : selected ? <><p className="location-confirmed">Place selected. Coordinates and time zone are filled automatically.</p><p translate="no">{[placeName(selected),regionLabel(selected),countryName(country)].filter((name,index,all)=>name && all.indexOf(name)===index).join(", ")}</p><p>City-center coordinates are used. Choose manual mode for an exact street or hospital location.</p></> : busy ? <p>Searching places...</p> : error ? <p className="location-error" role="alert">{error} <button type="button" onClick={()=>setReload(r=>r+1)}>Retry</button></p> : !country ? <p>Select a country first.</p> : query.trim().length<2 ? <p>Enter at least two characters, then select a matching place.</p> : results.length===0 ? <p>No matching places found in this country. Try another spelling or enter coordinates manually.</p> : <p>Select the correct place and region from the results.</p>}
    </div>
    <button type="button" className="location-mode-button" aria-pressed={manual} onClick={()=>{setOpen(false);setResults([]);onManual(!manual);}}>{manual ? "Use place search" : "Enter coordinates manually"}</button>
    <p className="location-attribution">Place data: <a href="https://www.geonames.org/" target="_blank" rel="noreferrer">GeoNames</a> · <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">Attribution license</a></p>
  </div>);
}
