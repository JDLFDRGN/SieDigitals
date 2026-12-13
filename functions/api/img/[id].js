// Public: serves an uploaded image from the database. Images never change once uploaded
// (a replacement gets a new id), so browsers and Cloudflare may cache them for a year.
export async function onRequestGet({ params, env, request }) {
  const id = Number(params.id);
  if (!Number.isInteger(id) || id < 1) return new Response("Not found", { status: 404 });
  const etag = `"img-${id}"`;
  if (request.headers.get("If-None-Match") === etag) return new Response(null, { status: 304, headers: { ETag: etag } });
  const row = await env.DB.prepare("SELECT mime, data FROM images WHERE id = ?1").bind(id).first();
  if (!row) return new Response("Not found", { status: 404 });
  const bin = Uint8Array.from(atob(row.data), (c) => c.charCodeAt(0));
  return new Response(bin, {
    headers: {
      "Content-Type": row.mime,
      "Cache-Control": "public, max-age=31536000, immutable",
      ETag: etag,
      "X-Content-Type-Options": "nosniff",
    },
  });
}
