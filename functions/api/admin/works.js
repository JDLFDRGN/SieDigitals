import { json, guard, readBody, text, id, Invalid } from "../../_lib/util.js";
import { imagePath, dropOrphans } from "../../_lib/images.js";

const fields = (b) => ({
  title: text(b.title, 80, "Title"),
  category: text(b.category, 40, "Category"),
  text: text(b.text, 300, "Description", false),
  image: imagePath(b.image, "Image"),
  featured: b.featured ? 1 : 0,
});

export const onRequestPost = ({ request, env }) =>
  guard(async () => {
    const f = fields(await readBody(request));
    await env.DB.prepare(
      `INSERT INTO works (title, category, text, image, featured, sort)
       VALUES (?1, ?2, ?3, ?4, ?5, (SELECT COALESCE(MAX(sort), 0) + 1 FROM works))`
    ).bind(f.title, f.category, f.text, f.image, f.featured).run();
    return json({ ok: true });
  });

export const onRequestPut = ({ request, env }) =>
  guard(async () => {
    const b = await readBody(request);
    const f = fields(b);
    const r = await env.DB.prepare("UPDATE works SET title=?1, category=?2, text=?3, image=?4, featured=?5 WHERE id=?6")
      .bind(f.title, f.category, f.text, f.image, f.featured, id(b.id)).run();
    if (!r.meta.changes) throw new Invalid("Work not found.");
    await dropOrphans(env);
    return json({ ok: true });
  });

export const onRequestDelete = ({ request, env }) =>
  guard(async () => {
    await env.DB.prepare("DELETE FROM works WHERE id = ?1").bind(id(new URL(request.url).searchParams.get("id"))).run();
    await dropOrphans(env);
    return json({ ok: true });
  });
