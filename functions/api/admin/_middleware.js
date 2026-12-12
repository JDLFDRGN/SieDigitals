import { isAuthed } from "../../_lib/auth.js";
import { json } from "../../_lib/util.js";

export async function onRequest(ctx) {
  const { request, env } = ctx;
  if (new URL(request.url).pathname === "/api/admin/login") return ctx.next();
  if (!(await isAuthed(request, env))) return json({ error: "Not logged in." }, 401);
  // Changes must come from our own admin page (a custom header can't be sent cross-site).
  if (request.method !== "GET" && request.headers.get("X-Requested-With") !== "sie-admin") {
    return json({ error: "Bad request." }, 403);
  }
  return ctx.next();
}
