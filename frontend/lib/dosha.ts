import type { InsightsReport } from "./types";

export function doshaOverview(patterns: InsightsReport["patterns"]) {
  const primary = patterns.manglik.anchors.find(a => a.reference === "Ascendant")?.matched;
  const secondary = patterns.manglik.anchors.some(a => a.reference !== "Ascendant" && a.matched);
  const manglik = primary ? "matched" : secondary ? "secondary" : "clear";
  const kala = patterns.kala_sarpa.status === "Pattern detected" ? "matched"
    : patterns.kala_sarpa.status === "Not detected" ? "clear" : "review";
  return { manglik, kala } as const;
}
