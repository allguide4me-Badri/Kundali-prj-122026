"use client";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import Script from "next/script";
import { useLanguage } from "./language";
import { ANALYTICS_CHOICE_KEY, disableAnalytics, prepareAnalytics, sendTrafficPageView, validMeasurementId, type AnalyticsChoice } from "../lib/analytics";

export function AnalyticsConsent({measurementId}:{measurementId?:string}) {
  const {localize}=useLanguage(),path=usePathname();
  const [choice,setChoice]=useState<AnalyticsChoice|null>(null),[ready,setReady]=useState(false),[loaded,setLoaded]=useState(false),[manage,setManage]=useState(false),[blocked,setBlocked]=useState(false);
  const lastPage=useRef("");const configured=validMeasurementId(measurementId);
  useEffect(()=>{
    const privacySignal=(navigator as Navigator&{globalPrivacyControl?:boolean}).globalPrivacyControl===true;
    setBlocked(privacySignal);
    let saved:AnalyticsChoice|null=null;
    try{const value=localStorage.getItem(ANALYTICS_CHOICE_KEY);if(value==="granted"||value==="denied")saved=value;}catch{}
    if(privacySignal)saved="denied";
    if(saved==="granted"&&validMeasurementId(measurementId))prepareAnalytics(measurementId);
    setChoice(saved);setReady(true);
  },[measurementId]);
  useEffect(()=>{
    if(choice!=="granted"||!loaded||!validMeasurementId(measurementId)||blocked)return;
    if(lastPage.current===path)return;
    if(sendTrafficPageView(measurementId,path))lastPage.current=path;
  },[path,choice,loaded,measurementId,blocked]);
  function choose(value:AnalyticsChoice) {
    if(blocked)value="denied";
    if(validMeasurementId(measurementId)){if(value==="granted")prepareAnalytics(measurementId);else disableAnalytics(measurementId);}
    try{localStorage.setItem(ANALYTICS_CHOICE_KEY,value);}catch{}
    setChoice(value);setManage(false);if(value==="denied")lastPage.current="";
  }
  return localize(<>
    {configured&&choice==="granted"&&!blocked&&<Script id="grahaved-ga4" src={`https://www.googletagmanager.com/gtag/js?id=${measurementId}`} strategy="afterInteractive" onReady={()=>setLoaded(true)} />}
    <footer className="site-privacy"><a href="/privacy">Privacy &amp; analytics</a><a href="/source">Source code &amp; licence</a>{configured&&<button type="button" onClick={()=>setManage(true)}>Analytics preferences</button>}</footer>
    {ready&&configured&&(choice===null||manage)&&<section className="analytics-choice" role="region" aria-labelledby="analytics-choice-title"><div><h2 id="analytics-choice-title">Optional visitor analytics</h2><p>Help us understand which public pages are useful. Analytics is optional. Birth details and chart readings are not included in our page-view events.</p>{blocked&&<p>Your browser's privacy signal keeps analytics off.</p>}<a href="/privacy">Read our privacy information</a></div><div className="analytics-actions"><button type="button" className="outline-button" onClick={()=>choose("denied")}>No thanks</button><button type="button" className="outline-button" disabled={blocked} onClick={()=>choose("granted")}>Allow analytics</button></div></section>}
  </>);
}
