import assert from 'node:assert/strict';
import {test} from 'node:test';
import fs from 'node:fs';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url),ts=require('typescript'),m={exports:{}};
new Function('module','exports',ts.transpileModule(fs.readFileSync(new URL('../lib/learning.ts',import.meta.url),'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText)(m,m.exports);
const {LESSONS,HOUSES,HOUSE_GROUPS,PLANET_STUDY,housePlacement}=m.exports;
test('each natural relationship classifies all other classical planets exactly once',()=>{
 const names=PLANET_STUDY.map(p=>p.name);
 for(const p of PLANET_STUDY){assert.deepEqual([...p.friends,...p.neutral,...p.enemies].sort(),names.filter(n=>n!==p.name).sort());assert.equal((p.fallen-p.exalted+12)%12,6);assert.ok(p.peak>=0&&p.peak<30);}
 assert.ok(PLANET_STUDY.find(p=>p.name==='Moon').friends.includes('Mercury'));assert.ok(PLANET_STUDY.find(p=>p.name==='Mercury').enemies.includes('Moon'));
});
test('house lord examples distinguish houses from fixed sign ownership',()=>{
 assert.deepEqual(housePlacement(3,10),{sign:'Aries',lord:'Mars'});assert.deepEqual(housePlacement(6,1),{sign:'Libra',lord:'Venus'});assert.deepEqual(housePlacement(11,2),{sign:'Aries',lord:'Mars'});
 for(const args of [[-1,1],[12,1],[0,0],[0,13],[1.5,1]])assert.throws(()=>housePlacement(...args));
 assert.deepEqual(HOUSES.map(h=>h.number),Array.from({length:12},(_,i)=>i+1));
});
test('learning lessons have unique routes, valid references and complete Hindi copy',()=>{
 assert.equal(new Set(LESSONS.map(l=>l.slug)).size,6);
 const check=value=>{if(!value||typeof value!=='object')return;if('en'in value&&'hi'in value){assert.ok(value.en.trim());assert.match(value.hi,/[\u0900-\u097f]/);assert.doesNotMatch(value.hi,/[a-z]/i,value.en);}for(const child of Object.values(value))check(child);};check(m.exports);
 for(const group of HOUSE_GROUPS){assert.ok(group.houses.length>=3);assert.equal(new Set(group.houses).size,group.houses.length);assert.ok(group.houses.every(h=>h>=1&&h<=12));}
 for(const l of LESSONS){assert.ok(l.sections.length>=2);for(const source of l.sources)assert.ok(m.exports.LEARNING_SOURCES[source]?.url.startsWith('https://'));}
});
