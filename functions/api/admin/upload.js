import { json, guard, readBody, Invalid } from "../../_lib/util.js";
import { dropOrphans } from "../../_lib/images.js";

const TYPES = { "image/jpeg": (h) => h.startsWith("\xFF\xD8"), "image/png": (h) => h.startsWith("\x89PNG"), "image/webp": (h) => h.startsWith("RIFF") && h.slice(8, 12) === "WEBP" };

// body: { type: "image/jpeg", data: "<base64>" }. The admin page shrinks big photos first.
export const onRequestPost = ({ request, env }) =>
  guard(async () => {
    const b = await readBody(request);
    const mime = String(b.type || "");
    const data = String(b.data || "").replace(/^data:[^,]*,/, "");
    if (!TYPES[mime]) throw new Invalid("Please use a JPG, PNG or WebP image.");
    if (!/^[A-Za-z0-9+/]+={0,2}$/.test(data)) throw new Invalid("That image could not be read.");
    if (data.length > 1_900_000) throw new Invalid("That image is too big. Try a smaller one.");
    let head;
    try { head = atob(data.slice(0, 24)); } catch { throw new Invalid("That image could not be read."); }
    if (!TYPES[mime](head)) throw new Invalid("That file is not a real image.");
    const r = await env.DB.prepare("INSERT INTO images (mime, data, created) VALUES (?1, ?2, ?3)")
      .bind(mime, data, Math.floor(Date.now() / 1000)).run();
    await dropOrphans(env);
    return json({ url: "/api/img/" + r.meta.last_row_id });
  });
