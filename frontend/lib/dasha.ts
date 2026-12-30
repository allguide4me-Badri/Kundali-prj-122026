import type { DashaPeriod } from "./types";

export function activeDasha(periods: DashaPeriod[], instant: number): DashaPeriod[] {
  if (!Number.isFinite(instant)) return [];
  const period = periods.find(p => Date.parse(p.visible_start) <= instant && instant < Date.parse(p.visible_end));
  return period ? [period, ...activeDasha(period.subperiods ?? [], instant)] : [];
}
