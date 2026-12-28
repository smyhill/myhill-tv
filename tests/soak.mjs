import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch();
const page = await browser.newPage();
let calls = 0,
  errors = [],
  tracks = [];
page.on("pageerror", (e) => errors.push(e.message));
page.on("request", (r) => {
  if (r.url().includes("/music/")) tracks.push(r.url());
});
await page.route("**/api/weather", (route) => {
  calls++;
  return route.abort();
});
await page.goto(process.argv[2] || "http://127.0.0.1:5191");
await page.getByLabel("Play LocalCast music").click();
const client = await page.context().newCDPSession(page);
await client.send("Performance.enable");
const start = Date.now();
for (let n = 0; n < 16; n++) {
  await page.waitForTimeout(Math.max(1000, start + n * 60000 - Date.now()));
  const metrics = (await client.send("Performance.getMetrics")).metrics
    .filter((m) => ["JSHeapUsedSize", "JSEventListeners"].includes(m.name))
    .map((m) => m.value);
  console.log(
    n,
    calls,
    metrics,
    await page
      .locator("audio")
      .evaluate((a) => [a.src, a.currentTime, a.paused]),
    await page.locator(".glass").boundingBox(),
  );
  if (n === 7 || n === 15) {
    for (const name of ["CH +", "CH −"]) {
      await page.getByText(name, { exact: true }).click();
      await page.waitForTimeout(350);
    }
  }
}
console.log(errors, tracks);
await browser.close();
assert(!errors.length && calls <= 16 && tracks.length >= 8);
