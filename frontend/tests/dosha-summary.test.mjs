import assert from 'node:assert/strict';
import { test } from 'node:test';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const require=createRequire(import.meta.url),ts=require('typescript'),React=require('react');
const {renderToStaticMarkup}=require('react-dom/server');
const cache=new Map();let language='en';
function localize(node){if(typeof node==='string'||typeof node==='number')return translateMessage(language,String(node));if(Array.isArray(node))return React.Children.map(node,localize);if(!React.isValidElement(node))return node;return React.cloneElement(node,{},node.props.children===undefined?undefined:localize(node.props.children));}
function load(file){if(!path.extname(file))file=fs.existsSync(file+'.tsx')?file+'.tsx':file+'.ts';if(cache.has(file))return cache.get(file);const m={exports:{}};const output=ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX,target:ts.ScriptTarget.ES2020}}).outputText;new Function('require','module','exports',output)(name=>name==='./language'?{useLanguage:()=>({localize,locale:language==='hi'?'hi-IN-u-nu-deva':'en-GB',t:value=>translateMessage(language,value)})}:name.startsWith('.')?load(path.resolve(path.dirname(file),name)):require(name),m,m.exports);cache.set(file,m.exports);return m.exports;}
const {translateMessage}=load(fileURLToPath(new URL('../lib/i18n.ts',import.meta.url)));
const {DoshaSummary}=load(fileURLToPath(new URL('../components/dosha-summary.tsx',import.meta.url)));
function render(matches,status){return renderToStaticMarkup(React.createElement(DoshaSummary,{patterns:{manglik:{matched_houses:[1,2,4,7,8,12],anchors:matches.map((matched,i)=>({reference:['Ascendant','Moon','Venus'][i],mars_house:matched?1:3,matched})),practice:'Practise patient communication and volunteer for practical service; optional Tuesday reflection.'},kala_sarpa:{status,evidence:[{planet:'Sun',arc:'Rahu to Ketu',degrees_from_rahu:20}],practice:'Use grounding routines and optional prayer or meditation; no ritual is required to make the chart safe.'}}}));}
test('unmatched doshas and boundary cases do not receive dosha-specific remedies',()=>{
 for(const status of ['Not detected','Boundary-sensitive']){const html=render([false,false,false],status);assert.doesNotMatch(html,/Optional traditional remedy|Hanuman Chalisa|simple prayer to Shiva/);}
 assert.match(render([false,false,false],'Boundary-sensitive'),/Boundary case: not confirmed/);
});
test('secondary Manglik comparison is explicit and remedies follow the relevant match',()=>{
 const secondary=render([false,true,false],'Not detected');assert.match(secondary,/Moon or Venus comparison only/);assert.match(secondary,/not be presented as confirmed Manglik/);assert.match(secondary,/Hanuman Chalisa/);assert.doesNotMatch(secondary,/simple prayer to Shiva/);
 const matched=render([true,false,false],'Pattern detected');assert.match(matched,/simple prayer to Shiva/);assert.match(matched,/Cancellation rules have not been checked/);
});
test('every dosha result and remedy is entirely Hindi when Hindi is selected',()=>{
 language='hi';try{for(const [matches,status] of [[[false,false,false],'Not detected'],[[false,true,false],'Boundary-sensitive'],[[true,false,false],'Pattern detected']]){const text=render(matches,status).replace(/<[^>]*>/g,'').replace(/&[^;]+;/g,'');assert.doesNotMatch(text,/[a-z]/i);assert.match(text,/[\u0900-\u097f]/);}}finally{language='en';}
});
const {YogaSummary}=load(fileURLToPath(new URL('../components/yoga-summary.tsx',import.meta.url)));
const yogaData=JSON.parse(fs.readFileSync(new URL('./fixtures/yogas.json',import.meta.url),'utf8'));
test('yoga results show evidence and benefits only for matched rules',()=>{
 const matched=renderToStaticMarkup(React.createElement(YogaSummary,{yogas:yogaData}));
 assert.match(matched,/Traditional potential benefit/);assert.match(matched,/Why this result/);assert.match(matched,/Rule reference/);
 const absent=yogaData.map(y=>({...y,matched:false,benefit:null,conditions:y.conditions.map(c=>({...c,matched:false}))}));
 const html=renderToStaticMarkup(React.createElement(YogaSummary,{yogas:absent}));assert.doesNotMatch(html,/Traditional potential benefit/);assert.match(html,/None of the seven/);assert.match(html,/does not match/);
 const old=renderToStaticMarkup(React.createElement(YogaSummary,{}));assert.match(old,/unavailable/);assert.doesNotMatch(old,/None of the seven/);
});
test('all seven yoga names, rules, benefits and limitations render entirely in Hindi',()=>{
 language='hi';try{for(const data of [yogaData,yogaData.map(y=>({...y,matched:false,benefit:null}))]){const text=renderToStaticMarkup(React.createElement(YogaSummary,{yogas:data})).replace(/<[^>]*>/g,'').replace(/&[^;]+;/g,'');assert.doesNotMatch(text,/[a-z]/i);assert.match(text,/[\u0900-\u097f]/);}}finally{language='en';}
});

const {Journey}=load(fileURLToPath(new URL('../components/journey.tsx',import.meta.url)));
const journeyReport={timezone:'Asia/Kolkata',planets:[{name:'Mars',house:10,sign:'Aries'},{name:'Moon',house:4,sign:'Cancer'}],timeline:[
 {start:'2025-01-01T00:00:00Z',end:'2026-01-01T00:00:00Z',kind:'review',status:'Before birth',segments:[],sade_sati_windows:[]},
 {start:'2026-01-01T00:00:00Z',end:'2027-01-01T00:00:00Z',kind:'outlook',status:'Available',dominant_period:'Mars / Moon',segments:[{start:'2026-01-01T00:00:00Z',end:'2027-01-01T00:00:00Z',mahadasha:'Mars',antardasha:'Moon'}],sade_sati_windows:[]}
]};
test('journey starts at first outlook and renders evidence without a health score',()=>{
 const html=renderToStaticMarkup(React.createElement(Journey,{report:journeyReport}));
 assert.equal((html.match(/aria-pressed="true"/g)||[]).length,1);assert.match(html,/100%/);assert.match(html,/No data/);assert.match(html,/No health score is calculated/);assert.match(html,/Mars/);assert.match(html,/Natal house/);
 const empty={...journeyReport,timeline:[journeyReport.timeline[0]]};const absent=renderToStaticMarkup(React.createElement(Journey,{report:empty}));assert.match(absent,/No personal journey reading/);assert.doesNotMatch(absent,/Linked Dasha time/);
});
test('selected-year journey labels, dates and evidence render fully in Hindi',()=>{
 language='hi';try{const text=renderToStaticMarkup(React.createElement(Journey,{report:journeyReport})).replace(/<[^>]*>/g,'').replace(/&[^;]+;/g,'');assert.doesNotMatch(text,/[a-z]/i);assert.match(text,/[\u0900-\u097f]/);}finally{language='en';}
});
