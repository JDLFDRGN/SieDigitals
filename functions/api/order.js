import { json, bad, guard, readBody, text, Invalid } from "../_lib/util.js";
import { sendMail } from "../_lib/smtp.js";
import { orderEmail } from "../_lib/email.js";

const peso = (n) => "₱" + n.toLocaleString("en-PH");
const range = (a, b) => (a === b ? peso(a) : `${peso(a)}–${b.toLocaleString("en-PH")}`);

// Public: a customer sends an order. It is saved in D1 first, then emailed to the owner.
export const onRequestPost = ({ request, env }) =>
  guard(async () => {
    const b = await readBody(request);
    if (request.headers.get("X-Requested-With") !== "sie-order") throw new Invalid("Bad request.");

    // hidden field that only bots fill in: pretend it worked
    if (String(b.website ?? "").trim()) return json({ ok: true });

    const name = text(b.name, 80, "Your name");
    const contact = text(b.contact, 120, "Contact (Instagram, Facebook, email or phone)");
    const deadline = text(b.deadline, 10, "Deadline", false);
    const details = text(b.details, 1500, "Details", false);
    if (deadline && !/^\d{4}-\d{2}-\d{2}$/.test(deadline)) throw new Invalid("Deadline is not a valid date.");

    if (!Array.isArray(b.items) || !b.items.length || b.items.length > 20) throw new Invalid("Add at least one service.");

    // prices come from the database, never from the browser
    const { results } = await env.DB.prepare("SELECT name, basic, complex, unit FROM items").all();
    const byName = new Map(results.map((r) => [r.name.toLowerCase(), r]));
    let lo = 0, hi = 0, ask = false;
    const parts = [];
    const lines = b.items.map((x) => {
      const it = byName.get(String(x?.name ?? "").toLowerCase());
      const q = Number(x?.q);
      if (!it) throw new Invalid(`"${String(x?.name ?? "").slice(0, 40)}" is no longer on the price list. Please refresh the page.`);
      if (!Number.isInteger(q) || q < 1 || q > 999) throw new Invalid("Quantity must be a whole number.");
      if (it.basic == null) ask = true;
      else {
        lo += it.basic * q;
        const top = it.complex ?? it.basic;
        hi += top * q;
        if (it.complex == null) ask = true;
      }
      const p = it.basic == null ? "Quote" : range(it.basic, it.complex ?? it.basic) + (it.complex == null ? "+" : "");
      parts.push({ q, name: it.name, unit: it.unit, price: it.basic == null ? "Quote" : range(it.basic * q, (it.complex ?? it.basic) * q) + (it.complex == null ? "+" : "") });
      return `- ${q} x ${it.name} (${p} ${it.unit})`;
    });
    const est = hi ? `${range(lo, hi)}${ask ? ", plus items to be quoted" : ""}` : "to be quoted";

    // simple limit so the inbox can't be flooded: 5 orders per hour per visitor
    const ip = request.headers.get("CF-Connecting-IP") || "unknown";
    const recent = await env.DB.prepare("SELECT COUNT(*) AS n FROM orders WHERE ip = ?1 AND created > ?2")
      .bind(ip, Date.now() - 3600_000).first();
    if (recent.n >= 5) return bad("Too many orders from this connection. Please try again later.", 429);

    const saved = await env.DB.prepare(
      `INSERT INTO orders (created, ip, name, contact, deadline, details, items, estimate, emailed)
       VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, 0)`
    ).bind(Date.now(), ip, name, contact, deadline, details, lines.join("\n"), est).run();
    const oid = saved.meta.last_row_id;

    const body = [
      `New order #${oid} from ${name}`,
      "",
      `Contact: ${contact}`,
      `Deadline: ${deadline || "not set"}`,
      "",
      "Items:",
      ...lines,
      "",
      `Estimate (list price): ${est}`,
      "",
      "Details:",
      details || "(none)",
    ].join("\n");

    const { SMTP_HOST, SMTP_PORT, SMTP_USER } = env;
    const SMTP_PASS = env.SMTP_PASS || env.SMTP_PASSWORD; // either secret name works
    const FAIL = "We couldn't send your order right now. Please use Copy message and send it on Instagram or Facebook.";
    if (!SMTP_HOST || !SMTP_PORT || !SMTP_USER || !SMTP_PASS) {
      console.error("SMTP settings are missing.");
      return bad(FAIL, 502);
    }
    try {
      await sendMail({
        host: SMTP_HOST, port: SMTP_PORT, user: SMTP_USER, pass: SMTP_PASS,
        from: env.MAIL_FROM || SMTP_USER,
        to: env.MAIL_TO || SMTP_USER,
        replyTo: /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(contact) ? contact : "",
        subject: `New order #${oid} from ${name} (${hi ? range(lo, hi) : "quote"})`,
        text: body,
        html: orderEmail({
          id: oid, name, contact, deadline, details, lines: parts, estimate: est,
          when: new Date().toLocaleString("en-PH", { dateStyle: "long", timeStyle: "short", timeZone: "Asia/Manila" }) + " (PH time)",
        }),
      });
    } catch (e) {
      console.error("Order email failed:", e && e.message);
      return bad(FAIL, 502);
    }
    await env.DB.prepare("UPDATE orders SET emailed = 1 WHERE id = ?1").bind(oid).run();
    return json({ ok: true });
  });
