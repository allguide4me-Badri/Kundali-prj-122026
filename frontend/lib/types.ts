export interface Planet {
  name: string; longitude: number; sign: string; sign_number: number; degrees_in_sign: number;
  nakshatra: string; pada: number; house: number; daily_speed: number;
  motion: "direct" | "retrograde"; dignity: string;
}
export interface Positions {
  charts: DivisionalChart[];
  dasha: Dasha;
  timezone: string; utc: string; local_time: string; ayanamsa: string; ayanamsa_degrees: number;
  ascendant_longitude: number; nodes: string; engine: { name: string; version: string }; planets: Planet[];
}

export interface DivisionalChart {
  division: number; name: string; method: string; ascendant_longitude: number;
  ascendant_sign: string; house_system: "whole_sign";
  planets: Pick<Planet, "name" | "longitude" | "sign" | "sign_number" | "degrees_in_sign" | "house" | "dignity">[];
}

export interface DashaPeriod {
  lord: string; start: string; end: string; visible_start: string; visible_end: string;
  subperiods?: DashaPeriod[];
}
export interface Dasha {
  system: string; year_days: number; birth: string; birth_nakshatra: string;
  birth_lord: string; balance_years: number; balance_days: number;
  coverage_start: string; coverage_end: string; periods: DashaPeriod[];
}
