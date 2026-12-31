"use client";
import { Brand } from "./brand";
import { SiteLinks } from "./site-links";
import { useLanguage } from "./language";
import { useState } from "react";
import { usePathname } from "next/navigation";

export function PublicHeader() {
  const {language,setLanguage,localize}=useLanguage();
  const [open,setOpen]=useState(false);
  const path=usePathname();
  return localize(<header className="daily-header public-header" onKeyDown={e=>{if(e.key==="Escape"){setOpen(false);e.currentTarget.querySelectorAll("details").forEach(d=>d.open=false);}}}>
    <Brand />
    <button type="button" className="public-menu-toggle" aria-expanded={open} aria-controls="public-navigation" onClick={()=>setOpen(!open)}>{open?"Close menu":"Menu"}</button>
    <nav id="public-navigation" className="public-navigation" data-open={open} aria-label="Site navigation">
      <a href="/" aria-current={path==="/"?"page":undefined}>Birth chart</a>
      <a href="/daily" aria-current={path==="/daily"?"page":undefined}>Daily Panchang</a>
      <SiteLinks activePath={path} />
      <button type="button" className="outline-button language-toggle" onClick={()=>setLanguage(language==="hi"?"en":"hi")}>{language==="hi"?"अंग्रेज़ी चुनें":"Switch to Hindi"}</button>
    </nav>
  </header>);
}
