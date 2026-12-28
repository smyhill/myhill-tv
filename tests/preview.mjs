import { chromium } from "playwright";
const browser = await chromium.launch();
const page = await browser.newPage();
page.on("pageerror", (e) => console.log(e.message));
for (const [width, height] of [
  [1280, 800],
  [360, 800],
]) {
  await page.setViewportSize({ width, height });
  await page.clock.install({ time: new Date("2026-12-28T23:14:40Z") });
  await page.clock.pauseAt(new Date("2026-12-28T23:14:51Z"));
  await page.goto("http://127.0.0.1:5186/?sample");
  await page.waitForSelector(".glass", { timeout: 3000 });
  await page.evaluate(() => document.fonts.ready);
  for (const [sec, step, btn] of [
    [51, 0],
    [58, 7000, "CH +"],
    [0, 2000],
    [19, 19000, "CH −"],
  ]) {
    if (btn) await page.getByText(btn, { exact: true }).click();
    await page.clock.fastForward(step + 1);
    await page.waitForTimeout(1100);
    await page.screenshot({
      path: process.env.OUT + "/" + width + "-" + sec + ".png",
    });
  }
}
await browser.close();
