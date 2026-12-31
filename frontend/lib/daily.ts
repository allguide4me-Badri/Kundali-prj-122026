import type { Planet } from "./types";
export interface DailyElement {number: number; name: string; ends_at: string; paksha?: string}
export interface DailyReport {
  date: string; timezone: string; latitude: number; longitude: number; instant: string; local_time: string;
  ayanamsa: string; nodes: string; sunrise: string | null; sunset: string | null;
  rahu_kalam: {start: string; end: string; part: number} | null;
  panchang_at: string; panchang_basis: string; weekday: string;
  panchang: Record<"tithi" | "nakshatra" | "yoga" | "karana",DailyElement>;
  planets: Planet[]; engine: {name: string; version: string}; sunrise_method: string; sources: string[];
}

export function localDate(instant: Date, timezone: string) {
  const parts = new Intl.DateTimeFormat("en-CA",{timeZone:timezone,year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(instant);
  return ["year","month","day"].map(key => parts.find(p => p.type===key)!.value).join("-");
}
