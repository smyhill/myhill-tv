import { chromium, webkit } from "playwright";
import assert from "node:assert/strict";
const dev = "http://127.0.0.1:5186/";
const preview = "http://127.0.0.1:8788/";
for (const engine of [chromium, webkit]) {
  const browser = await engine.launch();
  try {
    const p = await browser.newPage({
      viewport: { width: 390, height: 844 },
      hasTouch: true,
    });
    p.setDefaultTimeout(5000);
    const click = (name) =>
      p.getByRole("button", { name, exact: true }).click();
    const guide = () => click("Guide");
    const close = () => click("Close");
    const watch = (station, t) => p.goto(dev + "?ch=" + station + "&at=" + t);
    let requests = [];
    p.on("request", (r) => requests.push(r.url()));
    await watch("08", "2026-12-31T23:15:02Z");
    await p.locator("img[src*=puddle-relay]").evaluate((i) => i.decode());
    assert.match(await p.locator(".pixel").innerText(), /Puddle Relay/i);
    await click("Hold");
    for (let i = 0; i < 6; i++) {
      await click("Next");
      const img = p.locator(".atlas img");
      await img.evaluate((i) => i.decode());
      assert.equal(
        await img.evaluate((i) => i.style.top),
        i === 0 || i === 1 ? "0%" : i < 4 ? "-100%" : "-200%",
      );
    }
    await click("Next");
    assert.match(await p.locator(".signoff").innerText(), /Puddle Relay/);
    assert(requests.filter((u) => u.endsWith("puddle-relay.webp")).length <= 1);
    await watch("08", "2026-12-31T23:16:02Z");
    assert.match(
      await p.locator(".pixel footer").innerText(),
      /Lost and Found/i,
    );

    await guide();
    assert.equal(
      await p.getByRole("button", { name: "Field notes", exact: true }).count(),
      0,
    );
    await close();
    for (const [ch, t, count] of [
      ["73", "2026-12-30T23:14:32Z", 1],
      ["17", "2026-12-31T23:14:11Z", 2],
      ["22", "2026-12-31T23:14:42Z", 3],
    ]) {
      await watch(ch, t);
      await p.waitForFunction(
        (id) => localStorage.getItem("myhill-tv.discovered.v1")?.includes(id),
        ch,
      );
      await guide();
      await click("Field notes");
      await click("Save this observation");
      await click("Save this observation");
      assert.equal(await p.locator(".dossier").count(), 1);
      assert.equal(await p.locator(".observation").count(), count);
      assert.match(await p.locator(".dossier").innerText(), /Dec 31, 2026/);
      assert.equal(
        await p.locator(".dossier aside").count(),
        count === 3 ? 1 : 0,
      );
      if (count === 3 && process.env.OUT && engine === chromium)
        await p.screenshot({ path: process.env.OUT + "/Field-notes.png" });
      await close();
    }
    await p.reload();
    await guide();
    await click("Field notes");
    assert.equal(await p.locator(".observation").count(), 3);
    await close();

    await watch("17", "2026-12-31T23:15:52Z");
    await p.locator(".addendum").waitFor();
    await watch("73", "2026-12-31T23:15:52Z");
    await p.locator(".operator").waitFor();
    await watch("22", "2026-12-31T23:15:52Z");
    await p.locator(".infrared").waitFor();
    await click("Show station information");
    assert.match(await p.locator(".on-screen-info").innerText(), /22/);
    await click("Hide station information");

    await p.goto(preview + "?ch=08");
    await guide();
    await click("Hourly forecast");
    await p.locator(".hour-table tbody tr").first().waitFor({ timeout: 9500 });
    assert.equal(await p.locator(".hour-table tbody tr").count(), 12);
    await click("Back to the guide");
    await close();
    await click("CH −");
    await guide();
    await p.getByLabel("Music selection").selectOption("late");
    await p.locator("input[type=range]").fill("0.32");
    await close();
    await click("Play LocalCast music");
    await p.waitForFunction(
      () =>
        document.querySelector("audio").src.endsWith("/2.mp3") &&
        document.querySelector("audio").currentTime > 0.05,
    );
    await p.reload();
    await guide();
    assert.equal(await p.getByLabel("Music selection").inputValue(), "late");
    assert.equal(await p.locator("input[type=range]").inputValue(), "0.32");
    assert(
      await p
        .locator("audio")
        .evaluate((a) => a.paused && !a.getAttribute("src")),
    );
    console.log(
      engine.name(),
      "alternate short and program cues, local notes, deep-link forecast, station display and music preferences OK",
    );
  } finally {
    await browser.close();
  }
}
