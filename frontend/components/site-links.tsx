"use client";
import { useLanguage } from "./language";
import { LESSONS } from "../lib/learning";

export function SiteLinks({sidebar=false}:{sidebar?:boolean}) {
  const {language,localize}=useLanguage();
  return localize(<div className={`site-links${sidebar?" site-links-sidebar":""}`}>
    <details className="learn-menu"><summary>Learn Vedic Astrology</summary><div className="learn-dropdown"><a href="/learn">Learning overview</a>{LESSONS.map(lesson=><a key={lesson.slug} href={`/learn/${lesson.slug}`} translate="no">{lesson.title[language]}</a>)}</div></details>
    <a href="/contact">Contact Us</a>
  </div>);
}
