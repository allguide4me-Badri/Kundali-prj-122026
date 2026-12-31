import assert from 'node:assert/strict';
import { test } from 'node:test';
import fs from 'node:fs';
import { createRequire } from 'node:module';
const require=createRequire(import.meta.url), ts=require('typescript');
const compiled=ts.transpileModule(fs.readFileSync(new URL('../lib/dosha.ts',import.meta.url),'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText;
const module={exports:{}};new Function('module','exports',compiled)(module,module.exports);
const {doshaOverview}=module.exports;
function patterns(anchors,status='Not detected') {return {manglik:{anchors:anchors.map((matched,i)=>({reference:['Ascendant','Moon','Venus'][i],matched}))},kala_sarpa:{status}};}
test('dosha overview separates ascendant, secondary and unmatched Manglik checks',()=>{
 assert.equal(doshaOverview(patterns([true,false,false])).manglik,'matched');
 assert.equal(doshaOverview(patterns([false,true,false])).manglik,'secondary');
 assert.equal(doshaOverview(patterns([false,false,true])).manglik,'secondary');
 assert.equal(doshaOverview(patterns([false,false,false])).manglik,'clear');
 const p=patterns([false,true,false]);p.manglik.anchors.reverse();assert.equal(doshaOverview(p).manglik,'secondary');
});
test('uncertain and unknown Kala Sarpa results never become detected or clear',()=>{
 for(const status of ['Boundary-sensitive','Unknown'])assert.equal(doshaOverview(patterns([false,false,false],status)).kala,'review');
 assert.equal(doshaOverview(patterns([false,false,false],'Pattern detected')).kala,'matched');
 assert.equal(doshaOverview(patterns([false,false,false])).kala,'clear');
});
