import { json } from "../_lib/util.js";

// Public: the price list the website shows.
// "Priced" (per slide, per design...) belongs to each item. The old per-category value
// is only used as a fallback for an item that has none.
export async function onRequestGet({ env }) {
  const [c, i] = await env.DB.batch([
    env.DB.prepare("SELECT id, slug, name, description, unit FROM categories ORDER BY sort, id"),
    env.DB.prepare("SELECT id, category_id, name, basic, complex, unit FROM items ORDER BY sort, id"),
  ]);
  const categories = c.results.map((cat) => ({
    id: cat.id,
    slug: cat.slug,
    name: cat.name,
    description: cat.description,
    items: i.results
      .filter((it) => it.category_id === cat.id)
      .map((it) => ({
        id: it.id,
        name: it.name,
        basic: it.basic,
        complex: it.complex,
        unit: it.unit || cat.unit || "per design",
      })),
  }));
  return json({ categories });
}
