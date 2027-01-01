"use client";
import {PublicHeader} from "./public-header";
import {useLanguage} from "./language";
import {SOURCE_REPOSITORY,type ReleaseSource} from "../lib/source";

export function SourcePage({release}:{release:ReleaseSource|null}) {
  const {localize}=useLanguage();
  return localize(<main className="daily-shell"><PublicHeader /><article className="panel daily-intro privacy-copy">
    <h1>Source code &amp; licence</h1>
    <p>Grahaved is free software under the GNU Affero General Public License, version 3. You may redistribute and modify it under that licence.</p>
    <p>This software comes without any warranty, including implied warranties of merchantability or fitness for a particular purpose.</p>
    <p>Copyright © 2026–2027 Grahaved contributors.</p>
    {release ? <>
      <h2>Source for this release</h2>
      <ul><li><a href={release.application.url} download>Download application source</a></li>
        <li><a href={release.engine.url} download>Download calculation engine source</a></li>
        <li><a href={release.licenceUrl}>Read the full licence</a></li></ul>
      <p><a href={release.repository}>View this release on GitHub</a></p>
      <p><span>Release commit</span>: <code translate="no">{release.revision}</code></p>
    </> : <><p>Release downloads are prepared during a production build. The repository contains the development source.</p><p><a href={`${SOURCE_REPOSITORY}/tree/dev`}>View development source</a></p><p><a href={`${SOURCE_REPOSITORY}/blob/dev/LICENSE`}>Read the full licence</a></p></>}
    <h2>Third-party notices</h2>
    <p>Third-party software and datasets retain their own licences and attribution notices.</p>
    {release&&<p><a href={release.npmNoticesUrl} download>Download frontend dependency notices</a></p>}
    <p><a href={`${(release?.repository??`${SOURCE_REPOSITORY}/tree/dev`).replace("/tree/","/blob/")}/THIRD_PARTY_NOTICES.md`}>Read third-party notices</a></p>
    <p>Sharing application source does not publish your birth details, passwords or private credentials.</p>
  </article></main>);
}
