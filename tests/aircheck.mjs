import { chromium } from "playwright";
import { strict as assert } from "node:assert";
const b = await chromium.launch();
const page = await b.newPage();
const out = process.env.OUT;
try {
  for (const [width, height] of [
    [1280, 800],
    [360, 800],
  ]) {
    await page.setViewportSize({ width, height });
    let yesterday;
    for (const [id, ch, at] of [
      ["Wednesday-receiver", "73", "2026-12-30T23:14:33Z"],
      ["Thursday-council", "17", "2026-12-31T23:14:11Z"],
      ["Thursday-lot", "22", "2026-12-31T23:14:33Z"],
      ["Signal", "73", "2026-12-30T23:14:17Z"],
      ["Pixel", "08", "2026-12-31T23:14:29Z"],
      ["Midnight", "08", "2026-12-31T05:00:03Z"],
    ]) {
      await page.goto("http://127.0.0.1:5186/?ch=" + ch + "&at=" + at);
      await page.waitForSelector(".program");
      await page.evaluate(() => document.fonts.ready);
      if (id === "Wednesday-receiver")
        yesterday = await page.locator(".paper").innerHTML();
      if (id === "Thursday-council")
        assert.equal(await page.locator(".paper").innerHTML(), yesterday);
      await page.screenshot({ path: out + "/" + id + "-" + width + ".png" });
    }
  }
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("http://127.0.0.1:8788/?ch=03");
  await page.waitForSelector(".stamp", { timeout: 9500 });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: out + "/LocalCast-live.png" });
} finally {
  await b.close();
}
