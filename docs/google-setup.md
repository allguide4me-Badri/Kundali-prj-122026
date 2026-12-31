# Google Search and Analytics setup

The site has canonical page metadata, an XML sitemap, robots guidance, structured website/organisation data, and optional GA4 traffic measurement. These files help discovery; they do not guarantee indexing, rankings or visitor numbers. Google account verification has not been completed and no GA4 measurement ID is configured yet.

## Search Console

1. Sign in to [Google Search Console](https://search.google.com/search-console) with the Google account that should own Grahaved.
2. Add the URL-prefix property `https://grahaved.com/`. Choose the HTML-tag verification method and copy only the `content` value from the verification meta tag. Alternatively, a Domain property can be verified using the DNS TXT value Google supplies in Cloudflare; a Domain property cannot use HTML-tag verification.
3. In Render, open `grahaved-web` > Environment. Set `GOOGLE_SITE_VERIFICATION` to that content value and save/redeploy. Do not paste the entire HTML tag.
4. Return to Search Console and choose Verify. Confirm the live home page contains the verification tag.
5. In Indexing > Sitemaps submit `https://grahaved.com/sitemap.xml`. Use URL Inspection for the home, daily and learning pages to check availability and request indexing where appropriate.
6. Monitor search impressions, clicks, queries and indexing errors. The sitemap contains only public canonical pages, not query parameters or calculation API URLs. Cloudflare may serve its own robots additions; confirm the published file still allows the public pages and advertises the sitemap.

## Google Analytics 4

1. Open [Google Analytics](https://analytics.google.com/) and create an account/property for Grahaved. Choose your desired reporting timezone and currency. The account owner must review Google's terms.
2. Add a Web data stream for `https://grahaved.com`, then copy its Measurement ID beginning `G-`.
3. Turn **Enhanced measurement OFF** for this stream. The app sends explicit page-view events; automatic forms, site search, outbound-click and history-change measurement are not part of this integration. Do not add another Google tag or Tag Manager installation alongside this one.
4. On Render `grahaved-web`, set `NEXT_PUBLIC_GA_MEASUREMENT_ID` to that ID, then rebuild/redeploy. A restart alone does not rebuild public variables.
5. Visit the live site and select Allow analytics. Check the GA4 Realtime/Debug tools and the browser network panel. Declining must produce no Google tag request. Test analytics withdrawal under Analytics preferences in the footer.

## What the app measures

The tag loads only after opt-in and only when a valid ID is configured. A saved browser preference is respected, and Global Privacy Control keeps collection off. Advertising storage/user data/personalisation and Google signals are disabled in the tag configuration. Explicit page-view events contain allowlisted public paths and public page titles; query strings, fragments, referrer paths, input values, names, birth details, exact locations and generated readings are omitted. Referrer origins are retained. Google still receives technical network/browser data when its tag loads. See `/privacy` for the visitor-facing explanation.

The app provides the integration and preference controls, not a guarantee of compliance with every jurisdiction or of complete anonymous measurement. Hosting/network logs are separate. Consent-denied visitors are not counted by this integration, so analytics counts will not equal all HTTP requests.

## Validation

Check `https://grahaved.com/robots.txt`, `/sitemap.xml`, each page canonical and Open Graph URL, and the page-specific title before and after hydration. A temporary fake GA ID and intercepted tag script can be used locally to test consent without sending test traffic to Google. Never leave that fake ID in a production build. The committed `.env.example` contains placeholders only.

Sources: [Google sitemap guidance](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap), [Search Console setup](https://developers.google.com/search/docs/monitor-debug/search-console-start), [GA4 setup](https://developers.google.com/analytics/devguides/collection/ga4), [consent mode](https://developers.google.com/tag-platform/security/guides/consent).
