import fs from "node:fs";
import path from "node:path";
import {SourcePage} from "../../components/source";
import {pageMetadata} from "../../lib/seo";
import type {ReleaseSource} from "../../lib/source";

export const metadata=pageMetadata("/source");
export default function Page() {
  const manifest=path.join(process.cwd(),"public/source/release.json");
  if(!fs.existsSync(manifest)) {
    if(process.env.NODE_ENV==="production")throw Error("Build the release source offer before production");
    return <SourcePage release={null} />;
  }
  const release=JSON.parse(fs.readFileSync(manifest,"utf8")) as ReleaseSource;
  return <SourcePage release={release} />;
}
