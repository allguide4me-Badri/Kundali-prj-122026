"use client";

import { useLanguage } from "./language";
import type { YogaCheck } from "../lib/types";

export function YogaSummary({ yogas }: { yogas?: YogaCheck[] }) {
  const { localize, locale } = useLanguage();
  if (!yogas) return localize(<p>Yoga checks are unavailable in this report. Generate again after the calculation service is updated.</p>);
  const matched = yogas.filter(y => y.matched);
  const remaining = yogas.filter(y => !y.matched);
  const cards = (items: YogaCheck[]) => <div className="dosha-result-grid">{items.map(y => <article className="pattern-card" key={y.id}>
    <h4>{y.name}</h4><span className="pattern-status">{y.matched ? "Positional rule matched" : "Positional rule not matched"}</span>
    <h5>Why this result?</h5>
    <ul>{y.conditions.map((c,i) => <li key={i}>{c.label}: <strong>{c.matched ? "matches" : "does not match"}</strong></li>)}</ul>
    {!!y.qualifying_signs?.length && <p>Qualifying signs: {y.qualifying_signs.map((sign,i) => <span key={sign}>{i > 0 ? " / " : ""}{sign}</span>)}</p>}
    <dl className="placement-facts">{y.placements.map(p => <div key={p.planet}><dt>{p.planet}</dt><dd>{p.sign} · {new Intl.NumberFormat(locale,{maximumFractionDigits:4}).format(p.degrees)}° · <span>Natal house</span> {p.house}</dd></div>)}</dl>
    {y.jupiter_house_from_moon !== null && <p>Jupiter house from Moon: {y.jupiter_house_from_moon}</p>}
    {y.matched && y.benefit ? <><h5>Traditional potential benefit</h5><p>{y.benefit}</p></> : <p>The checked rule is absent. No benefit is attributed to this yoga.</p>}
    <p>{y.limitation}</p><a href={y.source} target="_blank" rel="noreferrer">Rule reference</a>
  </article>)}</div>;
  return localize(<section className="insights-section yoga-overview" aria-labelledby="yoga-title">
    <h3 id="yoga-title">Yogas in this kundali: reasons and potential benefits</h3>
    <p>Seven natal D1 positional checks are shown. A yoga is a traditional planetary combination; formation and strength are separate questions. Selecting D2-D12 does not change these natal checks.</p>
    {matched.length ? cards(matched) : <p>None of the seven checked positional yoga rules matched. This does not rule out other yogas.</p>}
    {remaining.length > 0 && <details><summary>View yoga rules that did not match</summary>{cards(remaining)}</details>}
  </section>);
}
