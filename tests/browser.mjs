import { chromium, webkit } from "playwright";
import assert from "node:assert/strict";
const root = process.argv[2] || "http://127.0.0.1:8788/";
const out = process.env.OUT;
const key = "myhill-tv.discovered.v1";
for (const engine of [chromium, webkit]) {
  const browser = await engine.launch();
  try {
    const context = await browser.newContext({
      viewport: { width: 1280, height: 800 },
      timezoneId: "Asia/Tokyo",
    });
    const p = await context.newPage();
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("request", (r) => {
      if (new URL(r.url()).origin !== new URL(root).origin)
        errors.push(r.url());
    });
    p.setDefaultTimeout(4000);
    const btn = (name) => p.getByRole("button", { name, exact: true });
    const click = async (name) => btn(name).click();
    const screenshot = async (name) => {
      if (engine === chromium && out) {
        await p.evaluate(() => document.fonts.ready);
        await p.screenshot({ path: out + "/" + name + ".png" });
      }
    };
    const ready = async (selector) => p.waitForSelector(selector);
    const guide = async (ids, shot) => {
      await click("Guide");
      await ready("dialog[open] article");
      assert.deepEqual(
        (await p.locator("article strong").allTextContents()).map((a) =>
          a.slice(0, 2),
        ),
        ids,
      );
      if (shot) {
        await p.waitForTimeout(800);
        await screenshot(shot);
      }
      await p.keyboard.press("Escape");
      await p.waitForSelector("dialog", { state: "hidden" });
    };
    await p.goto(root);
    await ready(".local");
    await p.waitForFunction(
      () => document.querySelector(".big")?.textContent !== "Tuning in…",
    );
    assert(!(await p.getByText("Weather temporarily unavailable").count()));
    await guide(["03", "08"], "guide-fresh");
    if (engine === chromium)
      assert(
        await btn("Guide").evaluate((el) => el === document.activeElement),
      );
    await click("Play LocalCast music");
    await p.waitForFunction(
      () => document.querySelector("audio").currentTime > 0.15,
    );
    await click("Guide");
    await click("Skip");
    await p.waitForFunction(
      () =>
        document.querySelector("audio").src.endsWith("/1.mp3") ||
        document.querySelector("audio").src.endsWith("/3.mp3"),
    );
    await click("Close");
    const history = await p.evaluate(() => window.history.length);
    for (const [id, selector, ids] of [
      ["08", ".pixel", ["03", "08"]],
      ["17", ".council", ["03", "08", "17"]],
      ["22", ".lot", ["03", "08", "17", "22"]],
      ["73", ".signal", ["03", "08", "17", "22", "73"]],
      ["03", ".local", ["03", "08", "17", "22", "73"]],
    ]) {
      await click("CH +");
      await ready(selector);
      await p.waitForTimeout(270);
      assert.equal(await p.locator(".program").count(), 1);
      assert(p.url().endsWith("ch=" + id));
      if (id !== "03")
        assert(await p.locator("audio").evaluate((a) => a.paused));
      await guide(
        ids,
        id === "17" ? "guide-first" : id === "73" ? "guide-all" : null,
      );
    }
    assert.equal(await p.evaluate(() => window.history.length), history);
    await p.waitForFunction(() => !document.querySelector("audio").paused);
    await click("Mute LocalCast music");
    await p.reload();
    await guide(["03", "08", "17", "22", "73"]);
    await btn("CH −").focus();
    for (const id of ["73", "22", "17", "08", "03"]) {
      await p.keyboard.press("ArrowDown");
      await p.waitForURL("**/?ch=" + id);
    }
    await p.keyboard.press("ArrowUp");
    await ready(".pixel");
    await p.keyboard.press("Space");
    await ready(".local");
    await click("Hold");
    const shot = await p.locator(".program").innerText();
    await p.waitForTimeout(1150);
    assert.equal(shot, await p.locator(".program").innerText());
    await click("Next");
    assert.notEqual(shot, await p.locator(".program").innerText());
    await click("Prev");
    assert.equal(
      shot.split("\n")[2],
      (await p.locator(".program").innerText()).split("\n")[2],
    );
    await guide(["03", "08", "17", "22", "73"]);
    await click("Rejoin");
    await p.evaluate(() => {
      document.documentElement.requestFullscreen = () =>
        Promise.reject(Error("denied"));
    });
    await click("Full");
    await ready("main.full");
    await click("Exit");
    await p.evaluate((k) => localStorage.setItem(k, "broken"), key);
    await p.goto(root + "?ch=44");
    await ready(".local");
    await guide(["03", "08"]);
    await p.goto(root + "?ch=73");
    await ready(".signal");
    await guide(["03", "08", "73"]);
    await p.evaluate(
      (k) => localStorage.setItem(k, '["17","17","77","11"]'),
      key,
    );
    await p.goto(root + "?ch=03");
    await guide(["03", "08", "17"]);
    await p.addInitScript(() => {
      Object.defineProperty(window, "localStorage", {
        get() {
          throw Error("blocked");
        },
      });
      Object.defineProperty(navigator, "clipboard", { value: undefined });
    });
    await p.goto(root + "?ch=22");
    await ready(".lot");
    await guide(["03", "08", "22"]);
    await click("Guide");
    await click("Copy link for Parking Lot B");
    assert.equal(
      await p.locator("dialog input[readonly]").inputValue(),
      root + "?ch=22",
    );
    await click("Close");
    await p.emulateMedia({ reducedMotion: "reduce" });
    await p.goto(root + "?ch=73");
    await ready(".steps");
    await guide(["03", "08", "73"]);
    await click("CH +");
    await ready(".local");
    await ready(".steps");
    await click("CH −");
    await ready(".signal");
    await ready(".steps");
    await click("Rejoin");
    for (const [width, height] of [
      [360, 800],
      [390, 844],
      [844, 390],
      [640, 400],
      [1280, 800],
      [1920, 1080],
    ]) {
      await p.setViewportSize({ width, height });
      const layout = await p.evaluate(() => ({
        glass: document
          .querySelector(".glass")
          .getBoundingClientRect()
          .toJSON(),
        controls: [...document.querySelectorAll(".controls button")].map((el) =>
          el.getBoundingClientRect().toJSON(),
        ),
      }));
      for (const b of layout.controls)
        assert(
          b.width >= 43.9 &&
            b.height >= 43.9 &&
            b.right <= width + 0.1 &&
            b.bottom <= height + 0.1,
          JSON.stringify({ width, height, b }),
        );
      assert(Math.abs(layout.glass.width / layout.glass.height - 4 / 3) < 0.01);
    }
    assert.deepEqual(errors, []);
    console.log(
      engine.name(),
      "tuner, discovery, keyboard, hold, music, guide and sizes OK",
    );
  } finally {
    await browser.close();
  }
}
