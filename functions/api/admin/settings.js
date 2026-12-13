import { json, guard, readBody, text, Invalid } from "../../_lib/util.js";
import { imagePath, dropOrphans } from "../../_lib/images.js";

// Only these keys can be changed, each with its own check.
const RULES = {
  hero1_image: (v) => imagePath(v, "Homepage picture 1"),
  hero2_image: (v) => imagePath(v, "Homepage picture 2"),
  hero1_caption: (v) => text(v, 30, "Caption 1"),
  hero2_caption: (v) => text(v, 30, "Caption 2"),
  portfolio_title: (v) => text(v, 60, "Portfolio title"),
  portfolio_intro: (v) => text(v, 200, "Portfolio intro", false),
  featured_title: (v) => text(v, 60, "Featured title"),
  featured_intro: (v) => text(v, 200, "Featured intro", false),
};

// body: { values: { key: value, ... } }
export const onRequestPut = ({ request, env }) =>
  guard(async () => {
    const b = await readBody(request);
    const entries = Object.entries(b.values || {});
    if (!entries.length) throw new Invalid("Nothing to save.");
    const clean = entries.map(([k, v]) => {
      if (!RULES[k]) throw new Invalid("Unknown setting.");
      return [k, RULES[k](v)];
    });
    await env.DB.batch(
      clean.map(([k, v]) =>
        env.DB.prepare("INSERT INTO settings (key, value) VALUES (?1, ?2) ON CONFLICT(key) DO UPDATE SET value = excluded.value").bind(k, v))
    );
    await dropOrphans(env);
    return json({ ok: true });
  });
