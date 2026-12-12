// Login helpers: signed session cookie, constant-time compare.
const enc = new TextEncoder();
export const COOKIE = "sie_admin";
const TTL = 12 * 60 * 60; // session lasts 12 hours

const b64url = (buf) => {
  let s = "";
  new Uint8Array(buf).forEach((b) => (s += String.fromCharCode(b)));
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
};

// The key includes the password, so changing the password logs everyone out.
async function sign(env, msg) {
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(env.SESSION_SECRET + "|" + env.ADMIN_PASSWORD),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  return b64url(await crypto.subtle.sign("HMAC", key, enc.encode(msg)));
}

const digest = async (s) => new Uint8Array(await crypto.subtle.digest("SHA-256", enc.encode(String(s))));

export async function safeEqual(a, b) {
  const [x, y] = await Promise.all([digest(a), digest(b)]);
  let d = 0;
  for (let i = 0; i < x.length; i++) d |= x[i] ^ y[i];
  return d === 0;
}

export async function makeCookie(env) {
  const exp = Math.floor(Date.now() / 1000) + TTL;
  const sig = await sign(env, "sie-admin." + exp);
  return `${COOKIE}=${exp}.${sig}; Max-Age=${TTL}; Path=/; HttpOnly; Secure; SameSite=Strict`;
}

export const clearCookie = `${COOKIE}=; Max-Age=0; Path=/; HttpOnly; Secure; SameSite=Strict`;

export async function isAuthed(request, env) {
  if (!env.SESSION_SECRET || !env.ADMIN_PASSWORD) return false;
  const m = (request.headers.get("Cookie") || "").match(new RegExp("(?:^|;\\s*)" + COOKIE + "=([^;]+)"));
  if (!m) return false;
  const [exp, sig] = m[1].split(".");
  if (!exp || !sig || Number(exp) < Date.now() / 1000) return false;
  return safeEqual(sig, await sign(env, "sie-admin." + exp));
}
