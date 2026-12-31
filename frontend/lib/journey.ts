import type { OutlookYear, PlanetInsight } from "./types";

// Editorial planning groups, not a classical yoga, event likelihood or strength score.
export const JOURNEY_HOUSES = { career: [2, 6, 10, 11], family: [2, 4, 7] } as const;

export function journeyYear(year: OutlookYear, planets: Pick<PlanetInsight, "name" | "house">[]) {
  const houses = new Map(planets.map(p => [p.name, p.house]));
  let covered = 0, career = 0, family = 0;
  const from = Date.parse(year.start), to = Date.parse(year.end);
  for (const segment of year.segments) {
    const lo = Math.max(from, Date.parse(segment.start)), hi = Math.min(to, Date.parse(segment.end));
    if (!Number.isFinite(lo) || !Number.isFinite(hi) || hi <= lo) continue;
    const duration = hi - lo;
    covered += duration;
    const occupied = [houses.get(segment.mahadasha), houses.get(segment.antardasha)];
    if (occupied.some(h => h !== undefined && (JOURNEY_HOUSES.career as readonly number[]).includes(h))) career += duration;
    if (occupied.some(h => h !== undefined && (JOURNEY_HOUSES.family as readonly number[]).includes(h))) family += duration;
  }
  return { career: covered ? career / covered : null, family: covered ? family / covered : null,
    coverage: to > from ? Math.min(1, covered / (to - from)) : 0 };
}
