import { chromium } from "playwright";
import assert from "node:assert/strict";
const root = process.argv[2] || "http://127.0.0.1:8788/";
const browser = await chromium.launch();
try {
  const context = await browser.newContext({
    timezoneId: "America/Los_Angeles",
  });
  const p = await context.newPage();
  p.setDefaultTimeout(4000);
  const click = (name) => p.getByRole("button", { name, exact: true }).click();
  const text = () => p.locator(".program").innerText();
  await p.clock.install({ time: new Date("2026-12-31T04:59:20Z") });
  await p.clock.pauseAt(new Date("2026-12-31T04:59:59Z"));
  await p.goto(root + "?ch=17");
  assert.match(await text(), /Dec 30, 2026/i);
  await click("Hold");
  await p.clock.fastForward(2000);
  assert.match(await text(), /Dec 30, 2026/i);
  await click("Rejoin");
  assert.match(await text(), /Dec 31, 2026/i);
  await click("CH −");
  assert.match(await text(), /Midnight/);
  await p.clock.fastForward(310000);
  assert.match(await text(), /Routine patrol|A change in the weather/i);
  await click("CH +");
  for (const ch of ["17", "22", "73"]) {
    for (const sec of [7, 29, 54]) {
      const ms = await p.evaluate(() => Date.now() % 60000);
      await p.clock.fastForward((60000 + sec * 1000 - ms) % 60000);
      await p.waitForTimeout(55);
      const prev = await p.locator(".program").innerHTML();
      await p.clock.fastForward(10000);
      await p.waitForTimeout(55);
      assert.notEqual(await p.locator(".program").innerHTML(), prev);
    }
    if (ch !== "73") await click("CH +");
  }
  await p.evaluate(() => {
    Object.defineProperty(document, "hidden", {
      value: true,
      configurable: true,
    });
    document.dispatchEvent(new Event("visibilitychange"));
  });
  await p.waitForTimeout(80);
  const frozen = await text();
  await p.clock.fastForward(317000);
  assert.equal(await text(), frozen);
  await p.evaluate(() => {
    delete document.hidden;
    document.dispatchEvent(new Event("visibilitychange"));
  });
  await p.waitForTimeout(80);
  assert.notEqual(await text(), frozen);
  const q = await context.newPage();
  const at = await p.evaluate(() => Date.now());
  await q.clock.setFixedTime(at);
  await q.goto(root + "?ch=73");
  assert.equal(await q.locator(".program").innerText(), await text());
  await q.goto(root + "?ch=17");
  await q.waitForSelector(".council");
  await p.waitForTimeout(150);
  await click("Guide");
  assert.equal(await p.locator("article strong").count(), 5);
  await click("Close");
  console.log(
    "Midnight ET, weekly cards, time jumps, page visibility and multi-tab sync OK",
  );
  const fresh = await browser.newPage();
  let release;
  const gate = new Promise((resolve) => {
    release = resolve;
  });
  let n = 0;
  await fresh.route("**/api/weather", async (r) => {
    n++;
    await gate;
    await r.fulfill({ status: 503, json: { status: "unavailable" } });
  });
  await fresh.goto(root);
  await fresh.getByText("CH −", { exact: true }).click();
  await fresh.waitForSelector(".signal");
  release();
  await fresh.waitForTimeout(300);
  assert(await fresh.locator(".signal").isVisible());
  assert.equal(n, 1);
  await fresh.getByText("CH +", { exact: true }).click();
  await fresh.waitForSelector(".local");
  assert.match(
    await fresh.locator(".local").innerText(),
    /temporarily unavailable/i,
  );
  await fresh.evaluate(() => {
    for (let i = 0; i < 8; i++)
      [...document.querySelectorAll(".controls button")]
        .find((el) => el.textContent === "CH +")
        .click();
  });
  await fresh.waitForTimeout(260);
  assert.equal(n, 1);
  console.log(
    "Cold failure, fast tuning, late response isolation and cooldown OK",
  );
} finally {
  await browser.close();
}
