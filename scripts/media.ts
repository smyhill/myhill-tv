import sharp from "sharp";
import { lstatSync, readdirSync } from "node:fs";
import { join } from "node:path";
import assert from "node:assert/strict";
type Shot = { path: string; alt: string; caption?: string };
export type Episode = {
  slug: string;
  title: string;
  kind: "photo";
  frames: Shot[];
};
export function validate(episodes: Episode[]) {
  const slugs = new Set<string>(),
    files = new Set<string>();
  assert(Array.isArray(episodes));
  for (const e of episodes) {
    assert(
      Object.keys(e).every((x) =>
        ["slug", "title", "kind", "frames"].includes(x),
      ),
    );
    assert(
      typeof e.slug === "string" &&
        /^[a-z0-9]+(-[a-z0-9]+)*$/.test(e.slug) &&
        !slugs.has(e.slug),
    );
    slugs.add(e.slug);
    assert(
      e.kind === "photo" &&
        typeof e.title === "string" &&
        e.title.trim() &&
        e.title.length <= 40,
    );
    assert(Array.isArray(e.frames) && e.frames.length === 6);
    for (const [i, f] of e.frames.entries()) {
      assert(
        Object.keys(f).every((x) => ["path", "alt", "caption"].includes(x)),
      );
      assert(f.path === "/frames/" + e.slug + "-" + (i + 1) + ".webp");
      assert(typeof f.alt === "string" && f.alt.trim() && f.alt.length <= 240);
      assert(
        f.caption === undefined ||
          (typeof f.caption === "string" && f.caption.length <= 42),
      );
      files.add(f.path.slice(1));
    }
  }
  return files;
}
export async function inventory(episodes: Episode[], dir = "public") {
  const files = validate(episodes);
  const expected = [
    ...files,
    "_routes.json",
    "illustrations/puddle-relay.webp",
    "images/myhill-tv-share.jpg",
    ...Array.from({ length: 14 }, (_, k) => "music/" + k + ".mp3"),
  ];
  assert(lstatSync(dir).isDirectory());
  function visit(path: string): string[] {
    return readdirSync(join(dir, path), { withFileTypes: true }).flatMap(
      (d) => {
        assert(!d.isSymbolicLink(), "No public symlinks");
        const name = join(path, d.name);
        return d.isDirectory() ? visit(name) : [name];
      },
    );
  }
  assert.deepEqual(
    visit("").sort(),
    expected.sort(),
    "Unexpected or missing public files",
  );
  for (const f of files) {
    const img = sharp(join(dir, f), { failOn: "warning" });
    const m = await img.metadata();
    assert(
      m.format === "webp" &&
        m.width <= 1280 &&
        m.height <= 960 &&
        !m.exif &&
        !m.iptc &&
        !m.xmp &&
        !m.icc &&
        !m.comments &&
        !m.orientation &&
        (!m.pages || m.pages === 1),
    );
    await img.stats();
  }
}
