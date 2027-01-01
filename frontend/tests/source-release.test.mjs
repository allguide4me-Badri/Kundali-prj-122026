import assert from "node:assert/strict";
import {test} from "node:test";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import {execFileSync} from "node:child_process";
import {createHash} from "node:crypto";
import {gunzipSync} from "node:zlib";
import {prepareSource} from "../scripts/prepare-source.mjs";

function fixture() {
  const root=fs.mkdtempSync(path.join(os.tmpdir(),"grahaved-source-"));
  const git=(...args)=>execFileSync("git",args,{cwd:root,stdio:["ignore","pipe","pipe"]}).toString().trim();
  git("init");git("config","user.name","Source test");git("config","user.email","source-test@example.invalid");git("config","core.autocrlf","false");
  fs.mkdirSync(path.join(root,"third_party"));
  fs.mkdirSync(path.join(root,"frontend"));
  fs.writeFileSync(path.join(root,"frontend/package-lock.json"),JSON.stringify({packages:{}}));
  fs.writeFileSync(path.join(root,"LICENSE"),"GNU AFFERO GENERAL PUBLIC LICENSE\n");
  fs.writeFileSync(path.join(root,"README.md"),"Committed source\n");
  fs.writeFileSync(path.join(root,".gitignore"),"private.env\nfrontend/public/source/\n");
  fs.writeFileSync(path.join(root,"requirements.lock.txt"),"pyswisseph3==3.2.1\n");
  const engine=Buffer.from("synthetic engine source fixture"),hash=createHash("sha256").update(engine).digest("hex");
  fs.writeFileSync(path.join(root,"third_party/sources.json"),JSON.stringify({pyswisseph3:{version:"3.2.1",filename:"engine.tar.gz",url:"https://example.invalid/engine.tar.gz",bytes:engine.length,sha256:hash}}));
  git("add",".");git("commit","-m","Source fixture");
  return {root,git,engine,cleanup:()=>fs.rmSync(root,{recursive:true,force:true})};
}

test("release source matches the commit and excludes ignored/untracked private files",async()=>{
  const f=fixture();
  try {
    fs.writeFileSync(path.join(f.root,"private.env"),"PRIVATE_FIXTURE=not-for-publication");
    fs.writeFileSync(path.join(f.root,"untracked.txt"),"untracked-private-fixture");
    const fetchSource=async()=>new Response(f.engine,{headers:{"content-length":String(f.engine.length)}});
    const info=await prepareSource({root:f.root,fetchSource});
    assert.equal(info.revision,f.git("rev-parse","HEAD"));
    const output=path.join(f.root,"frontend/public/source");
    const archive=fs.readFileSync(path.join(output,path.basename(info.application.url)));
    const tar=gunzipSync(archive).toString("utf8");
    assert.ok(tar.includes("Committed source"));assert.ok(tar.includes("LICENSE"));
    assert.ok(!tar.includes("PRIVATE_FIXTURE"));assert.ok(!tar.includes("untracked-private-fixture"));
    assert.equal(createHash("sha256").update(archive).digest("hex"),info.application.sha256);
    assert.deepEqual(fs.readFileSync(path.join(output,"engine.tar.gz")),f.engine);
    await prepareSource({root:f.root,fetchSource:async()=>{throw Error("Verified cache must avoid downloads");}});
  } finally {f.cleanup();}
});

test("a dirty tracked tree cannot produce a misleading release source archive",async()=>{
  const f=fixture();
  try {fs.writeFileSync(path.join(f.root,"README.md"),"Uncommitted change\n");await assert.rejects(prepareSource({root:f.root}),/Commit tracked changes/);}
  finally {f.cleanup();}
});

test("engine source checksum failures block release generation",async()=>{
  const f=fixture();
  try {await assert.rejects(prepareSource({root:f.root,fetchSource:async()=>new Response("incorrect source")}),/checksum or size mismatch/);}
  finally {f.cleanup();}
});

test("deployment and archived source must name the same commit",async()=>{
  const f=fixture();
  try {await assert.rejects(prepareSource({root:f.root,expectedRevision:"0".repeat(40)}),/Deployment commit does not match/);}
  finally {f.cleanup();}
});
