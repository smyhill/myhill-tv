export const zone = "America/New_York";
const fmt = (options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("en-US", { timeZone: zone, ...options }).format;
export const time = fmt({
  hour: "numeric",
  minute: "2-digit",
  second: "2-digit",
});
export const short = fmt({ hour: "numeric", minute: "2-digit" });
export const hour = fmt({ hour: "numeric" });
export const date = fmt({ year: "numeric", month: "short", day: "numeric" });
const station = (
  id: string,
  name: string,
  titles: string[],
  starts = [0, 10, 20, 30, 40, 50],
  hidden = true,
) => ({ id, name, titles, cues: starts.map((s) => s * 1000), hidden });
export const stations = [
  station(
    "03",
    "Retro LocalCast",
    [
      "This hour",
      "Next three hours",
      "Wind & precipitation",
      "Pixel’s walk forecast",
      "Walk forecast · The Sniff Report",
    ],
    [0, 12, 24, 36, 48],
    false,
  ),
  station(
    "08",
    "The Pixel Channel",
    [
      "The Sniff Report",
      "Routine patrol",
      "Under the hedge",
      "Possible sighting",
      "At the fence",
      "Empty grass",
      "Recovered",
      "Back to Bethesda",
    ],
    [0, 5, 13, 21, 29, 37, 45, 53],
    false,
  ),
  station("17", "Municipal Access", [
    "Council business",
    "Agenda",
    "Site plan",
    "Public comment",
    "Clerk’s finding",
    "Meeting file",
  ]),
  station("22", "Parking Lot B", [
    "Camera B",
    "West stripe",
    "Opposite bays",
    "Bay detail",
    "Lamp check",
    "Closing survey",
  ]),
  station("73", "Signal Report", [
    "Weak signal",
    "Carrier split",
    "Date lock",
    "Decoded picture",
    "Transcript",
    "Bearing",
  ]),
];
export type Station = (typeof stations)[number];
export function resolve(s: Station, t: number) {
  const base = Math.floor(t / 60000) * 60000;
  const i = s.cues.findLastIndex((v) => v <= t - base);
  return { i, base, next: base + (s.cues[i + 1] ?? 60000), title: s.titles[i] };
}
const key = "myhill-tv.discovered.v1";
export function read() {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(key) || "[]");
    return stations
      .filter((s) => s.hidden && Array.isArray(saved) && saved.includes(s.id))
      .map((s) => s.id);
  } catch {
    return [];
  }
}
export function remember(ids: string[]) {
  const merged = [...new Set([...read(), ...ids])];
  try {
    localStorage.setItem(key, JSON.stringify(merged));
  } catch {}
  return merged;
}
