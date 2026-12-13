import { json } from "../_lib/util.js";

// Public: portfolio pieces and the editable bits of text/images the site shows.
export async function onRequestGet({ env }) {
  const [w, s] = await env.DB.batch([
    env.DB.prepare("SELECT id, title, category, text, image, featured FROM works ORDER BY sort, id"),
    env.DB.prepare("SELECT key, value FROM settings"),
  ]);
  return json({
    works: w.results.map((x) => ({ ...x, featured: !!x.featured })),
    settings: Object.fromEntries(s.results.map((r) => [r.key, r.value])),
  });
}
