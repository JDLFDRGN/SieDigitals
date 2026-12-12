import { makeCookie, safeEqual } from "../../_lib/auth.js";
import { json, bad, guard, readBody } from "../../_lib/util.js";

const WINDOW = 15 * 60 * 1000; // 15 minutes
const MAX_TRIES = 5;

export const onRequestPost = ({ request, env }) =>
  guard(async () => {
    if (!env.ADMIN_USERNAME || !env.ADMIN_PASSWORD || !env.SESSION_SECRET) {
      return bad("Admin login is not set up yet.", 500);
    }
    const ip = request.headers.get("CF-Connecting-IP") || "unknown";
    const now = Date.now();

    const row = await env.DB.prepare("SELECT n, t FROM attempts WHERE ip = ?1").bind(ip).first();
    if (row && now - row.t < WINDOW && row.n >= MAX_TRIES) {
      return bad("Too many wrong tries. Please wait 15 minutes.", 429);
    }

    const b = await readBody(request);
    const okUser = await safeEqual(b.username ?? "", env.ADMIN_USERNAME);
    const okPass = await safeEqual(b.password ?? "", env.ADMIN_PASSWORD);

    if (!(okUser && okPass)) {
      await env.DB.prepare(
        `INSERT INTO attempts (ip, n, t) VALUES (?1, 1, ?2)
         ON CONFLICT(ip) DO UPDATE SET
           n = CASE WHEN ?2 - t > ${WINDOW} THEN 1 ELSE n + 1 END,
           t = CASE WHEN ?2 - t > ${WINDOW} THEN ?2 ELSE t END`
      ).bind(ip, now).run();
      return bad("Wrong username or password.", 401);
    }

    await env.DB.prepare("DELETE FROM attempts WHERE ip = ?1").bind(ip).run();
    return json({ ok: true }, 200, { "Set-Cookie": await makeCookie(env) });
  });
