import type { Metadata } from "next";
import { B, LESSONS } from "./learning";

export const SITE_URL="https://grahaved.com";
export const PAGE_INFO=[
  {path:"/source",title:B("Source Code & Licence","स्रोत कोड और लाइसेंस"),description:B("Download Grahaved application and calculation engine source, read the GNU AGPL licence and third-party notices.","ग्रहवेद के ऐप और गणना इंजन का स्रोत कोड डाउनलोड करें तथा मुक्त सॉफ़्टवेयर का लाइसेंस और अन्य पक्षों की सूचनाएँ पढ़ें।")},
  {path:"/",title:B("Free Vedic Birth Chart & Kundali Calculator","निःशुल्क वैदिक जन्म कुंडली गणना"),description:B("Create a sidereal Vedic birth chart with D1-D12 charts, Vimshottari Dasha and explained yoga and dosha checks. Explore in English or Hindi.","निरयन वैदिक जन्म कुंडली, बारह वर्ग कुंडलियाँ, विंशोत्तरी दशा तथा योग-दोष की व्याख्या देखें। हिन्दी और अंग्रेज़ी में उपलब्ध।")},
  {path:"/daily",title:B("Daily Panchang, Rahu Kalam & Planetary Positions","दैनिक पंचांग, राहुकाल और ग्रह स्थिति"),description:B("Find local Rahu Kalam, sunrise, sunset, tithi, nakshatra, yoga and karana. Choose your city and date for clearly explained Panchang timings.","अपने शहर और तिथि के लिए स्थानीय राहुकाल, सूर्योदय, सूर्यास्त, तिथि, नक्षत्र, योग और करण के समय तथा उनकी पद्धति देखें।")},
  {path:"/learn",title:B("Learn Vedic Astrology: Houses, Planets & Kundali","वैदिक ज्योतिष सीखें: भाव, ग्रह और कुंडली"),description:B("Learn kundali basics, the 12 houses, planetary friendship, exaltation and debilitation with bilingual lessons and interactive diagrams.","द्विभाषी पाठों और संवादात्मक चित्रों से कुंडली, बारह भाव, ग्रह मैत्री तथा उच्च-नीच का आधार समझें।")},
  {path:"/contact",title:B("Contact Grahaved","ग्रहवेद से संपर्क करें"),description:B("Contact Grahaved at grahaved.com@gmail.com for app feedback, questions and calculation issues.","ऐप के सुझाव, प्रश्न और गणना संबंधी समस्याओं के लिए ग्रहवेद से संपर्क करें।")},
  {path:"/privacy",title:B("Privacy & Analytics Choices","गोपनीयता और आँकड़ों के विकल्प"),description:B("Understand Grahaved's optional website analytics and manage your analytics preference.","ग्रहवेद के वैकल्पिक वेबसाइट आँकड़े समझें और अपनी अनुमति का विकल्प चुनें।")},
  ...LESSONS.map(l=>({path:`/learn/${l.slug}`,title:l.title,description:l.summary})),
];
export function pageInfo(path:string){return PAGE_INFO.find(p=>p.path===path);}
export function pageMetadata(path:string):Metadata {
  const info=pageInfo(path)!;
  const fullTitle=`${info.title.en} | Grahaved`;
  return {title:info.title.en,description:info.description.en,alternates:{canonical:path},
    openGraph:{type:"website",url:SITE_URL+path,siteName:"Grahaved",title:fullTitle,description:info.description.en,images:[{url:"/opengraph-image",width:1200,height:630,alt:"Grahaved: Vedic charts, Panchang and learning"}]},
    twitter:{card:"summary_large_image",title:fullTitle,description:info.description.en,images:["/opengraph-image"]}};
}
export const WEBSITE_SCHEMA={"@context":"https://schema.org","@graph":[
  {"@type":"Organization","@id":SITE_URL+"/#organization",name:"Grahaved",url:SITE_URL,logo:SITE_URL+"/brand/grahaved-mark.png",email:"grahaved.com@gmail.com"},
  {"@type":"WebSite","@id":SITE_URL+"/#website",url:SITE_URL,name:"Grahaved",inLanguage:["en","hi"],publisher:{"@id":SITE_URL+"/#organization"}},
]};
