"use client";
import { Brand } from "./brand";
import { SiteLinks } from "./site-links";
import { useLanguage } from "./language";

export function PublicHeader() {
  const {language,setLanguage,localize}=useLanguage();
  return localize(<header className="daily-header public-header"><Brand /><nav aria-label="Site navigation"><a href="/">Birth chart</a><a href="/daily">Daily Panchang</a><SiteLinks /><button className="outline-button" onClick={()=>setLanguage(language==="hi"?"en":"hi")}>{language==="hi"?"अंग्रेज़ी चुनें":"Switch to Hindi"}</button></nav></header>);
}
