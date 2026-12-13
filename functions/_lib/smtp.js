// Minimal SMTP client for Cloudflare Workers / Pages Functions (TCP sockets).
// Port 465 = TLS from the start. Port 587 (or 2525) = STARTTLS. Port 25 is blocked on Cloudflare.
import { connect } from "cloudflare:sockets";

const enc = new TextEncoder();
const dec = new TextDecoder();

const b64 = (v) => {
  const bytes = typeof v === "string" ? enc.encode(v) : v;
  let s = "";
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(s);
};
const wrap = (s) => s.replace(/.{1,76}/g, "$&\r\n").trimEnd();
const clean = (s) => String(s).replace(/[\r\n]+/g, " ").trim();
const mime = (s) => (/^[\x20-\x7e]*$/.test(s) ? s : `=?UTF-8?B?${b64(s)}?=`);
const addr = (a) => {
  a = clean(a);
  if (!/^[^\s<>",;]+@[^\s<>",;]+$/.test(a)) throw new Error("Bad email address: " + a);
  return a;
};

class Smtp {
  constructor(sock) {
    this.sock = sock;
    this.hook();
  }
  hook() {
    this.reader = this.sock.readable.getReader();
    this.writer = this.sock.writable.getWriter();
    this.buf = "";
  }
  async upgrade() {
    this.reader.releaseLock();
    this.writer.releaseLock();
    this.sock = this.sock.startTls();
    this.hook();
  }
  // read one full (possibly multi-line) reply
  async reply() {
    for (;;) {
      const lines = this.buf.split("\r\n");
      lines.pop(); // incomplete tail
      const last = lines[lines.length - 1];
      if (last && /^\d{3} /.test(last)) {
        const text = lines.join("\n");
        this.buf = this.buf.slice(lines.join("\r\n").length + 2);
        return { code: +last.slice(0, 3), text };
      }
      const { value, done } = await this.reader.read();
      if (done) throw new Error("SMTP connection closed unexpectedly.");
      this.buf += dec.decode(value, { stream: true });
    }
  }
  async send(line, ...ok) {
    await this.writer.write(enc.encode(line + "\r\n"));
    return this.expect(ok);
  }
  async expect(ok) {
    const r = await this.reply();
    if (!ok.includes(r.code)) throw new Error(`SMTP ${r.code}: ${r.text.split("\n").pop().slice(4, 120)}`);
    return r;
  }
  close() {
    try { this.sock.close(); } catch {}
  }
}

export async function sendMail(opt, connectFn = connect) {
  const { host, port, user, pass, subject, text, html } = opt;
  const from = addr(opt.from), to = addr(opt.to), replyTo = opt.replyTo ? addr(opt.replyTo) : "";
  const secure = Number(port) === 465;

  const run = async () => {
    const sock = connectFn({ hostname: host, port: Number(port) }, { secureTransport: secure ? "on" : "starttls", allowHalfOpen: false });
    const s = new Smtp(sock);
    try {
      await s.expect([220]);
      let hello = await s.send("EHLO siedigitals.pages.dev", 250);
      if (!secure) {
        await s.send("STARTTLS", 220);
        await s.upgrade();
        hello = await s.send("EHLO siedigitals.pages.dev", 250);
      }
      if (/AUTH[^\n]*\bPLAIN\b/i.test(hello.text)) {
        await s.send("AUTH PLAIN " + b64(`\0${user}\0${pass}`), 235);
      } else {
        await s.send("AUTH LOGIN", 334);
        await s.send(b64(user), 334);
        await s.send(b64(pass), 235);
      }
      await s.send(`MAIL FROM:<${from}>`, 250);
      await s.send(`RCPT TO:<${to}>`, 250, 251);
      await s.send("DATA", 354);
      const part = (type, data) => `Content-Type: ${type}; charset=utf-8\r\nContent-Transfer-Encoding: base64\r\n\r\n${wrap(b64(data))}`;
      const boundary = "=_sie_" + crypto.randomUUID().replace(/-/g, "");
      const content = html
        ? [
            `Content-Type: multipart/alternative; boundary="${boundary}"`,
            "",
            `--${boundary}`, part("text/plain", text),
            `--${boundary}`, part("text/html", html),
            `--${boundary}--`,
          ].join("\r\n")
        : part("text/plain", text);
      const msg = [
        `From: ${mime("Sie Digitals Orders")} <${from}>`,
        `To: <${to}>`,
        ...(replyTo ? [`Reply-To: <${replyTo}>`] : []),
        `Subject: ${mime(clean(subject).slice(0, 150))}`,
        `Date: ${new Date().toUTCString()}`,
        `Message-ID: <${crypto.randomUUID()}@siedigitals.pages.dev>`,
        "MIME-Version: 1.0",
        content,
      ].join("\r\n");
      await s.send(msg + "\r\n.", 250);
      await s.send("QUIT", 221).catch(() => {});
    } finally {
      s.close();
    }
  };

  let timer;
  const timeout = new Promise((_, rej) => (timer = setTimeout(() => rej(new Error("SMTP timed out.")), 20000)));
  try {
    await Promise.race([run(), timeout]);
  } finally {
    clearTimeout(timer);
  }
}
