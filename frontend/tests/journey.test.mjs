import assert from 'node:assert/strict';
import {test} from 'node:test';
import fs from 'node:fs';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url),ts=require('typescript'),m={exports:{}};
new Function('module','exports',ts.transpileModule(fs.readFileSync(new URL('../lib/journey.ts',import.meta.url),'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText)(m,m.exports);
const {journeyYear}=m.exports;
const start='2026-01-01T00:00:00Z',mid='2026-07-02T12:00:00Z',end='2027-01-01T00:00:00Z';
const people=[{name:'Mars',house:10},{name:'Moon',house:4},{name:'Mercury',house:6},{name:'Venus',house:5}];
function segment(a,b,mahadasha,antardasha){return {start:a,end:b,mahadasha,antardasha};}
function year(segments){return {start,end,segments};}
test('topic time is counted once even when both lords link to the same topic',()=>{
 const value=journeyYear(year([segment(start,mid,'Mars','Mercury'),segment(mid,end,'Moon','Venus')]),people);
 assert.equal(value.career,.5);assert.equal(value.family,.5);assert.equal(value.coverage,1);
});
test('career and family overlap and missing coverage stays null',()=>{
 const both=journeyYear(year([segment(start,end,'Mars','Moon')]),people);assert.equal(both.career,1);assert.equal(both.family,1);
 const empty=journeyYear(year([]),people);assert.equal(empty.career,null);assert.equal(empty.family,null);assert.equal(empty.coverage,0);
});
test('partial birth-year coverage uses only covered dates and clips outside intervals',()=>{
 const value=journeyYear(year([segment(mid,'2028-01-01T00:00:00Z','Mars','Venus')]),people);assert.equal(value.career,1);assert.equal(value.family,0);assert.equal(value.coverage,.5);
});
test('invalid and reversed dates never produce graph values',()=>{
 assert.equal(journeyYear(year([segment(end,start,'Mars','Moon'),segment('invalid',end,'Mars','Moon')]),people).career,null);
});
