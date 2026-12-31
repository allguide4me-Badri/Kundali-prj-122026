"use client";
import { useState } from "react";
import { useLanguage } from "./language";
import { PublicHeader } from "./public-header";
import { HOUSES, HOUSE_GROUPS, LESSONS, LEARNING_SOURCES, PLANET_STUDY, PLANET_THEMES, SIGNS, housePlacement } from "../lib/learning";

export function HouseExplorer() {
  const {language,localize,t}=useLanguage();
  const [ascendant,setAscendant]=useState(0),[house,setHouse]=useState(1);
  const detail=HOUSES[house-1],placement=housePlacement(ascendant,house);
  return localize(<section className="learning-widget" aria-labelledby="house-explorer-title"><h2 id="house-explorer-title">Explore houses and their lords</h2><p>This is a teaching example, not your personal birth chart. Change the ascendant to see the house sign and lord change.</p><label>Example ascendant<select value={ascendant} onChange={e=>setAscendant(Number(e.target.value))}>{SIGNS.map((sign,i)=><option key={sign} value={i}>{t(sign)}</option>)}</select></label>
    <div className="house-buttons" role="group" aria-label="Select a house">{HOUSES.map(h=><button key={h.number} type="button" aria-pressed={house===h.number} onClick={()=>setHouse(h.number)}>House {h.number}</button>)}</div>
    <article className="house-explanation" aria-live="polite"><h3>House {house}: <span translate="no">{detail.title[language]}</span></h3><p translate="no">{detail.theme[language]}</p><dl className="placement-facts"><div><dt>Sign in this example</dt><dd>{placement.sign}</dd></div><div><dt>House lord</dt><dd>{placement.lord}</dd></div><div><dt>Common significator examples</dt><dd>{detail.karakas.map((p,i)=><span key={p}>{i>0?" / ":""}{p}</span>)}</dd></div></dl><p>Significators are topic examples, not permanent occupants or universal house rulers. Traditions may use additional significators.</p></article>
    <h3>All twelve house themes</h3><div className="learning-card-grid">{HOUSES.map(h=><article key={h.number}><h4>House {h.number}: <span translate="no">{h.title[language]}</span></h4><p translate="no">{h.theme[language]}</p></article>)}</div>
  </section>);
}

export function HouseGroups() {
  const {language,localize,locale}=useLanguage();const [selected,setSelected]=useState("trines");
  const group=HOUSE_GROUPS.find(g=>g.id===selected)!;
  const points=Array.from({length:12},(_,i)=>({x:180+125*Math.sin(i*Math.PI/6),y:180-125*Math.cos(i*Math.PI/6)}));
  const number=(value:number)=>new Intl.NumberFormat(locale).format(value);
  return localize(<section className="learning-widget" aria-labelledby="house-groups-title"><h2 id="house-groups-title">Explore house groups</h2><div className="house-group-buttons" role="group" aria-label="Select a house group">{HOUSE_GROUPS.map(g=><button key={g.id} type="button" aria-pressed={selected===g.id} onClick={()=>setSelected(g.id)} translate="no">{g.title[language]}</button>)}</div>
    <figure className="house-group-figure"><svg viewBox="0 0 360 360" role="img" aria-label="House group counting diagram"><circle cx="180" cy="180" r="125" fill="none" stroke="#aebead" strokeWidth="2"/><polygon points={group.houses.map(h=>`${points[h-1].x},${points[h-1].y}`).join(" ")} fill="#e6eee1" stroke="#335b3b" strokeWidth="3"/>{points.map((p,i)=><g key={i}><circle cx={p.x} cy={p.y} r="18" fill={group.houses.includes(i+1)?"#28533d":"#fffef8"} stroke="#59705b"/><text x={p.x} y={p.y+6} textAnchor="middle" fill={group.houses.includes(i+1)?"#fff":"#183c30"} fontSize="17">{number(i+1)}</text></g>)}</svg><figcaption aria-live="polite"><strong translate="no">{group.title[language]}</strong><p>Houses: {group.houses.map(number).join(" / ")}</p><p translate="no">{group.meaning[language]}</p><p>Count from the reference house; this diagram is not a birth chart or a strength score.</p></figcaption></figure>
  </section>);
}

