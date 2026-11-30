// 季節イベントの飾り付け。日付範囲で自動切り替えし、?season=xmas のように
// URLで指定すれば期間外でもプレビューできる(デザイン確認用)。
export type Season = "xmas" | "newyear";

export const SEASON_PARAM_VALUES: readonly Season[] = ["xmas", "newyear"];

// 月は1始まり。from/toは両端を含む。
const SEASON_RANGES: { season: Season; from: [number, number]; to: [number, number] }[] = [
  { season: "xmas", from: [12, 15], to: [12, 26] },
  // 年をまたぐので、年末と年始の2本に分けて持つ。
  { season: "newyear", from: [12, 29], to: [12, 31] },
  { season: "newyear", from: [1, 1], to: [1, 7] },
];

export function getSeasonByDate(date: Date): Season | null {
  const md = (date.getMonth() + 1) * 100 + date.getDate();
  for (const r of SEASON_RANGES) {
    const from = r.from[0] * 100 + r.from[1];
    const to = r.to[0] * 100 + r.to[1];
    if (md >= from && md <= to) return r.season;
  }
  return null;
}

// ?season=none で飾りを強制オフにもできる。
export function resolveSeason(search: string, date: Date): Season | null {
  const v = new URLSearchParams(search).get("season");
  if (v === "none") return null;
  if (v && (SEASON_PARAM_VALUES as readonly string[]).includes(v)) return v as Season;
  return getSeasonByDate(date);
}
