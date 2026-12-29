import assert from "node:assert/strict";
import {
  mkdtemp,
  mkdir,
  writeFile,
  copyFile,
  rm,
  readFile,
} from "node:fs/promises";
import { join } from "node:path";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import { chromium } from "playwright";
import sharp from "sharp";
import { inventory } from "../scripts/media.ts";
const temp = await mkdtemp(join(tmpdir(), "myhill-test-"));
const root = join(temp, "public");
const b = await chromium.launch();
try {
  for (let i = 1; i <= 6; i++)
    await sharp({
      create: {
        width: 1600,
        height: 1200,
        channels: 3,
        background: { r: i * 40, g: 130, b: 128 },
      },
    })
      .withMetadata({ orientation: 6 })
      .jpeg()
      .toFile(join(temp, i + ".jpg"));
  const manifest = JSON.parse(
    execFileSync(process.execPath, ["scripts/prepare.mjs", "test", temp], {
      encoding: "utf8",
    }),
  );
  manifest.title = "Test episode";
  await mkdir(join(root, "frames"), { recursive: true });
  await mkdir(join(root, "music"));
  await mkdir(join(root, "illustrations"));
  await mkdir(join(root, "images"));
  await copyFile(
    "public/images/myhill-tv-share.jpg",
    join(root, "images/myhill-tv-share.jpg"),
  );
  await copyFile(
    "public/illustrations/puddle-relay.webp",
    join(root, "illustrations/puddle-relay.webp"),
  );
  for (let i = 0; i < 14; i++)
    await writeFile(join(root, "music", i + ".mp3"), "");
  await copyFile("public/_routes.json", join(root, "_routes.json"));
  for (const [i, f] of manifest.frames.entries()) {
    f.alt = "Test " + (i + 1);
    const name = "test-" + (i + 1) + ".webp";
    await copyFile(join(temp, "test-review", name), join(root, "frames", name));
    const m = await sharp(join(root, f.path)).metadata();
    assert.equal(m.height, 960);
    assert.equal(m.width, 720);
    assert(!m.exif && !m.iptc && !m.xmp && !m.orientation);
  }
  await inventory([manifest], root);
  await writeFile(join(root, "private.jpg"), "");
  await assert.rejects(() => inventory([manifest], root));
  const p = await b.newPage();
  p.setDefaultTimeout(4000);
  let requests = [];
  p.on("request", (r) => requests.push(r.url()));
  await p.route("**/src/episodes.json*", (r) =>
    r.fulfill({
      contentType: "text/javascript",
      body: "export default " + JSON.stringify([manifest]),
    }),
  );
  let broken = false;
  await p.route("**/frames/**", async (r) => {
    const path = new URL(r.request().url()).pathname;
    if (broken || path.endsWith("3.webp")) return r.abort();
    await r.fulfill({
      contentType: "image/webp",
      body: await readFile(join(root, path)),
    });
  });
  await p.goto("http://127.0.0.1:5186/?ch=08&at=2026-12-28T22:30:05Z");
  await p.waitForSelector("img.photo");
  await p.getByText("Hold", { exact: true }).click();
  const next = () => p.getByText("Next", { exact: true }).click();
  for (let k = 1; k <= 6; k++) {
    if (k === 3) await p.waitForSelector('svg[role="img"]');
    else {
      await p.waitForFunction(
        () => document.querySelector("img.photo")?.naturalWidth > 0,
      );
      assert.equal(
        await p.locator("img.photo").getAttribute("alt"),
        "Test " + k,
      );
    }
    await next();
  }
  assert(requests.every((u) => u.startsWith("http://127.0.0.1:5186/")));
  broken = true;
  await p.reload();
  await p.getByText("Hold", { exact: true }).click();
  for (let k = 1; k <= 6; k++) {
    await p.waitForSelector('svg[role="img"]');
    await next();
  }
  await next();
  assert.match(await p.locator(".program").innerText(), /illustrated short/i);
  console.log(
    "Six synthetic frames, auto-rotation, metadata stripping, allowlist, same-origin, one/all failed images OK",
  );
} finally {
  await b.close();
  await rm(temp, { recursive: true, force: true });
}