export function PlanetReference({friendship=false}:{friendship?:boolean}) {
  const {localize,t,locale}=useLanguage();
  const list=(values:string[])=>values.length?values.map(t).join(" / "):t("None in this table");
  return localize(<section className="learning-widget"><h2>{friendship?"Natural friendship reference":"Ownership and dignity reference"}</h2><div className="daily-table learning-reference"><table><thead><tr><th>Planet</th>{friendship?<><th>Natural friends</th><th>Natural neutrals</th><th>Natural enemies</th></>:<><th>Own signs</th><th>Exaltation sign</th><th>Deepest exaltation degree</th><th>Debilitation sign</th></>}</tr></thead><tbody>{PLANET_STUDY.map(p=><tr key={p.name}><th scope="row">{p.name}</th>{friendship?<><td>{list(p.friends)}</td><td>{list(p.neutral)}</td><td>{list(p.enemies)}</td></>:<><td>{list(p.owns.map(i=>SIGNS[i]))}</td><td>{SIGNS[p.exalted]}</td><td>{new Intl.NumberFormat(locale).format(p.peak)}°</td><td>{SIGNS[p.fallen]}</td></>}</tr>)}</tbody></table></div><p>Rahu and Ketu are not assigned universal ownership, friendship or exaltation here because traditions disagree. This reference does not add a full strength or compound-friendship calculation to your report.</p></section>);
}

export function LearningPage({slug}:{slug?:string}) {
  const {language,localize}=useLanguage();const lesson=LESSONS.find(l=>l.slug===slug);
  const index=lesson?LESSONS.indexOf(lesson):-1;
  return localize(<main className="daily-shell learning-shell"><PublicHeader />
    <section className="panel daily-intro"><div className="section-kicker">UNDERSTAND YOUR CHART</div><h1>{lesson?<span translate="no">{lesson.title[language]}</span>:"Learn Vedic Astrology"}</h1><p>{lesson?<span translate="no">{lesson.summary[language]}</span>:"Start with the foundations of a kundali, then explore houses, planets and chart relationships at your own pace."}</p><p>These lessons explain traditional Jyotisha concepts, not scientifically established predictions or guarantees.</p></section>
    <nav className="learning-submenu" aria-label="Learning topics"><a href="/learn" aria-current={!slug?"page":undefined}>Learning overview</a>{LESSONS.map(l=><a key={l.slug} href={`/learn/${l.slug}`} aria-current={slug===l.slug?"page":undefined} translate="no">{l.title[language]}</a>)}</nav>
    {lesson?<article className="panel learning-lesson">
      {lesson.sections.map((section,i)=><section key={i}><h2 translate="no">{section.title[language]}</h2>{section.paragraphs.map((p,j)=><p key={j} translate="no">{p[language]}</p>)}</section>)}
      {slug==="planets-and-dignity"&&<section><h2>Planetary themes</h2><div className="learning-card-grid">{PLANET_THEMES.map(p=><article key={p.planet}><h3>{p.planet}</h3><p translate="no">{p.theme[language]}</p></article>)}</div></section>}
      {slug==="twelve-houses"&&<HouseExplorer />}{slug==="trines-and-house-groups"&&<HouseGroups />}{slug==="planets-and-dignity"&&<PlanetReference />}{slug==="planetary-friendship"&&<PlanetReference friendship />}
      <section className="learning-sources"><h2>Sources and further reading</h2><ul>{lesson.sources.map(key=>{const source=LEARNING_SOURCES[key];return <li key={key}><a href={source.url} target="_blank" rel="noreferrer" translate="no">{source.label[language]}</a></li>;})}</ul></section>
      <div className="lesson-pagination">{index>0&&<a href={`/learn/${LESSONS[index-1].slug}`}>Previous lesson</a>}{index<LESSONS.length-1&&<a href={`/learn/${LESSONS[index+1].slug}`}>Next lesson</a>}</div>
    </article>:<section className="learning-card-grid learning-course">{LESSONS.map((l,i)=><a className="panel learning-course-card" key={l.slug} href={`/learn/${l.slug}`}><small>Lesson {i+1}</small><h2 translate="no">{l.title[language]}</h2><p translate="no">{l.summary[language]}</p><span>Open lesson</span></a>)}</section>}
  </main>);
}
