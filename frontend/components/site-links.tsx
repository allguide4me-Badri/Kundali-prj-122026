"use client";
import { useLanguage } from "./language";
import { LESSONS } from "../lib/learning";

export function SiteLinks({sidebar=false,activePath}:{sidebar?:boolean;activePath?:string}) {
  const {language,localize}=useLanguage();
  return localize(<div className={`site-links${sidebar?" site-links-sidebar":""}`}>
    <details className="learn-menu"><summary className={activePath?.startsWith("/learn")?"is-current":undefined}>Learn Vedic Astrology</summary><div className="learn-dropdown"><a href="/learn" aria-current={activePath==="/learn"?"page":undefined}>Learning overview</a>{LESSONS.map(lesson=><a key={lesson.slug} href={`/learn/${lesson.slug}`} aria-current={activePath===`/learn/${lesson.slug}`?"page":undefined} translate="no">{lesson.title[language]}</a>)}</div></details>
    <a href="/contact" aria-current={activePath==="/contact"?"page":undefined}>Contact Us</a>
  </div>);
}
