import { chromium } from "playwright";
const b = await chromium.launch();
const p = await b.newPage();
p.on("pageerror", (e) => console.log(e.message));
for (const [w, h] of [
  [1280, 800],
  [360, 800],
]) {
  await p.setViewportSize({ width: w, height: h });
  for (const [ch, d, s] of [
    ["17", 31, 10],
    ["73", 30, 30],
    ["73", 30, 10],
    ["22", 31, 35],
    ["08", 31, 0],
    ["03", 31, 51],
    ...Array.from({ length: 6 }, (_, i) => ["08", 31, 5 + i * 8]),
    ...Array.from({ length: 7 }, (_, i) => ["22", 28 + i, 44]),
  ]) {
    let at = new Date(Date.UTC(2026, 11, d, 23, 14, s)).toISOString();
    await p.goto("http://127.0.0.1:5186/?sample&ch=" + ch + "&at=" + at);
    await p.waitForSelector(".program", { timeout: 3000 });
    await p.evaluate(() => document.fonts.ready);
    await p.screenshot({
      path: process.env.WORK + "/" + [w, ch, d, s].join("-") + ".png",
    });
  }
}
await b.close();
