import { pageInfo, SITE_URL } from "./seo";

export const ANALYTICS_CHOICE_KEY="grahaved.analytics-choice.v1";
export type AnalyticsChoice="granted"|"denied";
export const validMeasurementId=(id?:string):id is string=>Boolean(id&&/^G-[A-Z0-9]{6,20}$/.test(id));
export function trafficPage(path:string) {
  const clean=path.split(/[?#]/)[0],info=pageInfo(clean);
  return info?{page_location:SITE_URL+clean,page_title:info.title.en+" | Grahaved"}:null;
}
export function referrerOrigin(value:string) {
  try {const url=new URL(value);return ["https:","http:"].includes(url.protocol)?url.origin+"/":"";}catch{return "";}
}
declare global {interface Window {dataLayer?:unknown[];gtag?:(...args:unknown[])=>void;[key:`ga-disable-${string}`]:boolean|undefined;}}
const configured=new Set<string>();
export function prepareAnalytics(id:string) {
  if(!validMeasurementId(id))return;
  const target=window;
  target[`ga-disable-${id}`]=false;
  target.dataLayer=target.dataLayer||[];
  target.gtag=target.gtag||function(){target.dataLayer!.push(arguments);};
  const consent={analytics_storage:"granted",ad_storage:"denied",ad_user_data:"denied",ad_personalization:"denied"};
  if(configured.has(id)){target.gtag("consent","update",consent);return;}
  target.gtag("consent","default",consent);
  target.gtag("js",new Date());
  target.gtag("config",id,{send_page_view:false,allow_google_signals:false,allow_ad_personalization_signals:false,
    ...trafficPage(window.location.pathname),page_referrer:referrerOrigin(document.referrer)});
  configured.add(id);
}
export function sendTrafficPageView(id:string,path:string) {
  const target=window,page=trafficPage(path);
  if(!validMeasurementId(id)||!page||target[`ga-disable-${id}`]||!target.gtag)return false;
  target.gtag("event","page_view",{send_to:id,...page,page_referrer:referrerOrigin(document.referrer)});
  return true;
}
export function disableAnalytics(id:string) {
  const target=window;target[`ga-disable-${id}`]=true;
  target.gtag?.("consent","update",{analytics_storage:"denied",ad_storage:"denied",ad_user_data:"denied",ad_personalization:"denied"});
  for(const cookie of document.cookie.split(";")) {
    const name=cookie.split("=")[0].trim();
    if(!/^_ga(?:_|$)/.test(name))continue;
    for(const domain of ["",`; domain=${window.location.hostname}`,"; domain=.grahaved.com"])document.cookie=`${name}=; Max-Age=0; path=/${domain}; SameSite=Lax`;
  }
}
