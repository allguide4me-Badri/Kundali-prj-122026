import { LanguageProvider } from "../components/language";
import type { Metadata } from "next";
import { pageMetadata, WEBSITE_SCHEMA } from "../lib/seo";
import { AnalyticsConsent } from "../components/analytics-consent";
import "./globals.css";
import "./brand.css";
import "./readability.css";

export const metadata: Metadata = {
  ...pageMetadata("/"),
  metadataBase: new URL("https://grahaved.com"),
  applicationName: "Grahaved",
  title: {default:"Free Vedic Birth Chart & Kundali Calculator | Grahaved",template:"%s | Grahaved"},
  icons: {icon:"/icon.svg",apple:"/brand/grahaved-mark.png"},
  robots: {index:true,follow:true},
  verification: process.env.GOOGLE_SITE_VERIFICATION ? {google:process.env.GOOGLE_SITE_VERIFICATION} : undefined,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body><script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(WEBSITE_SCHEMA).replace(/</g,"\\u003c")}} /><LanguageProvider>{children}<AnalyticsConsent measurementId={process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID} /></LanguageProvider></body></html>;
}
