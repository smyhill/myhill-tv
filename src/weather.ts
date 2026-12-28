export type Hour = {
  start: number;
  end: number;
  tempF: number;
  shortForecast: string;
  precipPct: number | null;
  windText: string;
  windDirection: string;
  isDaytime: boolean;
};
export type Feed = {
  sourceUpdatedAt: number;
  fetchedAt: number;
  status: "ok" | "delayed";
  hours: Hour[];
};
export function score(h: Hour) {
  const p = h.precipPct,
    w = Math.max(...(h.windText.match(/\d+/g) || []).map(Number)),
    t = h.tempF;
  if (
    p == null ||
    !Number.isFinite(w) ||
    !h.windDirection ||
    /storm|thunder|tornado|blizzard|freezing rain/i.test(h.shortForecast) ||
    h.end - h.start !== 3600000 ||
    h.start % 3600000
  )
    return -1;
  return (
    10 -
    (p >= 70
      ? 6
      : p >= 40 || /rain|snow/i.test(h.shortForecast)
        ? 4
        : p >= 20
          ? 1
          : 0) -
    (t >= 90 || t <= 25 ? 4 : t >= 84 || t <= 38 ? 2 : 0) -
    (w >= 25 ? 3 : w >= 15 ? 1 : 0) -
    (h.isDaytime ? 0 : 1)
  );
}
export function walk(hours: Hour[]) {
  return hours
    .slice(0, 6)
    .filter((h) => score(h) >= 6)
    .sort((a, b) => score(b) - score(a))[0];
}
