import { json, guard, readBody, id, Invalid } from "../../_lib/util.js";

// body: { type: "category" | "item", ids: [first, second, ...] }
export const onRequestPost = ({ request, env }) =>
  guard(async () => {
    const b = await readBody(request);
    const table = b.type === "category" ? "categories" : b.type === "item" ? "items" : null;
    if (!table || !Array.isArray(b.ids) || !b.ids.length || b.ids.length > 500) throw new Invalid("Bad request.");
    await env.DB.batch(
      b.ids.map((x, n) => env.DB.prepare(`UPDATE ${table} SET sort = ?1 WHERE id = ?2`).bind(n + 1, id(x)))
    );
    return json({ ok: true });
  });
