// The order email the owner receives: a "slip" in the Sie Digitals colors.
// Email clients ignore most CSS, so this is table layout with inline styles only.
const SITE = "https://siedigitals.pages.dev";
const C = { bg: "#fdf6f7", card: "#ffffff", blush: "#f9e8eb", line: "#ecd3d8", logo: "#cd848f", rose: "#a8435a", ink: "#3f1823", soft: "#80565f" };
const SERIF = "Cormorant Garamond,Cormorant,Georgia,'Times New Roman',serif";
const SANS = "Jost,'Segoe UI',Helvetica,Arial,sans-serif";
const MONO = "ui-monospace,'SF Mono',Menlo,Consolas,monospace";

export const esc = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

// Turn what the customer typed into a link we can safely reply on (or null).
export function contactLink(contact) {
  const c = String(contact).trim();
  if (/^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/.test(c)) return { href: "mailto:" + encodeURIComponent(c).replace(/%40/g, "@"), label: "Reply by email" };
  if (/^\+?[\d\s()-]{7,20}$/.test(c)) return { href: "tel:" + c.replace(/[^\d+]/g, ""), label: "Call " + c };
  const ig = c.match(/^@?([A-Za-z0-9._]{2,30})$/);
  if (ig) return { href: "https://www.instagram.com/" + ig[1] + "/", label: "Open Instagram" };
  if (/^https:\/\/[^\s<>"]+$/.test(c)) return { href: c, label: "Open link" };
  return null;
}

const label = (t) =>
  `<div style="font:500 10px/1 ${MONO};letter-spacing:.18em;text-transform:uppercase;color:${C.soft};padding-bottom:6px">${esc(t)}</div>`;

export function orderEmail(o) {
  // o: { id, name, contact, deadline, details, lines:[{q,name,price,unit}], estimate, when }
  const link = contactLink(o.contact);
  const deadline = o.deadline
    ? new Date(o.deadline + "T00:00:00Z").toLocaleDateString("en-PH", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" })
    : "Not set";
  const rows = o.lines
    .map(
      (l) => `<tr>
<td width="46" valign="top" style="padding:15px 0;border-bottom:1px dashed ${C.line};font:500 13px/1.5 ${MONO};color:${C.rose};white-space:nowrap">${esc(l.q)}&nbsp;&times;</td>
<td valign="top" style="padding:14px 8px 14px 0;border-bottom:1px dashed ${C.line};font:400 16px/1.4 ${SANS};color:${C.ink}">${esc(l.name)}
<div style="font:400 12px/1.5 ${SANS};color:${C.soft}">${esc(l.unit)}</div></td>
<td align="right" valign="top" style="padding:14px 0;border-bottom:1px dashed ${C.line};font:500 15px/1.4 ${SANS};color:${C.ink};white-space:nowrap">${esc(l.price)}</td></tr>`
    )
    .join("");
  const button = link
    ? `<table role="presentation" cellpadding="0" cellspacing="0" style="margin-top:26px"><tr><td style="border-radius:99px;background:${C.ink}">
<a href="${esc(link.href)}" style="display:inline-block;padding:13px 28px;font:500 14px/1 ${SANS};color:#ffffff;text-decoration:none;border-radius:99px">${esc(link.label)} &rarr;</a></td></tr></table>`
    : "";
  const notes = o.details
    ? `<div style="margin-top:26px">${label("Notes from the customer")}
<div style="background:${C.blush};border-left:3px solid ${C.logo};border-radius:0 12px 12px 0;padding:14px 18px;font:400 15px/1.7 ${SANS};color:${C.ink};white-space:pre-wrap">${esc(o.details)}</div></div>`
    : "";

  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light only"><meta name="supported-color-schemes" content="light only">
<title>New order #${esc(o.id)} from ${esc(o.name)}</title></head>
<body style="margin:0;padding:0;background:${C.bg};-webkit-text-size-adjust:100%">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:${C.bg}">${esc(o.name)} ordered ${o.lines.length} service${o.lines.length === 1 ? "" : "s"}, estimate ${esc(o.estimate)}.</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${C.bg}"><tr><td align="center" style="padding:32px 14px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px">

<tr><td align="center" style="padding-bottom:22px">
<img src="${SITE}/img/logo-mark.png" width="52" height="52" alt="" style="display:inline-block;border-radius:14px;vertical-align:middle">
<span style="display:inline-block;vertical-align:middle;padding-left:12px;font:500 12px/1 ${MONO};letter-spacing:.34em;color:${C.ink}">SIE&nbsp;DIGITALS</span>
</td></tr>

<tr><td style="background:${C.card};border:1px solid ${C.line};border-top:8px solid ${C.logo};border-radius:22px;padding:0">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td style="padding:34px 34px 30px">

<div style="font:500 11px/1 ${MONO};letter-spacing:.2em;text-transform:uppercase;color:${C.rose}">&#10022;&nbsp; Order slip &nbsp;&middot;&nbsp; #${esc(o.id)}</div>
<h1 style="margin:14px 0 6px;font:600 38px/1.1 ${SERIF};color:${C.ink};letter-spacing:-.005em">New order from ${esc(o.name)}</h1>
<div style="font:400 13px/1.5 ${SANS};color:${C.soft}">${esc(o.when)}</div>

<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:26px;background:${C.blush};border-radius:16px"><tr><td style="padding:20px 24px">
${label("Estimate")}
<div style="font:600 34px/1.1 ${SERIF};color:${C.rose}">${esc(o.estimate)}</div>
<div style="font:400 12px/1.5 ${SANS};color:${C.soft};padding-top:4px">List price. You confirm the final amount with the customer.</div>
</td></tr></table>

<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:28px">
<tr><td colspan="3">${label("Services ordered")}</td></tr>
${rows}
</table>

<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:28px"><tr>
<td width="50%" valign="top" style="padding-right:10px">${label("Contact")}<div style="font:400 15px/1.5 ${SANS};color:${C.ink};word-break:break-word">${esc(o.contact)}</div></td>
<td width="50%" valign="top" style="padding-left:10px">${label("Deadline")}<div style="font:400 15px/1.5 ${SANS};color:${C.ink}">${esc(deadline)}</div></td>
</tr></table>

${notes}
${button}

</td></tr></table>
</td></tr>

<tr><td align="center" style="padding:22px 10px 0;font:400 12px/1.7 ${SANS};color:${C.soft}">
Sent automatically from <a href="${SITE}" style="color:${C.rose};text-decoration:underline">siedigitals.pages.dev</a> when someone presses Send order.<br>
A copy is saved in your price database as order #${esc(o.id)}.
</td></tr>

</table></td></tr></table></body></html>`;
}
