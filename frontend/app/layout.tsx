import { LanguageProvider } from "../components/language";
import type { Metadata } from "next";
import "./globals.css";
import "./brand.css";
import "./readability.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://grahaved.com"),
  applicationName: "Grahaved",
  title: { default: "Grahaved · Your celestial blueprint", template: "%s | Grahaved" },
  description: "Explore your Vedic birth chart, planetary positions, and the current sky with Grahaved. Powered by Swiss Ephemeris.",
  alternates: { canonical: "/" },
  icons: { icon: "/icon.svg", apple: "/brand/grahaved-mark.png" },
  openGraph: {
    type: "website", url: "https://grahaved.com", siteName: "Grahaved",
    title: "Grahaved · Your celestial blueprint",
    description: "Vedic wisdom. A clearer view of your sky.",
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "Grahaved — Vedic wisdom. A clearer view of your sky." }],
  },
  twitter: { card: "summary_large_image", title: "Grahaved · Your celestial blueprint", images: ["/opengraph-image"] },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body><LanguageProvider>{children}</LanguageProvider></body></html>;
}
