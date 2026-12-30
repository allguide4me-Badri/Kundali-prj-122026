export interface Planet {
  name: string; longitude: number; sign: string; sign_number: number; degrees_in_sign: number;
  nakshatra: string; pada: number; house: number; daily_speed: number;
  motion: "direct" | "retrograde"; dignity: string;
}
export interface Positions {
  utc: string; local_time: string; ayanamsa: string; ayanamsa_degrees: number;
  ascendant_longitude: number; nodes: string; engine: { name: string; version: string }; planets: Planet[];
}
