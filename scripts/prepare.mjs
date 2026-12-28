import sharp from "sharp";
import { resolve, join, relative, isAbsolute } from "node:path";
import { mkdir, realpath, lstat } from "node:fs/promises";
import assert from "node:assert/strict";
const [slug, dir] = process.argv.slice(2);
assert(
  dir && /^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug),
  "Pass public slug and an external directory containing 1.jpg through 6.jpg",
);
const source = await realpath(dir);
const rel = relative(process.cwd(), source);
assert(
  !isAbsolute(rel) && rel.startsWith("../"),
  "Use a directory outside this project",
);
const dest = join(source, slug + "-review");
await mkdir(dest);
const frames = [];
for (let i = 1; i <= 6; i++) {
  const file = join(source, i + ".jpg");
  assert((await lstat(file)).isFile());
  const name = slug + "-" + i + ".webp";
  const path = resolve(dest, name);
  await sharp(file)
    .rotate()
    .resize({
      width: 1280,
      height: 960,
      fit: "inside",
      withoutEnlargement: true,
    })
    .webp({ quality: 88 })
    .toFile(path);
  const m = await sharp(path).metadata();
  assert(!m.exif && !m.xmp && !m.iptc && !m.icc && !m.orientation);
  frames.push({ path: "/frames/" + name, alt: "" });
}
console.log(
  JSON.stringify({ slug, title: "", kind: "photo", frames }, null, 2),
);
