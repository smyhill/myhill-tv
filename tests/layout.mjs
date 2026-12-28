import { chromium, webkit } from "playwright";
import assert from "node:assert/strict";
for (const engine of [chromium, webkit]) {
  const b = await engine.launch();
  try {
    const p = await b.newPage({ hasTouch: true });
    await p.goto("http://127.0.0.1:5186/?sample&at=2026-12-29T04:15:51Z");
    await p.waitForSelector(".local");
    await p.evaluate(() => {
      document.documentElement.requestFullscreen = () =>
        Promise.reject(Error("denied"));
    });
    for (const [width, height] of [
      [360, 800],
      [390, 844],
      [844, 390],
      [640, 400],
      [1280, 800],
      [1920, 1080],
      [960, 540],
      [375, 667],
      [768, 1024],
    ]) {
      await p.setViewportSize({ width, height });
      for (const action of [
        null,
        "Full",
        "Exit",
        "Hold",
        "Full",
        "Exit",
        "Rejoin",
      ]) {
        if (action) await p.getByText(action, { exact: true }).tap();
        const layout = await p.evaluate(() =>
          [
            ...document.querySelectorAll(
              ".steps button,.controls button,.glass",
            ),
          ].map((el) => [
            el.textContent.slice(0, 9),
            el.getBoundingClientRect().toJSON(),
          ]),
        );
        for (const [name, r] of layout)
          if (!(
            r.left >= -1 &&
            r.top >= -1 &&
            r.width >= 43.9 &&
            r.height >= 43.9 &&
            r.right <= width + 1 &&
            r.bottom <= height + 1
          ))
            assert.fail(JSON.stringify({ width, height, action, name, r }));
      }
    }
    await p.getByText("CH −", { exact: true }).tap();
    assert(await p.locator(".signal").isVisible());
    console.log(engine.name(), "touch, fullscreen and Hold layout sweep done");
  } finally {
    await b.close();
  }
}
