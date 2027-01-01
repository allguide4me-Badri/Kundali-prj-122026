import assert from 'node:assert/strict';
import {test} from 'node:test';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url),ts=require('typescript');
function moduleAt(file,cache=new Map()) {if(!path.extname(file))file+='.ts';if(cache.has(file))return cache.get(file);const m={exports:{}};cache.set(file,m.exports);new Function('require','module','exports',ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText)(name=>name.startsWith('.')?moduleAt(path.resolve(path.dirname(file),name),cache):require(name),m,m.exports);cache.set(file,m.exports);return m.exports;}
const {PAGE_INFO,pageMetadata,WEBSITE_SCHEMA}=moduleAt(fileURLToPath(new URL('../lib/seo.ts',import.meta.url)));
test('public pages have unique self-canonicals, descriptions and matching social URLs',()=>{
 assert.equal(PAGE_INFO.length,12);assert.equal(new Set(PAGE_INFO.map(p=>p.path)).size,12);assert.ok(PAGE_INFO.some(p=>p.path==='/source'));
 for(const p of PAGE_INFO){const meta=pageMetadata(p.path);assert.equal(meta.alternates.canonical,p.path);assert.equal(meta.openGraph.url,'https://grahaved.com'+p.path);assert.ok(meta.description.length>25);assert.equal(meta.description,p.description.en);assert.ok(p.title.hi&&!/[a-z]/i.test(p.title.hi));}
 assert.ok(WEBSITE_SCHEMA['@graph'].some(x=>x['@type']==='WebSite'));assert.equal(JSON.stringify(WEBSITE_SCHEMA).includes('SearchAction'),false);
});
test('sitemap includes only canonical public pages and robots links it',()=>{
 const sitemap=moduleAt(fileURLToPath(new URL('../app/sitemap.ts',import.meta.url))).default();
 const robots=moduleAt(fileURLToPath(new URL('../app/robots.ts',import.meta.url))).default();
 assert.deepEqual(sitemap.map(x=>x.url),PAGE_INFO.map(p=>'https://grahaved.com'+p.path));assert.ok(sitemap.every(p=>!p.url.includes('?')&&!p.url.includes('/api/')));assert.equal(robots.sitemap,'https://grahaved.com/sitemap.xml');assert.equal(robots.rules.disallow,'/api/');
});
function analytics(){return moduleAt(fileURLToPath(new URL('../lib/analytics.ts',import.meta.url)));}
test('analytics accepts only known public paths and strips queries, fragments and referrer searches',()=>{
 const a=analytics();assert.equal(a.validMeasurementId('G-ABC1234567'),true);assert.equal(a.validMeasurementId('UA-1234'),false);assert.equal(a.validMeasurementId('G-ABC123<script>'),false);
 assert.deepEqual(a.trafficPage('/daily?name=Private&birth=1990#secret'),{page_location:'https://grahaved.com/daily',page_title:'Daily Panchang, Rahu Kalam & Planetary Positions | Grahaved'});assert.equal(a.trafficPage('/api/positions'),null);assert.equal(a.trafficPage('/person/Private'),null);
 assert.equal(a.referrerOrigin('https://www.google.com/search?q=Private'),'https://www.google.com/');assert.equal(a.referrerOrigin('javascript:private()'),'');
});
test('analytics sends explicit public page views and disabling stops future events',()=>{
 const oldWindow=globalThis.window,oldDocument=globalThis.document,deleted=[];
 globalThis.window={location:{pathname:'/daily',hostname:'grahaved.com',search:'?birth=Private'}};
 globalThis.document={referrer:'https://example.com/private?q=secret'};Object.defineProperty(globalThis.document,'cookie',{get:()=> '_ga=one; _ga_ABC=two; other=keep',set:value=>deleted.push(value)});
 try{const a=analytics(),id='G-ABC1234567';assert.equal(a.sendTrafficPageView(id,'/daily'),false);a.prepareAnalytics(id);a.prepareAnalytics(id);const queue=window.dataLayer.map(x=>Array.from(x));assert.equal(queue.filter(x=>x[0]==='config').length,1);const config=queue.find(x=>x[0]==='config')[2];assert.equal(config.send_page_view,false);assert.equal(config.allow_google_signals,false);assert.equal(config.page_referrer,'https://example.com/');assert.equal(queue.find(x=>x[0]==='consent')[2].ad_storage,'denied');assert.equal(a.sendTrafficPageView(id,'/daily?birth=private'),true);assert.equal(JSON.stringify(window.dataLayer).includes('private'),false);a.disableAnalytics(id);assert.equal(a.sendTrafficPageView(id,'/daily'),false);assert.ok(deleted.length>0);assert.ok(deleted.every(c=>c.startsWith('_ga')));}finally{globalThis.window=oldWindow;globalThis.document=oldDocument;}
});
