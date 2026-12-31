import type { MetadataRoute } from "next";
import { PAGE_INFO, SITE_URL } from "../lib/seo";
export default function sitemap():MetadataRoute.Sitemap {return PAGE_INFO.map(page=>({url:SITE_URL+page.path}));}
