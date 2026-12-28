import { chromium } from "playwright";
import assert from "node:assert/strict";

const duration = Number(process.env.MYHILL_SOAK_MINUTES ?? 15);
assert(Number.isInteger(duration) && duration >= 3 && duration <= 60);
const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  let calls = 0;
  const errors = [],
    tracks = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("request", (r) => {
    if (r.url().includes("/music/")) tracks.push(r.url());
  });
  await page.route("**/api/weather", (route) => {
    calls++;
    return route.abort();
  });
  await page.goto(process.argv[2] || "http://127.0.0.1:8788/");
  await page.getByLabel("Play LocalCast music").click();
  const client = await page.context().newCDPSession(page);
  await client.send("Performance.enable");
  const start = Date.now();
  const expected = await page.locator(".glass").boundingBox();
  for (let minute = 0; minute <= duration; minute++) {
    await page.waitForTimeout(
      Math.max(1000, start + minute * 60000 - Date.now()),
    );
    await client.send("HeapProfiler.collectGarbage");
    const metrics = (await client.send("Performance.getMetrics")).metrics
      .filter((m) => ["JSHeapUsedSize", "JSEventListeners"].includes(m.name))
      .map((m) => m.value);
    const playback = await page
      .locator("audio")
      .evaluate((a) => [a.src, a.currentTime, a.paused]);
    assert.equal(playback[2], false);
    assert.deepEqual(await page.locator(".glass").boundingBox(), expected);
    console.log({ minute, calls, metrics, playback });
    if (minute === Math.floor(duration / 2) || minute === duration) {
      for (const name of ["CH +", "CH −"]) {
        await page.getByText(name, { exact: true }).click();
        await page.waitForTimeout(350);
      }
    }
  }
  assert(!errors.length && calls <= duration + 1 && new Set(tracks).size >= 2);
  console.log({ errors, tracks });
} finally {
  await browser.close();
}
