export function sample(t: number) {
  const start = Math.floor(t / 3600000) * 3600000;
  return {
    status: "ok" as const,
    fetchedAt: t,
    sourceUpdatedAt: t - 600000,
    hours: Array.from({ length: 12 }, (_, i) => ({
      start: start + i * 3600000,
      end: start + (i + 1) * 3600000,
      tempF: 70 - i * 2,
      windText: 4 + i + " mph",
      windDirection: "NW",
      precipPct: Math.min(100, i * 10),
      shortForecast: i > 2 ? "Light Rain" : "Partly Sunny",
      isDaytime: i < 3,
    })),
  };
}
