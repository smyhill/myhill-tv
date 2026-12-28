import { date, hour, short, zone } from "./station";
import { walk, type Feed, type Hour } from "./weather";
export const pct = (h: Hour) =>
  h.precipPct === null ? "—" : h.precipPct + "%";
export function outlook(data: Feed | undefined, t: number, failed: boolean) {
  const age = data ? t - data.fetchedAt : Infinity;
  const delayed = failed || data?.status === "delayed" || age >= 600000;
  const hours =
    data && age < 3600000 && t - data.sourceUpdatedAt < 86400000
      ? data.hours.filter((h) => h.end > t)
      : [];
  const current = hours[0]?.start <= t ? hours[0] : undefined;
  const upcoming = hours.slice(1);
  const pick = current && !delayed ? walk(upcoming) : undefined;
  return { current, upcoming, pick, delayed };
}
const zoned = new Intl.DateTimeFormat("en-US", {
  timeZone: zone,
  hour: "numeric",
  timeZoneName: "short",
}).format;
export function span(h: Hour) {
  const a = hour(h.start),
    b = hour(h.end);
  if (a === b) return zoned(h.start) + "–" + zoned(h.end);
  return a.replace(/ [AP]M$/, (m) => (b.endsWith(m) ? "" : m)) + "–" + b;
}
export function walkReason(h: Hour) {
  if (h.precipPct === null) return h.shortForecast;
  if (h.precipPct >= 40 || /rain|snow/i.test(h.shortForecast))
    return h.shortForecast;
  if (h.tempF <= 38) return "Chilly · " + h.tempF + "°F";
  if (h.tempF >= 84) return "Warm · " + h.tempF + "°F";
  if (h.precipPct <= 15)
    return h.tempF >= 55 && h.tempF <= 76
      ? "Mild · " + h.precipPct + "% precip"
      : h.shortForecast + " · " + h.precipPct + "% precip";
  return h.shortForecast;
}
export function stamp(ms: number, t: number) {
  return (date(t) === date(ms) ? "" : "Yest. ") + short(ms) + " ET";
}
