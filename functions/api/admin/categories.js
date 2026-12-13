import { json, bad, guard, readBody, text, id, slugify, Invalid } from "../../_lib/util.js";

const fields = (b) => ({
  name: text(b.name, 60, "Category name"),
  description: text(b.description, 200, "Description", false),
});

export const onRequestPost = ({ request, env }) =>
  guard(async () => {
    const f = fields(await readBody(request));
    const base = slugify(f.name);
    let slug = base;
    for (let n = 2; await env.DB.prepare("SELECT 1 FROM categories WHERE slug = ?1").bind(slug).first(); n++) {
      slug = `${base}-${n}`;
    }
    await env.DB.prepare(
      `INSERT INTO categories (slug, name, description, sort)
       VALUES (?1, ?2, ?3, (SELECT COALESCE(MAX(sort), 0) + 1 FROM categories))`
    ).bind(slug, f.name, f.description).run();
    return json({ ok: true });
  });

export const onRequestPut = ({ request, env }) =>
  guard(async () => {
    const b = await readBody(request);
    const f = fields(b);
    const r = await env.DB.prepare("UPDATE categories SET name = ?1, description = ?2 WHERE id = ?3")
      .bind(f.name, f.description, id(b.id)).run();
    if (!r.meta.changes) throw new Invalid("Category not found.");
    return json({ ok: true });
  });

export const onRequestDelete = ({ request, env }) =>
  guard(async () => {
    const cid = id(new URL(request.url).searchParams.get("id"));
    await env.DB.batch([
      env.DB.prepare("DELETE FROM items WHERE category_id = ?1").bind(cid),
      env.DB.prepare("DELETE FROM categories WHERE id = ?1").bind(cid),
    ]);
    return json({ ok: true });
  });
