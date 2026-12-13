import { Invalid } from "./util.js";

// An image is either a file shipped with the site ("img/g63.jpg") or an upload ("/api/img/12").
export function imagePath(v, label = "Image") {
  const s = String(v ?? "").trim();
  if (!/^(\/api\/img\/\d{1,9}|img\/[A-Za-z0-9_.-]{1,80})$/.test(s)) throw new Invalid(`${label} is missing or not valid.`);
  return s;
}

// Delete uploads nothing uses any more. Uploads younger than an hour are kept
// because someone may still be editing a row that has not been saved yet.
export async function dropOrphans(env) {
  await env.DB.prepare(
    `DELETE FROM images WHERE created < ?1
       AND ('/api/img/' || id) NOT IN (SELECT image FROM works)
       AND ('/api/img/' || id) NOT IN (SELECT value FROM settings)`
  ).bind(Math.floor(Date.now() / 1000) - 3600).run();
}
