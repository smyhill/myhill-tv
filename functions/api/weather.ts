import { zone } from "../../src/station";
import type { Feed, Hour } from "../../src/weather";
const origin = "https://api.weather.gov";
const point = origin + "/points/38.9847,-77.0947";
const headers = {
  "User-Agent": "Myhill TV (https://simon.myhill.net/)",
  Accept: "application/geo+json",
};
function check(value: unknown): asserts value {
  if (!value) throw Error("Invalid forecast");
}
function parse(s: unknown) {
  check(
    typeof s === "string" && /^\d{4}-\d\d-\d\dT.*(?:Z|[+-]\d\d:\d\d)$/.test(s),
  );
  const ms = Date.parse(s);
  check(Number.isFinite(ms));
  return ms;
}
export function normalize(
  p: Record<string, unknown>,
  now: number,
): Feed & { location: string; zone: string } {
  const updated = parse(p.updateTime);
  check(
    updated <= now + 60000 &&
      now - updated < 86400000 &&
      Array.isArray(p.periods),
  );
  let prev: number | undefined;
  const hours: Hour[] = p.periods.slice(0, 36).map((h) => {
    const start = parse(h.startTime),
      end = parse(h.endTime);
    check(
      (prev === undefined || prev === start) &&
        end > start &&
        end - start <= 3600000,
    );
    prev = end;
    const tempF = h.temperature,
      precipPct = h.probabilityOfPrecipitation?.value ?? null;
    check(
      h.temperatureUnit === "F" &&
        Number.isFinite(tempF) &&
        tempF >= -100 &&
        tempF <= 150,
    );
    check(
      precipPct === null ||
        (Number.isFinite(precipPct) &&
          precipPct >= 0 &&
          precipPct <= 100 &&
          h.probabilityOfPrecipitation.unitCode === "wmoUnit:percent"),
    );
    check(
      typeof h.shortForecast === "string" &&
        h.shortForecast.trim() &&
        h.shortForecast.length < 150 &&
        typeof h.isDaytime === "boolean",
    );
    const windText = h.windSpeed ?? "",
      windDirection = h.windDirection ?? "";
    check(
      typeof windText === "string" &&
        (!windText || /^\d{1,3}( to \d{1,3})? mph$/.test(windText)) &&
        typeof windDirection === "string" &&
        /^[NSEW]{0,3}$/.test(windDirection),
    );
    return {
      start,
      end,
      tempF,
      precipPct,
      shortForecast: h.shortForecast,
      windText,
      windDirection,
      isDaytime: h.isDaytime,
    };
  });
  check(hours.some((h) => h.start <= now && now < h.end));
  return {
    location: "Bethesda, MD",
    zone,
    hours,
    fetchedAt: now,
    sourceUpdatedAt: updated,
    status: "ok",
  };
}
type Store = Pick<Cache, "match" | "put">;
export async function weather(
  request: Request,
  cache: Store,
  upstream = fetch,
  now = Date.now(),
) {
  const key = new URL("/api/weather/cache-v3", request.url).href;
  const reply = (data: unknown, status = 200) =>
    Response.json(data, { status, headers: { "Cache-Control": "no-store" } });
  const read = async (suffix: string) => {
    try {
      return await (await cache.match(key + suffix))?.json();
    } catch {
      return null;
    }
  };
  const put = async (suffix: string, data: unknown, seconds: number) => {
    try {
      await cache.put(
        key + suffix,
        Response.json(data, {
          headers: { "Cache-Control": "public, max-age=" + seconds },
        }),
      );
    } catch {
      /* Eviction or unavailable edge cache. */
    }
  };
  const cached: Feed = await read("");
  const age = cached ? now - cached.fetchedAt : Infinity;
  const valid =
    age >= 0 &&
    age < 3600000 &&
    now - cached.sourceUpdatedAt < 86400000 &&
    cached.hours.some((h) => h.start <= now && now < h.end);
  if (valid && age < 600000) return reply(cached);
  const fallback = () =>
    valid
      ? reply({ ...cached, status: "delayed" })
      : reply({ status: "unavailable" }, 503);
  if ((await read("/retry")) > now) return fallback();
  let retry = 60;
  const signal = AbortSignal.timeout(5000);
  async function get(url: string) {
    const r = await upstream(url, { headers, signal, redirect: "manual" });
    if (!r.ok) {
      const after = r.headers.get("retry-after");
      if (after) {
        const seconds =
          Number(after) || Math.ceil((Date.parse(after) - now) / 1000);
        if (Number.isFinite(seconds)) retry = Math.max(retry, seconds);
      }
      throw Error("Provider unavailable " + r.status);
    }
    return (await r.json()).properties;
  }
  try {
    let grid = await read("/grid");
    if (!grid || grid.expires <= now) {
      const p = await get(point);
      check(p.timeZone === zone);
      grid = { url: p.forecastHourly, expires: now + 86400000 };
    }
    check(
      typeof grid.url === "string" &&
        /^https:\/\/api\.weather\.gov\/gridpoints\/[A-Z]{3}\/\d+,\d+\/forecast\/hourly$/.test(
          grid.url,
        ),
    );
    const data = normalize(await get(grid.url), now);
    await Promise.all([
      put("", data, 3600),
      put("/grid", grid, Math.max(1, Math.ceil((grid.expires - now) / 1000))),
    ]);
    return reply(data);
  } catch (error) {
    console.warn("Weather refresh failed", String(error));
    await Promise.all([
      put("/retry", now + retry * 1000, retry),
      put("/grid", null, 1),
    ]);
    return fallback();
  }
}
export const onRequestGet = ({ request }: { request: Request }) =>
  weather(request, (caches as unknown as { default: Cache }).default);
