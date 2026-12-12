export class Invalid extends Error {}

export const json = (data, status = 200, headers = {}) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store", ...headers },
  });

export const bad = (msg, status = 400) => json({ error: msg }, status);

// Run a handler; validation problems become 400s, anything else a generic 500.
export async function guard(fn) {
  try {
    return await fn();
  } catch (e) {
    if (e instanceof Invalid) return bad(e.message);
    console.error(e);
    return bad("Something went wrong. Try again.", 500);
  }
}

export async function readBody(request) {
  if (!(request.headers.get("Content-Type") || "").includes("application/json")) throw new Invalid("Bad request.");
  try {
    return await request.json();
  } catch {
    throw new Invalid("Bad request.");
  }
}

// blank = null = "Quote"
export function price(v, label) {
  if (v === null || v === undefined || String(v).trim() === "") return null;
  const n = Number(v);
  if (!Number.isInteger(n) || n < 0 || n > 1000000) throw new Invalid(`${label} must be a whole number (leave it blank for Quote).`);
  return n;
}

export function text(v, max, label, required = true) {
  const s = String(v ?? "").trim();
  if (required && !s) throw new Invalid(`${label} is required.`);
  if (s.length > max) throw new Invalid(`${label} is too long (max ${max} characters).`);
  return s;
}

export const id = (v) => {
  const n = Number(v);
  if (!Number.isInteger(n) || n < 1) throw new Invalid("Bad id.");
  return n;
};

export const slugify = (s) =>
  s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40) || "category";
