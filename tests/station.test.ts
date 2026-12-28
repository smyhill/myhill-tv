import { describe, it, expect } from "vitest";
import { stations, resolve, hour } from "../src/station";
import { file } from "../src/story";
import { rotation } from "../src/tracks";
import { sample } from "./sample";
import { score, walk } from "../src/weather";
import { normalize, weather } from "../functions/api/weather";
import { validate, type Episode } from "../scripts/media";
const at = Date.parse("2026-12-28T23:14:51Z");
const base = at - (at % 60000);
describe("station clock", () => {
  for (const s of stations)
    it("cuts on every cue for " + s.id, () => {
      s.cues.forEach((cue, i) => {
        const before = resolve(s, base + cue - 1);
        expect(before.i).toBe((i + s.cues.length - 1) % s.cues.length);
        expect(before.next).toBe(base + cue);
        expect(resolve(s, base + cue).i).toBe(i);
      });
    });
  it("keeps the public schedules independent", () => {
    expect(
      [
        resolve(stations[0], at),
        resolve(stations[1], at + 7000),
        resolve(stations[1], at + 9000),
        resolve(stations[0], at + 28000),
      ].map((v) => v.i),
    ).toEqual([4, 7, 0, 1]);
  });
  it("mellower after eight Eastern until seven", () => {
    expect(rotation(at)).toEqual([
      0, 1, 8, 4, 2, 9, 5, 6, 10, 7, 11, 3, 13, 12,
    ]);
    expect(rotation(Date.parse("2026-12-29T01:00Z"))).toEqual([
      2, 3, 10, 6, 12, 7, 11, 13, 1,
    ]);
    expect(rotation(Date.parse("2026-12-29T11:59Z"))).toEqual([
      2, 3, 10, 6, 12, 7, 11, 13, 1,
    ]);
    expect(rotation(Date.parse("2026-12-29T12:00Z"))).toEqual([
      0, 1, 8, 4, 2, 9, 5, 6, 10, 7, 11, 3, 13, 12,
    ]);
  });
  for (const day of ["2026-12-28", "2026-03-02", "2026-10-26"]) {
    it("tomorrow’s transmission matches the following meeting " + day, () => {
      for (let d = 0; d < 7; d++) {
        const noon = Date.parse(day + "T17:00Z") + d * 86400000;
        expect(file(noon, 1)).toEqual(file(noon + 86400000));
        expect(file(noon).k).toBe(d);
      }
    });
  }
  it("rolls at local midnight after short and long Sundays", () => {
    for (const midnight of [
      "2026-03-09T04:00Z",
      "2026-11-02T05:00Z",
      "2027-01-01T05:00Z",
    ]) {
      const ms = Date.parse(midnight);
      expect(file(ms - 1, 1)).toEqual(file(ms));
      expect(file(ms - 1)).not.toEqual(file(ms));
    }
  });
});
describe("walk ranking", () => {
  const h = sample(at).hours[0];
  it("handles rain, heat, evening and wind", () => {
    expect(score({ ...h, precipPct: 90 })).toBeLessThan(8);
    expect(score({ ...h, tempF: 94 })).toBeLessThanOrEqual(7);
    expect(score(h)).toBeGreaterThanOrEqual(9);
    expect(hour(h.start)).toBe("6 PM");
    expect(hour(h.end)).toBe("7 PM");
    expect(score({ ...h, windText: "6 to 28 mph" })).toBeLessThanOrEqual(8);
  });
  it("excludes unknowns, partial hours and storms", () => {
    for (const patch of [
      { windText: "" },
      { windDirection: "" },
      { precipPct: null },
      { shortForecast: "Thunderstorms" },
      { start: h.start + 120000 },
      { end: h.end - 120000 },
      { tempF: 99, windText: "35 mph" },
    ])
      expect(walk([{ ...h, ...patch }])).toBeUndefined();
  });
  it("uses provider daylight, ties and six full hours", () => {
    const next = { ...h, start: h.end, end: h.end + 3600000 };
    expect(walk([h, next])).toBe(h);
    expect(walk([{ ...h, isDaytime: false }, next])).toBe(next);
    expect(
      walk([...Array(6).fill({ ...h, precipPct: null }), next]),
    ).toBeUndefined();
  });
});
const iso = (n: number) => new Date(n).toISOString();
const periods = sample(at).hours.map((h) => ({
  startTime: iso(h.start),
  endTime: iso(h.end),
  temperature: h.tempF,
  temperatureUnit: "F",
  shortForecast: h.shortForecast,
  isDaytime: h.isDaytime,
  probabilityOfPrecipitation: {
    unitCode: "wmoUnit:percent",
    value: h.precipPct,
  },
  windSpeed: h.windText,
  windDirection: h.windDirection,
}));
const source = { updateTime: iso(at - 5000), periods };
const memory = () => {
  const m = new Map<string, Response>();
  return {
    async match(k: RequestInfo | URL) {
      return m.get(String(k))?.clone();
    },
    async put(k: RequestInfo | URL, v: Response) {
      m.set(String(k), v);
    },
  };
};
const req = new Request("https://example.test/api/weather?url=ignored");
const point = {
  timeZone: "America/New_York",
  forecastHourly:
    "https://api.weather.gov/gridpoints/LWX/94,75/forecast/hourly",
};
describe("forecast service", () => {
  it("keeps missing precipitation unknown", () => {
    expect(
      normalize(
        {
          ...source,
          periods: [{ ...periods[0], probabilityOfPrecipitation: null }],
        },
        at,
      ).hours[0].precipPct,
    ).toBeNull();
  });
  it("rejects wrong units, gaps, bad periods, expired coverage and malformed input", () => {
    for (const patch of [
      { temperatureUnit: "C" },
      { temperature: 300 },
      { windSpeed: "foo" },
      { startTime: "today" },
      { endTime: iso(at - 60000) },
      {
        probabilityOfPrecipitation: { unitCode: "wmoUnit:percent", value: 200 },
      },
    ])
      expect(() =>
        normalize({ ...source, periods: [{ ...periods[0], ...patch }] }, at),
      ).toThrow();
    for (const p of [
      {},
      { ...source, updateTime: iso(at - 86400000) },
      { ...source, periods: periods.slice(1) },
      { ...source, periods: [periods[0], periods[2]] },
    ])
      expect(() => normalize(p, at)).toThrow();
  });
  it("refreshes at ten, delays on error and expires at sixty minutes", async () => {
    let calls = 0;
    const cache = memory();
    async function get(ms: number) {
      const r = await weather(
        req,
        cache,
        async (url) => {
          calls++;
          if (ms >= 600000) throw Error("Timeout");
          return Response.json({
            properties: String(url).includes("/points/") ? point : source,
          });
        },
        at + ms,
      );
      expect(r.headers.get("Cache-Control")).toBe("no-store");
      return r.json();
    }
    expect((await get(0)).hours.length).toBe(12);
    expect((await get(599999)).status).toBe("ok");
    expect(calls).toBe(2);
    expect((await get(600000)).status).toBe("delayed");
    expect((await get(605000)).fetchedAt).toBe(at);
    expect(calls).toBe(3);
    expect((await get(3599999)).status).toBe("delayed");
    expect((await get(3600000)).status).toBe("unavailable");
  });
  it("respects retry-after and rejects redirects, malformed JSON and off-site feeds", async () => {
    let n = 0;
    const cache = memory();
    for (const t of [0, 61000, 120000]) {
      const r = await weather(
        req,
        cache,
        async () => {
          n++;
          return new Response(null, {
            status: 429,
            headers: { "Retry-After": "120" },
          });
        },
        at + t,
      );
      expect(r.status).toBe(503);
    }
    expect(n).toBe(2);
    for (const result of [
      new Response("x"),
      Response.redirect("https://example.com"),
      Response.json({
        properties: { ...point, forecastHourly: "https://example.com" },
      }),
    ]) {
      let count = 0;
      expect(
        (
          await weather(
            req,
            memory(),
            async () => {
              count++;
              return result;
            },
            at,
          )
        ).status,
      ).toBe(503);
      expect(count).toBe(1);
    }
  });
});
it("only allows six described local frames per unique public episode", () => {
  const ep: Episode = {
    title: "Walk",
    slug: "walk",
    kind: "photo",
    frames: Array.from({ length: 6 }, (_, i) => ({
      path: "/frames/walk-" + (i + 1) + ".webp",
      alt: "A tree",
    })),
  };
  expect(validate([ep]).size).toBe(6);
  expect(validate([]).size).toBe(0);
  for (const list of [
    [ep, ep],
    [{ ...ep, frames: ep.frames.slice(1) }],
    ...["https://example.com", "../walk", "//example.com"].map((path) => [
      { ...ep, frames: ep.frames.map((f) => ({ ...f, path })) },
    ]),
  ])
    expect(() => validate(list)).toThrow();
});
import { outlook, span } from "../src/forecast";
it("distinguishes both 1 AMs and crosses midnight", () => {
  const h = sample(at).hours[0];
  const start = Date.parse("2026-11-01T05:00:00Z");
  expect(span({ ...h, start, end: start + 3600000 })).toMatch(
    /1 AM EDT–1 AM EST/,
  );
  expect(
    span({
      ...h,
      start: Date.parse("2026-12-31T04:00Z"),
      end: Date.parse("2026-12-31T05:00Z"),
    }),
  ).toBe("11 PM–12 AM");
});
it("the set stops suggesting walks even without a new response", () => {
  const feed = sample(at);
  expect(outlook(feed, at, false).pick).toBeTruthy();
  expect(outlook(feed, at + 600000, false).pick).toBeUndefined();
  expect(outlook(feed, at + 3600000, false).current).toBeUndefined();
  expect(
    outlook({ ...feed, status: "delayed" }, at, false).pick,
  ).toBeUndefined();
  expect(outlook(feed, at, true).pick).toBeUndefined();
});
