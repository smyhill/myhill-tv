import { tracks } from "../../src/tracks";

type Context = {
  request: Request;
  env: { ASSETS: { fetch(request: Request): Promise<Response> } };
};

export function byteRange(
  header: string,
  size: number,
): [number, number] | null | "unsatisfiable" {
  const parts = /^bytes=(\d*)-(\d*)$/i.exec(header.trim());
  if (!parts || (!parts[1] && !parts[2])) return null;

  if (!parts[1]) {
    const count = Number(parts[2]);
    return count ? [Math.max(0, size - count), size - 1] : "unsatisfiable";
  }

  const start = Number(parts[1]);
  const end = parts[2] ? Math.min(Number(parts[2]), size - 1) : size - 1;
  return start < size && start <= end ? [start, end] : "unsatisfiable";
}

export async function onRequestGet({ request, env }: Context) {
  const url = new URL(request.url);
  const track = /^\/music\/(0|[1-9]\d?)\.mp3$/.exec(url.pathname);
  if (!track || Number(track[1]) >= tracks.length)
    return new Response(null, { status: 404 });

  const upstreamHeaders = new Headers(request.headers);
  upstreamHeaders.delete("Range");
  upstreamHeaders.delete("If-Range");
  const asset = await env.ASSETS.fetch(
    new Request(request, { headers: upstreamHeaders }),
  );
  if (asset.status !== 200) return asset;

  const headers = new Headers(asset.headers);
  headers.set("Accept-Ranges", "bytes");
  const validator = request.headers.get("If-Range");
  const unchanged =
    !validator ||
    validator === headers.get("Last-Modified") ||
    (!validator.startsWith("W/") && validator === headers.get("ETag"));
  const range = request.headers.get("Range");
  if (
    !range ||
    !unchanged ||
    !/^bytes=(?:\d+-\d*|-\d+)$/i.test(range.trim()) ||
    headers.has("Content-Encoding")
  ) {
    return new Response(asset.body, { headers });
  }

  // Pages may stream a static file without a Content-Length. Tracks are
  // allowlisted MP3s under 2.5 MB, so determine the length from the body.
  const bytes = await asset.arrayBuffer();
  const size = bytes.byteLength;
  const slice = byteRange(range, size);
  if (!slice || slice === "unsatisfiable") {
    headers.set("Content-Range", "bytes */" + size);
    headers.set("Content-Length", "0");
    return new Response(null, { status: 416, headers });
  }

  const [start, end] = slice;
  headers.set("Content-Range", `bytes ${start}-${end}/${size}`);
  headers.set("Content-Length", String(end - start + 1));
  return new Response(bytes.slice(start, end + 1), { status: 206, headers });
}
