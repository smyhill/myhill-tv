import { zone } from "./station";
export const tracks = [
  "Morning Traffic",
  "Sunshower",
  "Porch Light",
  "Quiet Hours",
  "Window Seat",
  "Clear to the West",
  "After the Last Train",
  "Porch Swing at Midnight",
  "Window Weather",
  "High Clouds",
  "Last Blue Light",
  "Lights Along the Beltway",
  "First Frost",
  "Evening Isobars",
];
export type Mix = "auto" | "all" | "late";
const daytime = [0, 1, 8, 4, 2, 9, 5, 6, 10, 7, 11, 3, 13, 12];
const late = [2, 3, 10, 6, 12, 7, 11, 13, 1];
const stationHour = new Intl.DateTimeFormat("en-US", {
  timeZone: zone,
  hourCycle: "h23",
  hour: "numeric",
}).format;
export function rotation(t: number, mix: Mix = "auto") {
  if (mix === "all") return daytime;
  if (mix === "late") return late;
  const h = Number(stationHour(t));
  return h >= 20 || h < 7 ? late : daytime;
}
