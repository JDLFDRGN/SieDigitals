import { json } from "../_lib/util.js";

// Public: the price list the website shows.
export async function onRequestGet({ env }) {
  const [c, i] = await env.DB.batch([
    env.DB.prepare("SELECT id, slug, name, description, unit FROM categories ORDER BY sort, id"),
    env.DB.prepare("SELECT id, category_id, name, basic, complex FROM items ORDER BY sort, id"),
  ]);
  const categories = c.results.map((cat) => ({
    ...cat,
    items: i.results
      .filter((it) => it.category_id === cat.id)
      .map(({ id, name, basic, complex }) => ({ id, name, basic, complex })),
  }));
  return json({ categories });
}
