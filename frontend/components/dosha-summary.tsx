"use client";

import { useLanguage } from "./language";
import { doshaOverview } from "../lib/dosha";
import type { InsightsReport } from "../lib/types";

export function DoshaSummary({ patterns }: { patterns: InsightsReport["patterns"] }) {
  const { localize } = useLanguage();
  const { manglik, kala } = doshaOverview(patterns);
  return localize(<section className="insights-section dosha-overview" aria-labelledby="dosha-overview-title">
    <h3 id="dosha-overview-title">Does this kundali show a dosha?</h3>
    <p>A dosha is a traditional astrological combination considered challenging. A matched rule does not prove harm or predict an event.</p>
    <div className="dosha-result-grid">
      <article className="pattern-card" data-result={manglik}>
        <h4>Manglik / Kuja dosha</h4>
        <span className="pattern-status">{manglik === "matched" ? "House pattern matched from ascendant" : manglik === "secondary" ? "Moon or Venus comparison only" : "No house pattern matched"}</span>
        <p>{manglik === "matched" ? "Mars is in a checked house from the ascendant. Cancellation rules have not been checked, so this is not a final Manglik verdict." : manglik === "secondary" ? "The ascendant check does not match. A separate Moon or Venus comparison matches; this must not be presented as confirmed Manglik dosha." : "Mars does not match the selected houses from the ascendant, Moon or Venus. No Manglik-specific remedy is suggested."}</p>
        <h5>Why this result?</h5>
        <p>Checked houses: {patterns.manglik.matched_houses.join(", ")}</p>
        <dl className="placement-facts">{patterns.manglik.anchors.map(a => <div key={a.reference}><dt>{a.reference}</dt><dd>Mars house {a.mars_house} — {a.matched ? "matches" : "does not match"}</dd></div>)}</dl>
        {manglik !== "clear" && <><h5>Traditional possible challenge</h5><p>Mars symbolises assertiveness and conflict in this tradition. These house comparisons are associated with impatience or friction in close relationships; they do not establish marriage failure, harm to a spouse or a specific event.</p><p>For a Moon or Venus comparison alone, this theme is conditional. Cancellation and compatibility checks could change the interpretation.</p></>}
        {manglik !== "clear" && <><h5>Optional traditional remedy</h5><p>{patterns.manglik.practice}</p><p>If meaningful to you, offer a simple Tuesday prayer to Hanuman or read the Hanuman Chalisa. No paid ceremony is required.</p></>}
      </article>
      <article className="pattern-card" data-result={kala}>
        <h4>Kala Sarpa dosha</h4>
        <span className="pattern-status">{kala === "matched" ? "Nodal enclosure pattern matched" : kala === "review" ? "Boundary case: not confirmed" : "No nodal enclosure detected"}</span>
        <p>{kala === "matched" ? "All seven classical planets fall on one side of the Rahu-Ketu axis under the selected rule. Traditions disagree about this pattern; severity and cancellations are not assessed." : kala === "review" ? "A planet lies on a node boundary. The result is uncertain; no dosha-specific remedy is assigned." : "The seven classical planets are not all enclosed on one side of the nodal axis. No Kala Sarpa-specific remedy is suggested."}</p>
        <h5>Why this result?</h5>
        <details><summary>See each planet's arc</summary>{patterns.kala_sarpa.evidence.map(e => <p key={e.planet}>{e.planet}: {e.arc} · {e.degrees_from_rahu.toFixed(4)}° <span>from Rahu</span></p>)}</details>
        {kala === "matched" && <><h5>Traditional possible challenge</h5><p>Some traditions interpret nodal enclosure as a theme of obstacles, restlessness or repeated changes in direction. The geometry does not demonstrate that these problems will occur, and this disputed pattern cannot identify a specific loss, illness or failure.</p></>}
        {kala === "matched" && <><h5>Optional traditional remedy</h5><p>{patterns.kala_sarpa.practice}</p><p>If meaningful to you, offer a simple prayer to Shiva or practise quiet meditation. No gemstone or paid ritual is required.</p></>}
      </article>
    </div>
    <p>Only these two dosha checks are included. Other doshas are not assessed, so an unmatched result does not mean the kundali is free of every dosha. Sade Sati is shown separately as a transit period.</p>
    <p>These practices are optional expressions of faith or reflection, not proven ways to remove a dosha or guarantee results.</p>
    <a href="#patterns-title">View the exact houses, planetary evidence and calculation limits</a>
  </section>);
}
