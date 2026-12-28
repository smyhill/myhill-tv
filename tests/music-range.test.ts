import { expect, it } from "vitest";
import { onRequestGet } from "../functions/music/[track]";

it("serves Safari's probe, open-ended ranges, suffixes and unsatisfiable requests", async () => {
  const env = {
    ASSETS: {
      async fetch(request: Request) {
        expect(request.headers.has("Range")).toBe(false);
        return new Response(new Uint8Array([0, 1, 2, 3, 4]), {
          headers: { "Content-Length": "5", ETag: '"a"' },
        });
      },
    },
  };
  for (const [range, status, contentRange, bytes] of [
    ["bytes=0-1", 206, "bytes 0-1/5", [0, 1]],
    ["bytes=2-", 206, "bytes 2-4/5", [2, 3, 4]],
    ["bytes=-2", 206, "bytes 3-4/5", [3, 4]],
    ["bytes=1-100", 206, "bytes 1-4/5", [1, 2, 3, 4]],
    ["bytes=5-", 416, "bytes */5", []],
    ["bytes=0-0,4-4", 200, null, [0, 1, 2, 3, 4]],
  ] as const) {
    const r = await onRequestGet({
      request: new Request("https://example.test/music/0.mp3", {
        headers: { range },
      }),
      env,
    });
    expect(r.status).toBe(status);
    expect(r.headers.get("Content-Range")).toBe(contentRange);
    expect(Array.from(new Uint8Array(await r.arrayBuffer()))).toEqual(bytes);
  }
  const stale = await onRequestGet({
    request: new Request("https://example.test/music/0.mp3", {
      headers: { Range: "bytes=0-1", "If-Range": '"stale"' },
    }),
    env,
  });
  expect(stale.status).toBe(200);
  expect(
    (
      await onRequestGet({
        request: new Request("https://example.test/music/99.mp3"),
        env,
      })
    ).status,
  ).toBe(404);
});
