import { json, guard, readBody, text, price, id, Invalid } from "../../_lib/util.js";

const fields = (b) => ({
  name: text(b.name, 80, "Item name"),
  basic: price(b.basic, "Basic price"),
  complex: price(b.complex, "Complex price"),
  unit: text(b.unit, 30, "Priced (e.g. per slide)", false) || "per design",
});

// Order links and the order form find an item by its name, so names must be unique.
async function checkUnique(env, name, exceptId = 0) {
  const dupe = await env.DB.prepare("SELECT 1 FROM items WHERE lower(name) = lower(?1) AND id <> ?2")
    .bind(name, exceptId).first();
  if (dupe) throw new Invalid(`There is already an item called "${name}".`);
}

export const onRequestPost = ({ request, env }) =>
  guard(async () => {
    const b = await readBody(request);
    const f = fields(b);
    const cid = id(b.category_id);
    if (!(await env.DB.prepare("SELECT 1 FROM categories WHERE id = ?1").bind(cid).first())) {
      throw new Invalid("Category not found.");
    }
    await checkUnique(env, f.name);
    await env.DB.prepare(
      `INSERT INTO items (category_id, name, basic, complex, unit, sort)
       VALUES (?1, ?2, ?3, ?4, ?5, (SELECT COALESCE(MAX(sort), 0) + 1 FROM items WHERE category_id = ?1))`
    ).bind(cid, f.name, f.basic, f.complex, f.unit).run();
    return json({ ok: true });
  });

export const onRequestPut = ({ request, env }) =>
  guard(async () => {
    const b = await readBody(request);
    const f = fields(b);
    const iid = id(b.id);
    await checkUnique(env, f.name, iid);
    const r = await env.DB.prepare("UPDATE items SET name = ?1, basic = ?2, complex = ?3, unit = ?4 WHERE id = ?5")
      .bind(f.name, f.basic, f.complex, f.unit, iid).run();
    if (!r.meta.changes) throw new Invalid("Item not found.");
    return json({ ok: true });
  });

export const onRequestDelete = ({ request, env }) =>
  guard(async () => {
    await env.DB.prepare("DELETE FROM items WHERE id = ?1").bind(id(new URL(request.url).searchParams.get("id"))).run();
    return json({ ok: true });
  });
