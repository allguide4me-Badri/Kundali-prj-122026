import assert from "node:assert/strict";
import { test } from "node:test";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
const require=createRequire(import.meta.url);
const ts=require("typescript");
const cache=new Map();
function load(file){file=path.resolve(file);if(cache.has(file))return cache.get(file);const module={exports:{}};cache.set(file,module.exports);const compiled=ts.transpileModule(fs.readFileSync(file,"utf8"),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText;new Function("require","module","exports",compiled)(name=>name.startsWith(".")?load(path.resolve(path.dirname(file),name+".ts")):require(name),module,module.exports);return module.exports;}
const {translateMessage,hindiDigits}=load(new URL("../lib/i18n.ts",import.meta.url).pathname.replace(/^\/(?:([A-Za-z]):)/,"$1:"));
const hi=s=>translateMessage("hi",s);

test("Hindi covers all planet, sign, nakshatra and varga labels",()=>{
 for(const value of ["Sun","Moon","Mars","Mercury","Jupiter","Venus","Saturn","Rahu","Ketu","Aries","Taurus","Gemini","Cancer","Leo","Virgo","Libra","Scorpio","Sagittarius","Capricorn","Aquarius","Pisces","Ashwini","Bharani","Krittika","Rohini","Mrigashira","Ardra","Punarvasu","Pushya","Ashlesha","Magha","Purva Phalguni","Uttara Phalguni","Hasta","Chitra","Swati","Vishakha","Anuradha","Jyeshtha","Mula","Purva Ashadha","Uttara Ashadha","Shravana","Dhanishta","Shatabhisha","Purva Bhadrapada","Uttara Bhadrapada","Revati","Rashi","Hora","Drekkana","Chaturthamsa","Panchamsa","Shashthamsa","Saptamsa","Ashtamsa","Navamsa","Dasamsa","Rudramsa","Dwadasamsa","D11","D12","Rudramsa: mirror natal sign from Aries, then count forward","Dwadasamsa: count forward from the natal sign"]){assert.match(hi(value),/[\u0900-\u097f]/);assert.doesNotMatch(hi(value),/[a-z]/i);assert.equal(translateMessage("en",value),value);}
});

test("generated narratives translate variables without losing facts",()=>{
 const messages=["Moon is in Aquarius at 6° 27′ 55″, in house 12 of D1 (Rashi).","Saturn in Capricorn, natal house 11; Shravana, pada 2; direct.","The longest Dasha segment in this interval is Saturn Mahadasha / Mercury Antardasha. Saturn is natal Capricorn, house 11.","Discipline, patience and sustained effort, with learning, speech and problem-solving as a subperiod emphasis. Natal house focus: networks and shared goals.","Jupiter is in whole-sign house 5 from the Moon.","Saturn enters Pisces (retrograde return) - Sade Sati setting phase","Setting: ३० दिस॰ २०२६ to ०३ जून २०२७; Setting: २० अक्टू॰ २०२७ to ३० दिस॰ २०२७","D10 Mercury interactive North Indian whole-sign chart","Moon, house 12, direct"];
 for(const value of messages){assert.doesNotMatch(hi(value),/[a-z]/i,value);assert.equal(translateMessage("en",value),value);}
 assert.ok(hi(messages[0]).includes(hindiDigits("12")));
});

test("all static presentation text and accessible labels have Hindi translations",()=>{
 const files=["app/page.tsx","components/brand.tsx","components/chart.tsx","components/dasha.tsx","components/planet-details.tsx","components/insights.tsx","components/dosha-summary.tsx","components/yoga-summary.tsx","components/journey.tsx","components/daily-dashboard.tsx","components/site-links.tsx","components/public-header.tsx","components/contact.tsx","components/privacy.tsx","components/source.tsx","components/analytics-consent.tsx","components/learning.tsx","components/place-picker.tsx"];
 const missing=[];
 for(const file of files){const absolute=path.resolve(".",file);const source=ts.createSourceFile(file,fs.readFileSync(absolute,"utf8"),ts.ScriptTarget.Latest,true,ts.ScriptKind.TSX);function visit(node){let text;if(ts.isJsxText(node))text=node.text.replace(/\s+/g," ").trim().replaceAll("&amp;","&");if(ts.isJsxAttribute(node)&&["aria-label","title","placeholder","alt"].includes(node.name.getText(source))&&node.initializer&&ts.isStringLiteral(node.initializer))text=node.initializer.text;if(text&&/[a-z]/i.test(text)&&!/^grahaved\.com(?:@gmail\.com)?$/i.test(text)&&/[a-z]/i.test(hi(text)))missing.push(file+": "+text);ts.forEachChild(node,visit);}visit(source);}
 assert.deepEqual(missing,[]);
});

test("errors and optional practices are localized",()=>{
 for(const value of ["Unknown IANA timezone","This local time does not exist due to a timezone transition","Ambiguous local time: specify fold 0 (earlier) or 1 (later)","The birth moment must be on or before the reference date at 12:00 UTC","Please complete this field.","Offer respectful service to older people or community workers; optional Saturday reflection.","Natural malefic (waning-Moon convention)","Summary copied. Birth name, birth time and coordinates are omitted."]){assert.doesNotMatch(hi(value),/[a-z]/i);assert.equal(translateMessage("en",value),value);}
});


test("all Panchang element names and weekday labels are Hindi",()=>{
 const values=JSON.parse(fs.readFileSync(new URL('./fixtures/daily-labels.json',import.meta.url),'utf8'));
 for(const value of values){assert.match(hi(value),/[\u0900-\u097f]/);assert.doesNotMatch(hi(value),/[a-z]/i,value);assert.equal(translateMessage('en',value),value);}
});
