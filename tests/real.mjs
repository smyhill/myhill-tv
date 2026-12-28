import { chromium } from "playwright";
const b = await chromium.launch();
try {
  const p = await b.newPage();
  for (const [width, height] of [
    [1280, 800],
    [360, 800],
    [844, 390],
  ]) {
    await p.setViewportSize({ width, height });
    await p.goto("http://127.0.0.1:8788/");
    await p.waitForFunction(() => document.querySelector(".stamp"));
    await p.evaluate(() => document.fonts.ready);
    await p.getByText("Hold", { exact: true }).click();
    for (let k = 0; k < 5; k++) {
      const no = await p.evaluate(() => {
        const c = document.querySelector(".kicker").textContent;
        return c.startsWith("This")
          ? 0
          : c.startsWith("Next")
            ? 1
            : c.startsWith("Wind")
              ? 2
              : document.querySelector(".local strong")
                ? 4
                : 3;
      });
      await p.screenshot({
        path: process.env.WORK + "/real-" + width + "-" + no + ".png",
      });
      await p.getByText("Next", { exact: true }).click();
    }
    await p.getByText("Rejoin", { exact: true }).click();
    await p.getByText("Full", { exact: true }).click();
    await p.waitForTimeout(270);
    await p.screenshot({ path: process.env.WORK + "/full-" + width + ".png" });
    await p.getByText("Exit", { exact: true }).click();
    await p.waitForTimeout(350);
  }
} finally {
  await b.close();
}
