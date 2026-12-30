import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = { title: "Jyotish · Your celestial blueprint", description: "Explore your Vedic birth chart with Swiss Ephemeris calculations." };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
