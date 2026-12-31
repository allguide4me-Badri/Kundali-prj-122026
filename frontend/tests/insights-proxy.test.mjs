import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import { POST } from "../app/api/insights/route.ts";
const originalFetch=globalThis.fetch;
const originalBackend=process.env.BACKEND_URL;
const originalRender=process.env.RENDER;
afterEach(()=>{globalThis.fetch=originalFetch;for(const [key,value] of [["BACKEND_URL",originalBackend],["RENDER",originalRender]]){if(value===undefined)delete process.env[key];else process.env[key]=value;}});
const request=(body='{"as_of":"2026-12-30"}')=>new Request('http://localhost/api/insights',{method:'POST',body,headers:{'Content-Type':'application/json'}});
test('insights forwards the selected date and preserves the report',async()=>{
 process.env.BACKEND_URL='https://example-api.onrender.com/';
 const report={timeline:[{kind:'outlook'}],sade_sati:{active:true}};
 globalThis.fetch=async(url,options)=>{assert.equal(url,'https://example-api.onrender.com/api/v1/charts/insights');assert.equal(JSON.parse(options.body).as_of,'2026-12-30');assert.equal(options.cache,'no-store');return Response.json(report);};
 const result=await POST(request());assert.equal(result.status,200);assert.deepEqual(await result.json(),report);
});
test('insights preserves validation errors',async()=>{process.env.BACKEND_URL='https://example-api.onrender.com';globalThis.fetch=async()=>Response.json({error:{message:'Invalid reference date'}},{status:422});const result=await POST(request());assert.equal(result.status,422);});
test('insights rejects malformed JSON',async()=>{const result=await POST(request('{'));assert.equal(result.status,400);});
test('insights reports missing hosted configuration',async()=>{delete process.env.BACKEND_URL;process.env.RENDER='true';const result=await POST(request());assert.equal(result.status,503);assert.equal((await result.json()).error.code,'configuration_error');});
