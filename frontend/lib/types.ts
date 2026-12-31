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

export interface BirthRequest {
  local_datetime: string; timezone: string; latitude: number; longitude: number;
  ayanamsa: string; nodes: string; fold: number | null;
}
export interface SaturnWindow { start: string; end: string; sign: number; phase: string; house_from_moon: number; entry_motion: string; }
export interface SaturnCycle { start: string; end: string; start_complete: boolean; end_complete: boolean; windows: SaturnWindow[]; }
export interface PlanetInsight {
  name: string; sign: string; house: number; nakshatra: string; pada: number; nakshatra_lord: string;
  sign_lord: string; nature: string; moon_phase: string | null; themes: string; house_topic: string;
  evidence: string; constructive_focus: string; watchpoint: string; optional_practice: string;
}
export interface OutlookYear {
  start: string; end: string; kind: "review" | "outlook"; status: string; dominant_period?: string; coverage_note?: string;
  evidence?: string; traditional_theme?: string; constructive_focus?: string; watchpoint?: string;
  segments: {start: string; end: string; mahadasha: string; antardasha: string}[];
  sade_sati_windows: {start: string; end: string; phase: string; saturn_sign: string}[];
}
export interface InsightsReport {
  reference: string; timezone: string; birth: string; ayanamsa: string; nodes: string;
  report_start: string; report_end: string; year_days: number;
  current_dasha: {lord: string; start: string; end: string}[];
  sade_sati: {active: boolean; phase: string | null; saturn_sign: string; natal_moon_sign: string;
    house_from_moon: number; dhaiya_active: boolean; current_or_next_cycle: SaturnCycle | null;
    next_active_window: SaturnWindow | null; cycles: SaturnCycle[]; method: string;
    boundary_tolerance_seconds: number; search_start: string; search_end: string};
  patterns: {
    yogas?: YogaCheck[];
    manglik: {name: string; status: string; matched_houses: number[]; anchors: {reference: string; mars_house: number; matched: boolean}[]; rule: string; limitation: string; practice: string};
    kala_sarpa: {name: string; status: string; evidence: {planet: string; degrees_from_rahu: number; arc: string}[]; rule: string; limitation: string; practice: string};
    supportive_pattern: {name: string; status: string; evidence: string; limitation: string; focus: string};
    sign_dignities: {planet: string; sign: string; status: string}[]; scope: string;
  };
  planets: PlanetInsight[]; timeline: OutlookYear[];
  events: {at: string; kind: string; title: string}[];
  remedies: {planet: string; practice: string}[];
  sources: {title: string; url: string}[]; interpretation_note: string; remedy_note: string;
}

export interface YogaCheck {
  id: string; name: string; matched: boolean;
  conditions: {label: string; matched: boolean}[];
  placements: {planet: string; sign: string; degrees: number; house: number}[];
  jupiter_house_from_moon: number | null;
  qualifying_signs?: string[];
  benefit: string | null; limitation: string; source: string;
}

export interface PlaceCountry { code: string; name: string; places: number; }
export interface GeoPlace {
  id: number; name: string; name_hi: string | null; latitude: number; longitude: number;
  timezone: string; region: string; district: string; country_code: string; country: string;
}
