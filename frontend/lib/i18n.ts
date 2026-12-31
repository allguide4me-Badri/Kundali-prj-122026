import { HI } from "./translations-hi";

export type Language = "en" | "hi";
const folded = new Map(Object.entries(HI).map(([en, hi]) => [en.toLowerCase(), hi]));
const planets = "Sun|Moon|Mars|Mercury|Jupiter|Venus|Saturn|Rahu|Ketu";
const pattern = (value: string) => new RegExp(value, "i");
export const hindiDigits = (value: string) => value.replace(/[0-9]/g, digit => "०१२३४५६७८९"[Number(digit)]);

/** Exact catalog entries and explicit message templates; never translates API identifiers. */
export function translateMessage(language: Language, value: string): string {
  if (language === "en" || !value.trim()) return value;
  const source = value.trim();
  const leading = value.match(/^\s*/)?.[0] || "";
  const trailing = value.match(/\s*$/)?.[0] || "";
  const tr = (text: string) => translateMessage(language, text);
  const finish = (text: string) => leading + hindiDigits(text) + trailing;
  const direct = HI[source] ?? folded.get(source.toLowerCase());
  if (direct !== undefined) return finish(direct);
  let m: RegExpMatchArray | null;
  if (source.includes("; ") && source.split("; ").every(part=>/^(Rising|Peak|Setting): /.test(part))) return finish(source.split("; ").map(tr).join("; "));
  if ((m=source.match(/^(Rising|Peak|Setting): (.+) to (.+)$/i))) return finish(`${tr(m[1])} चरण: ${m[2]} से ${m[3]} तक`);
  if ((m=source.match(/^\((.+)\)$/))) return finish(`(${tr(m[1])})`);
  if ((m=source.match(/^Swiss Ephemeris (.+)$/i))) return finish(`स्विस एफेमेरिस ${m[1]}`);
  if ((m=source.match(/^(.+) is in (.+) at (.+), in house (\d+) of D(\d+) \((.+)\)\.$/i))) return finish(`${tr(m[1])} डी${m[5]} (${tr(m[6])}) में ${tr(m[2])} राशि के भाव ${m[4]} में ${m[3]} पर स्थित है।`);
  if ((m=source.match(/^D(\d+)$/i))) return finish(`डी${m[1]}`);
  if ((m=source.match(/^D(\d+)\s*[-·]\s*(.+)$/i))) return finish(`डी${m[1]} — ${tr(m[2])}`);
  if ((m=source.match(/^D(\d+) (sign & degree|sign|house|mapped longitude)$/i))) return finish(`डी${m[1]} ${tr(({"sign & degree":"राशि और अंश",sign:"राशि",house:"भाव","mapped longitude":"वर्गीय देशांतर"} as Record<string,string>)[m[2].toLowerCase()])}`);
  if ((m=source.match(/^D(\d+) ascendant: (\w+) (.+)\.\s*$/i))) return finish(`डी${m[1]} लग्न: ${tr(m[2])} ${m[3]}।`);
  if ((m=source.match(pattern(`^(${planets}) is in (.+), house (\\d+), D(\\d+)\\. Natal nakshatra: (.+), pada (\\d+)\\.$`)))) return finish(`${tr(m[1])} डी${m[4]} में ${tr(m[2])} राशि के भाव ${m[3]} में है। जन्म नक्षत्र: ${tr(m[5])}, पाद ${m[6]}।`);
  if ((m=source.match(pattern(`^(${planets}) in (.+), natal house (\\d+); (.+), pada (\\d+); (direct|retrograde)\\.$`)))) return finish(`${tr(m[1])}: जन्म राशि ${tr(m[2])}, भाव ${m[3]}। नक्षत्र ${tr(m[4])}, पाद ${m[5]}। चाल: ${tr(m[6])}।`);
  if ((m=source.match(/^The longest Dasha segment in this interval is (\w+) Mahadasha \/ (\w+) Antardasha\. (\w+) is natal (\w+), house (\d+)\.$/i))) return finish(`इस अवधि का सबसे लंबा दशा खंड ${tr(m[1])} महादशा / ${tr(m[2])} अंतर्दशा है। जन्म कुंडली में ${tr(m[3])} ${tr(m[4])} राशि के भाव ${m[5]} में है।`);
  if ((m=source.match(/^(.+), with (.+) as a subperiod emphasis\. Natal house focus: (.+)\.$/i))) return finish(`मुख्य पारंपरिक विषय: ${tr(m[1])}। अंतर्दशा का विषय: ${tr(m[2])}। जन्म भाव का विषय: ${tr(m[3])}।`);
  if ((m=source.match(/^Jupiter is in whole-sign house (\d+) from the Moon\.$/i))) return finish(`पूर्ण राशि पद्धति में बृहस्पति चंद्र से भाव ${m[1]} में है।`);
  if ((m=source.match(/^Saturn enters (\w+)( \(retrograde return\))?(?: - (.+))?$/i))) return finish(`शनि का ${tr(m[1])} राशि में ${m[2] ? "वक्री पुनः प्रवेश" : "प्रवेश"}${m[3] ? ` — ${tr(m[3])}` : ""}`);
  if ((m=source.match(/^Sade Sati (rising|peak|setting) phase$/i))) return finish(`साढ़ेसाती का ${tr(m[1])} चरण`);
  if (source === "exits the Sade Sati band") return finish("साढ़ेसाती के क्षेत्र से निकास");
  if ((m=source.match(/^(.+) \/ (.+) begins$/i))) return finish(`${tr(m[1])} / ${tr(m[2])} का आरंभ`);
  if ((m=source.match(/^(Rising|Peak|Setting) phase active$/i))) return finish(`${tr(m[1])} चरण सक्रिय`);
  if ((m=source.match(/^(Current sky)\s*·\s*(.+)$/i))) return finish(`${tr(m[1])} · ${tr(m[2])}`);
  if ((m=source.match(/^(.+), house (\d+), (direct|retrograde)$/i))) return finish(`${tr(m[1])}, भाव ${m[2]}, ${tr(m[3])}`);
  if ((m=source.match(/^(.+), (direct|retrograde)$/i))) return finish(`${tr(m[1])}, ${tr(m[2])}`);
  if ((m=source.match(/^(.+) - (direct|retrograde)$/i))) return finish(`${tr(m[1])} — ${tr(m[2])}`);
  if ((m=source.match(/^(.+) (South Indian whole-sign chart|interactive North Indian whole-sign chart)$/i))) return finish(`${tr(m[1])} — ${m[2].startsWith("South") ? "दक्षिण भारतीय पूर्ण राशि कुंडली" : "चुनने योग्य उत्तर भारतीय पूर्ण राशि कुंडली"}`);
  if ((m=source.match(/^D(\d+) (.+)$/i))) return finish(`डी${m[1]} ${tr(m[2])}`);
  if ((m=source.match(/^(.+) (\d+[०-९\d]*[°′″].*)$/))) return finish(`${tr(m[1])} ${m[2]}`);
  if ((m=source.match(/^(Pada|house|sign) (\d+)$/i))) return finish(`${tr(m[1])} ${m[2]}`);
  if ((m=source.match(/^(.+) \(sign (\d+)\)$/i))) return finish(`${tr(m[1])} (राशि ${m[2]})`);
  if ((m=source.match(/^(\d+) of (\d+)$/))) return finish(`${m[2]} में से ${m[1]}`);
  if ((m=source.match(/^CALCULATED MOMENT \((.+)\)$/i))) return finish(`गणना का समय (${tr(m[1])})`);
  if ((m=source.match(/^Input should be (greater than or equal to|less than or equal to|greater than|less than) (.+)$/i))) return finish(`मान ${m[2]} ${m[1].startsWith("greater") ? "से अधिक" : "से कम"}${m[1].includes("equal") ? " या बराबर" : ""} होना चाहिए।`);
  if ((m=source.match(/^Input should be (.+)$/i))) return finish(`दिए गए विवरण का मान सही नहीं है। स्वीकार्य मान: ${tr(m[1])}`);
  if (/^\d+(\.\d+)?[°′″\s\d०-९.,:+()/%-]*$/.test(source)) return finish(source);
  if (source.includes(" · ")) return finish(source.split(" · ").map(tr).join(" · "));
  if (source.includes(" / ")) return finish(source.split(" / ").map(tr).join(" / "));
  if (source.includes(", ") && source.split(", ").every(s=>HI[s]!==undefined)) return finish(source.split(", ").map(tr).join(", "));
  if (source.includes("; ") && source.split("; ").every(s=>HI[s]!==undefined)) return finish(source.split("; ").map(tr).join("; "));
  return hindiDigits(value);
}
