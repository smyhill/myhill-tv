import { chromium } from "playwright";
import assert from "node:assert/strict";
const b = await chromium.launch();
try {
  for (const [at, ids] of [
    ["2026-12-28T23:59:51Z", [0, 1, 8, 4, 2, 9, 5, 6, 10, 7, 11, 3, 13, 12, 0]],
    ["2026-12-29T02:00:00Z", [2, 3, 10, 6, 12, 7, 11, 13, 1, 2]],
  ]) {
    const p = await b.newPage();
    p.setDefaultTimeout(4000);
    const calls = [];
    p.on("request", (r) => calls.push(r.url()));
    await p.goto("http://127.0.0.1:5186/?sample&at=" + at);
    await p.waitForSelector(".local");
    assert(!calls.some((u) => u.includes("/music/")));
    await p.getByLabel("Play LocalCast music").click();
    for (const [i, id] of ids.entries()) {
      if (i)
        await p
          .locator("audio")
          .evaluate((a) => (a.currentTime = a.duration - 0.16));
      await p.waitForFunction((n) => {
        const a = document.querySelector("audio");
        return (
          a.src.endsWith("/" + n + ".mp3") &&
          !a.paused &&
          a.currentTime > 0.05 &&
          a.currentTime < 3
        );
      }, id);
      const duration = await p.locator("audio").evaluate((a) => a.duration);
      assert(Math.abs(duration - (id < 4 ? 108 : id < 8 ? 120 : 116)) < 0.15);
    }
    await p.getByText("Hold", { exact: true }).click();
    await p.getByText("Guide", { exact: true }).click();
    await p.locator("input[type=range]").fill("0.32");
    assert.equal(await p.locator("audio").evaluate((a) => a.volume), 0.32);
    await p.getByText("Close", { exact: true }).click();
    await p.getByText("CH +", { exact: true }).click();
    await p.waitForTimeout(350);
    assert(await p.locator("audio").evaluate((a) => a.paused));
    console.log(
      at,
      "playlist durations, natural transitions, wrap, volume and fade OK",
    );
    await p.close();
  }
} finally {
  await b.close();
}
