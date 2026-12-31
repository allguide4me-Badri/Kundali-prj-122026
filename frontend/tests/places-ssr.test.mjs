import assert from "node:assert/strict";
import { test } from "node:test";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
const require=createRequire(import.meta.url),ts=require('typescript');
const cache=new Map();
function load(file){if(!path.extname(file))file=fs.existsSync(file+'.tsx')?file+'.tsx':file+'.ts';if(file.endsWith('.json'))return JSON.parse(fs.readFileSync(file,'utf8'));if(cache.has(file))return cache.get(file);const module={exports:{}};const output=ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX,target:ts.ScriptTarget.ES2020,esModuleInterop:true}}).outputText;new Function('require','module','exports',output)(name=>name.startsWith('.')?load(path.resolve(path.dirname(file),name)):require(name),module,module.exports);cache.set(file,module.exports);return module.exports;}
const {PlacePicker}=load(fileURLToPath(new URL('../components/place-picker.tsx',import.meta.url)));
const seed=JSON.parse(fs.readFileSync(new URL('../lib/default-place.json',import.meta.url),'utf8'));
const {createElement}=require('react');const {renderToStaticMarkup}=require('react-dom/server');
test('initial country markup is independent of Node/browser ICU region-name differences',()=>{
 const props={country:'IN',query:seed.name,selected:seed,manual:false,onCountry:()=>{},onQuery:()=>{},onSelect:()=>{},onManual:()=>{}};
 const before=renderToStaticMarkup(createElement(PlacePicker,props));
 const original=Intl.DisplayNames.prototype.of;
 try{Intl.DisplayNames.prototype.of=function(){return 'Different runtime country name';};assert.equal(renderToStaticMarkup(createElement(PlacePicker,props)),before);}finally{Intl.DisplayNames.prototype.of=original;}
 assert.match(before,/value="US"/);assert.match(before,/India/);assert.doesNotMatch(before,/Different runtime country name/);
});
