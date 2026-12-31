import assert from 'node:assert/strict';
import {test} from 'node:test';
import fs from 'node:fs';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url),ts=require('typescript'),m={exports:{}};
new Function('module','exports',ts.transpileModule(fs.readFileSync(new URL('../lib/daily.ts',import.meta.url),'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText)(m,m.exports);
const {localDate}=m.exports;
test('daily default date follows selected timezone across the date line',()=>{
 const instant=new Date('2026-12-31T12:00:00Z');assert.equal(localDate(instant,'Pacific/Kiritimati'),'2027-01-01');assert.equal(localDate(instant,'America/New_York'),'2026-12-31');
});
test('daily date is stable across DST changes and never assumes browser timezone',()=>{
 assert.equal(localDate(new Date('2024-03-10T06:59:59Z'),'America/New_York'),'2024-03-10');assert.equal(localDate(new Date('2024-03-10T07:00:01Z'),'America/New_York'),'2024-03-10');
});
