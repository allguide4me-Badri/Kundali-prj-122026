// SPDX-License-Identifier: AGPL-3.0-only
import {createHash} from "node:crypto";
import {execFileSync} from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import {fileURLToPath} from "node:url";

export const repository="https://github.com/allguide4me-Badri/Kundali-prj-122026";
const sha256=data=>createHash("sha256").update(data).digest("hex");

function npmNotices(root) {
  const lock=JSON.parse(fs.readFileSync(path.join(root,"frontend/package-lock.json"),"utf8"));
  const packages=[];
  for(const [relative,entry] of Object.entries(lock.packages)) {
    if(!relative)continue;
    const directory=path.join(root,"frontend",relative),files=[];
    if(!fs.existsSync(directory))continue; // Optional targets not in this build.
    function walk(dir) {
      for(const item of fs.readdirSync(dir,{withFileTypes:true})) {
        const file=path.join(dir,item.name);
        if(item.isDirectory()&&item.name!=="node_modules")walk(file);
        else if(item.isFile()&&/^(?:licen[cs]e|notice|copying|copyright)(?:[._-].*)?$/i.test(item.name)) {
          const data=fs.readFileSync(file);
          if(data.includes(0))continue;
          files.push({path:path.relative(directory,file).replaceAll("\\","/"),text:data.toString("utf8")});
        }
      }
    }
    walk(directory);
    packages.push({path:relative,version:entry.version,license:entry.license,files});
  }
  return {scope:"Installed npm packages and their bundled notice files for this build; original licences retained",packages};
}

export async function prepareSource({root,output=path.join(root,"frontend/public/source"),cache=path.join(root,".local-logs/source-cache"),fetchSource=fetch,expectedRevision}={}) {
  const git=(...args)=>execFileSync("git",["-c",`safe.directory=${root.replaceAll("\\","/")}`,...args],{cwd:root,maxBuffer:96*1024*1024});
  const revision=git("rev-parse","--verify","HEAD").toString().trim();
  if(!/^[a-f0-9]{40}$/.test(revision))throw Error("Cannot identify the release commit");
  if(expectedRevision && expectedRevision.toLowerCase()!==revision)throw Error("Deployment commit does not match source checkout");
  if(git("status","--porcelain","--untracked-files=no").toString().trim())throw Error("Commit tracked changes before building: source must match the release");
  const licence=fs.readFileSync(path.join(root,"LICENSE"));
  if(!licence.includes("GNU AFFERO GENERAL PUBLIC LICENSE"))throw Error("AGPL release licence is missing");
  const engine=JSON.parse(fs.readFileSync(path.join(root,"third_party/sources.json"),"utf8")).pyswisseph3;
  const lock=fs.readFileSync(path.join(root,"requirements.lock.txt"),"utf8");
  if(!lock.split(/\r?\n/).includes(`pyswisseph3==${engine.version}`))throw Error("Swiss source version does not match the runtime lock");
  fs.mkdirSync(cache,{recursive:true});
  const cached=path.join(cache,engine.filename);
  let source=fs.existsSync(cached)?fs.readFileSync(cached):null;
  if(!source || source.length!==engine.bytes || sha256(source)!==engine.sha256) {
    const response=await fetchSource(engine.url,{signal:AbortSignal.timeout(60000)});
    if(!response.ok)throw Error(`Engine source download failed (${response.status})`);
    if(Number(response.headers.get("content-length"))>32*1024*1024)throw Error("Unexpected engine source size");
    const reader=response.body.getReader(),chunks=[];let size=0;
    while(true){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>32*1024*1024){await reader.cancel();throw Error("Engine source exceeds transfer limit");}chunks.push(value);}
    source=Buffer.concat(chunks);
    if(source.length!==engine.bytes || sha256(source)!==engine.sha256)throw Error("Engine source checksum or size mismatch");
    fs.writeFileSync(cached,source);
  }
  // Git exports tracked files only: ignored credentials, logs, customer data
  // and the user's untracked audit cannot accidentally enter this archive.
  const archive=git("archive","--format=tar.gz",`--prefix=grahaved-${revision}/`,revision);
  fs.mkdirSync(output,{recursive:true});
  const applicationFile=`grahaved-${revision}.tar.gz`;
  fs.writeFileSync(path.join(output,applicationFile),archive);
  fs.writeFileSync(path.join(output,engine.filename),source);
  fs.writeFileSync(path.join(output,"AGPL-3.0.txt"),licence);
  fs.writeFileSync(path.join(output,"npm-notices.json"),JSON.stringify(npmNotices(root),null,2)+"\n");
  const info={license:"AGPL-3.0-only",revision,repository:`${repository}/tree/${revision}`,
    application:{url:`/source/${applicationFile}`,sha256:sha256(archive),bytes:archive.length},
    engine:{url:`/source/${engine.filename}`,sha256:engine.sha256,bytes:source.length},
    licenceUrl:"/source/AGPL-3.0.txt",npmNoticesUrl:"/source/npm-notices.json"};
  fs.writeFileSync(path.join(output,"release.json"),JSON.stringify(info,null,2)+"\n");
  return info;
}

if(process.argv[1] && path.resolve(process.argv[1])===fileURLToPath(import.meta.url)) {
  const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),"../..");
  const info=await prepareSource({root,expectedRevision:process.env.SOURCE_REVISION||process.env.RENDER_GIT_COMMIT});
  console.log(`Prepared AGPL source offer for ${info.revision}`);
}
