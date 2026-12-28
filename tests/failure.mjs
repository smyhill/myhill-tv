import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch();
try {
  const p = await browser.newPage();
  p.setDefaultTimeout(4000);
  await p.route("**/src/Hidden.tsx*", (route) =>
    route.fulfill({
      contentType: "text/javascript",
      body: "export function Hidden(){throw Error('test failure')}",
    }),
  );
  await p.goto("http://127.0.0.1:5186/?ch=17");
  await p.waitForSelector(".standby");
  await p.waitForTimeout(200);
  await p.getByText("Guide", { exact: true }).click();
  assert.equal(await p.locator("article").count(), 2);
  await p.getByText("Close", { exact: true }).click();
  await p.getByText("CH −", { exact: true }).click();
  await p.waitForSelector(".pixel");
  console.log(
    "Failed mount preserves controls and does not discover a channel",
  );
} finally {
  await browser.close();
}
