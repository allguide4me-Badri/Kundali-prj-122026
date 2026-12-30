import type { Planet } from "../lib/types";

const symbols: Record<string, string> = { Sun: "Su", Moon: "Mo", Mars: "Ma", Mercury: "Me", Jupiter: "Ju", Venus: "Ve", Saturn: "Sa", Rahu: "Ra", Ketu: "Ke" };
const centers = [[200, 101], [100, 49], [49, 100], [100, 200], [49, 300], [100, 351], [200, 300], [300, 351], [351, 300], [300, 200], [351, 100], [300, 49]];

export function KundaliChart({ planets, ascendant, selected, onSelect, south, chartLabel }: { planets: Planet[]; ascendant: number; selected: string | null; onSelect: (name: string) => void; south: boolean; chartLabel: string }) {
  const lagna = Math.floor(ascendant / 30);
  function occupants(house: number) {
    return planets.filter(p => p.house === house);
  }
  if (south) {
    const signs = [11, 0, 1, 2, 10, -1, -1, 3, 9, -1, -1, 4, 8, 7, 6, 5];
    return <div className="south-chart" aria-label={`${chartLabel} South Indian whole-sign chart`}>{signs.map((sign, index) => sign < 0 ? <div key={index} className="south-empty">{index === 5 && <span>ॐ</span>}</div> : <div key={index} className="south-cell"><small>{["Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo", "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces"][sign]} {sign === lagna ? " · Asc" : ""}</small><div>{planets.filter(p => p.sign_number === sign + 1).map(p => <button key={p.name} onClick={() => onSelect(p.name)} className={selected === p.name ? "selected-planet" : ""}>{symbols[p.name]}{p.motion === "retrograde" ? " ℞" : ""}</button>)}</div></div>)}</div>;
  }
  return <svg className="kundali" viewBox="0 0 400 400" role="img" aria-label={`${chartLabel} interactive North Indian whole-sign chart`}>
    <rect x="1" y="1" width="398" height="398" rx="3" fill="#fcf9f2" stroke="#c8ac7b" />
    <path d="M1 1L399 399M399 1L1 399M200 1L399 200L200 399L1 200Z" fill="none" stroke="#c8ac7b" strokeWidth="1" />
    {centers.map(([x, y], i) => <g key={i}><text x={x} y={y - 18} textAnchor="middle" className="house-label">{(lagna + i) % 12 + 1}{i === 0 ? " · Asc" : ""}</text>{occupants(i + 1).map((p, j, all) => <g key={p.name} role="button" tabIndex={0} aria-label={`${p.name}, house ${i + 1}`} onClick={() => onSelect(p.name)} onKeyDown={e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onSelect(p.name); } }} className="chart-planet"><text x={x} y={y + 3 + (j - (all.length - 1) / 2) * Math.min(19, 68 / Math.max(1, all.length - 1))} textAnchor="middle" style={{ fontSize: all.length > 5 ? 10 : 13 }} fill={selected === p.name ? "#c66b30" : "#25493e"}>{symbols[p.name]}{p.motion === "retrograde" ? " ℞" : ""}</text></g>)}</g>)}
  </svg>;
}
