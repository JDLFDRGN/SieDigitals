import { json, guard, readBody, text, Invalid } from "../../_lib/util.js";
import { imagePath, dropOrphans } from "../../_lib/images.js";

// Only these keys can be changed, each with its own check.
const RULES = {
  hero1_image: (v) => imagePath(v, "Homepage picture 1"),
  hero2_image: (v) => imagePath(v, "Homepage picture 2"),
  hero1_caption: (v) => text(v, 30, "Caption 1"),
  hero2_caption: (v) => text(v, 30, "Caption 2"),
  hero_open: (v) => text(v, 40, "Open for commission label"),
  hero_studio: (v) => text(v, 40, "Studio label"),
  hero_place: (v) => text(v, 40, "Place label"),
  hero_line1: (v) => text(v, 40, "Headline"),
  hero_mark: (v) => text(v, 40, "Highlighted headline"),
  hero_lead: (v) => text(v, 200, "Intro text"),
  hero_btn1: (v) => text(v, 40, "First button"),
  hero_btn2: (v) => text(v, 40, "Second button"),
  hero_memo: (v) => text(v, 60, "Sticky note"),
  // the four numbers under the hero; empty means "use the default"
  ...Object.fromEntries([1, 2, 3, 4].flatMap((n) => [
    [`stat${n}_num`, (v) => text(v, 10, `Number ${n}`, false)],
    [`stat${n}_label`, (v) => text(v, 40, `Label ${n}`, false)],
  ])),
  // About page
  about_image: (v) => imagePath(v, "About picture"),
  about_cap1: (v) => text(v, 30, "Photo caption", false),
  about_cap2: (v) => text(v, 30, "Photo caption", false),
  about_label: (v) => text(v, 30, "About label", false),
  about_title: (v) => text(v, 80, "About title", false),
  about_lead: (v) => text(v, 200, "About intro", false),
  about_specs: (v) => list(v, 8, "The info table", (r) => ({ k: text(r?.k, 20, "Info name"), v: text(r?.v, 60, "Info detail", false) })),
  story_label: (v) => text(v, 30, "Story label", false),
  story_note: (v) => text(v, 40, "Story note", false),
  story_title: (v) => text(v, 60, "Story title", false),
  story_intro: (v) => text(v, 300, "Story intro", false),
  story_steps: (v) => list(v, 8, "The story", (r) => ({ when: text(r?.when, 30, "Step date", false), title: text(r?.title, 60, "Step title"), text: text(r?.text, 250, "Step text", false) })),
  kit_label: (v) => text(v, 30, "Toolkit label", false),
  kit_title: (v) => text(v, 60, "Toolkit title", false),
  // featured work and the closing section
  featured_label: (v) => text(v, 30, "Featured label", false),
  featured_note: (v) => text(v, 40, "Featured note", false),
  featured_btn: (v) => text(v, 40, "View all button", false),
  closing_title: (v) => text(v, 60, "Closing title", false),
  closing_intro: (v) => text(v, 200, "Closing intro", false),
  nook_title: (v) => text(v, 24, "Card title", false),
  nook_memo: (v) => text(v, 60, "Card sticky note", false),
  nook_items: (v) => {
    let list;
    try { list = JSON.parse(v); } catch {}
    if (!Array.isArray(list)) throw new Invalid("The design list could not be read.");
    if (list.length > 5) throw new Invalid("The design list can hold up to 5 lines.");
    return JSON.stringify(list.map((t) => text(t, 20, "Design list line")));
  },
  // "What we can fix for you"
  fix_label: (v) => text(v, 30, "Problems label", false),
  fix_note: (v) => text(v, 40, "Problems note", false),
  fix_title: (v) => text(v, 60, "Problems title", false),
  fix_intro: (v) => text(v, 200, "Problems intro", false),
  fixes: (v) => {
    let list;
    try { list = JSON.parse(v); } catch {}
    if (!Array.isArray(list)) throw new Invalid("Problem cards could not be read.");
    if (list.length > 12) throw new Invalid("You can show up to 12 problem cards.");
    return JSON.stringify(list.map((r) => {
      const link = String(r?.link ?? "");
      if (!/^services\.html(#[a-z0-9-]{1,80})?$/.test(link)) throw new Invalid("A problem card has a link that is not valid.");
      return { title: text(r?.title, 100, "Problem"), text: text(r?.text, 160, "Solution", false), link };
    }));
  },
  // "What clients said"
  reviews_label: (v) => text(v, 30, "Reviews label", false),
  reviews_note: (v) => text(v, 40, "Reviews note", false),
  reviews_title: (v) => text(v, 60, "Reviews title", false),
  reviews_intro: (v) => text(v, 200, "Reviews intro", false),
  reviews: (v) => {
    let list;
    try { list = JSON.parse(v); } catch {}
    if (!Array.isArray(list)) throw new Invalid("Reviews could not be read.");
    if (list.length > 12) throw new Invalid("You can show up to 12 reviews.");
    return JSON.stringify(list.map((r) => ({ text: text(r?.text, 300, "Review"), by: text(r?.by, 40, "Client type", false) })));
  },
  portfolio_title: (v) => text(v, 60, "Portfolio title"),
  portfolio_intro: (v) => text(v, 200, "Portfolio intro", false),
  featured_title: (v) => text(v, 60, "Featured title"),
  featured_intro: (v) => text(v, 200, "Featured intro", false),
};

// a list saved as JSON text; `item` checks one entry
const list = (v, max, what, item) => {
  let rows;
  try { rows = JSON.parse(v); } catch {}
  if (!Array.isArray(rows)) throw new Invalid(`${what} could not be read.`);
  if (rows.length > max) throw new Invalid(`${what} can hold up to ${max} entries.`);
  return JSON.stringify(rows.map(item));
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
