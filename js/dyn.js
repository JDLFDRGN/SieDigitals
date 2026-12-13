// Loads the price list from /api/services and draws it into the page.
// If the request fails (offline, local preview, no database yet) the prices already
// written in the HTML stay on the page, so the site never ends up empty.
(() => {
  const peso = (n) => "₱" + n.toLocaleString("en-PH");
  const pad = (n) => String(n).padStart(2, "0");
  const el = (tag, props = {}, ...kids) => {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) {
      if (k === "class") e.className = v;
      else if (k === "text") e.textContent = v;
      else e.setAttribute(k, v);
    }
    e.append(...kids);
    return e;
  };
  // "₱80–150", "₱80" when both are equal, "₱80+" when the complex one is a quote
  const range = (b, c) => {
    if (b == null) return "Quote";
    if (c == null) return peso(b) + "+";
    return b === c ? peso(b) : peso(b) + "–" + c.toLocaleString("en-PH");
  };
  const plural = (n) => n + (n === 1 ? " item" : " items");

  function services(cats) {
    const sheet = document.querySelector(".sheet");
    if (!sheet) return;
    sheet.querySelectorAll(":scope > details.row").forEach((d) => d.remove());
    cats.forEach((c, n) => {
      const body = c.items.length
        ? el(
            "table",
            {},
            el("thead", {}, el("tr", {},
              el("th", { text: "Item" }), el("th", { text: "Price" }), el("th", { text: "Priced" }),
              el("th", {}, el("span", { class: "sr", text: "Order" })))),
            el("tbody", {}, ...c.items.map((it) =>
              el("tr", {},
                el("th", { scope: "row", text: it.name }),
                el("td", {}, el("b", { text: range(it.basic, it.complex) })),
                el("td", { class: "unit", text: it.unit }),
                el("td", {}, el("a", {
                  href: "order.html?item=" + encodeURIComponent(it.name),
                  "aria-label": "Order " + it.name,
                  text: "Order →",
                })))))
          )
        : el("p", { text: "No items yet." });
      sheet.append(
        el("details", { class: "row", open: "", id: c.slug },
          el("summary", {},
            el("em", { text: pad(n + 1) }),
            el("b", { text: c.name }),
            el("span", { class: "from" }, el("small", { text: "includes" }), el("b", { class: "num", text: plural(c.items.length) })),
            el("i")),
          el("div", { class: "inner" }, ...(c.description ? [el("p", { text: c.description })] : []), body))
      );
    });
  }

  function order(cats) {
    const tabs = document.querySelector(".tabs");
    if (!tabs) return;
    tabs.parentElement.querySelectorAll(":scope > .panel").forEach((p) => p.remove());
    tabs.textContent = "";
    let after = tabs;
    cats.forEach((c, n) => {
      tabs.append(el("button", { type: "button", "data-tab": c.slug, ...(n === 0 ? { class: "on" } : {}), text: c.name }));
      const add = (it) =>
        el("button", {
          type: "button", class: "add", "data-item": it.name, "data-name": it.name,
          "data-lo": it.basic == null ? "" : String(it.basic), "data-hi": it.complex == null ? "" : String(it.complex),
          "aria-label": `Add ${it.name}, ${range(it.basic, it.complex)}`,
        }, el("span", { text: "Add" }), el("b", { text: range(it.basic, it.complex) }));
      const panel = el("div", { class: "panel", "data-panel": c.slug, ...(n === 0 ? {} : { hidden: "" }) },
        el("ul", {}, ...c.items.map((it) =>
          el("li", {}, el("span", {}, it.name, el("small", { text: it.unit })), add(it)))));
      after.after(panel);
      after = panel;
    });
  }

  function facts(cats) {
    const all = cats.flatMap((c) => c.items);
    const lows = all.map((i) => i.basic).filter((p) => p != null);
    const set = (k, v) => document.querySelectorAll(`[data-fact="${k}"]`).forEach((e) => (e.textContent = v));
    set("items", String(all.length));
    set("categories", String(cats.length));
    if (lows.length) set("lowest", peso(Math.min(...lows)));
  }

  function kit(cats) {
    const box = document.querySelector("[data-kit]");
    if (!box) return;
    box.textContent = "";
    cats.forEach((c, n) =>
      box.append(el("div", {}, el("em", { text: pad(n + 1) }), el("b", { text: c.name }),
        el("p", {}, ...c.items.map((it) => el("span", { text: it.name }))))));
  }

  // the admin page calls this to redraw the price list after a change
  window.sieDrawServices = services;
  window.sieDrawKit = kit;

  window.sieReady = fetch("/api/services", { cache: "no-store" })
    .then((r) => (r.ok ? r.json() : Promise.reject(new Error("no data"))))
    .then((d) => {
      if (!d || !Array.isArray(d.categories)) throw new Error("bad data");
      services(d.categories);
      order(d.categories);
      facts(d.categories);
      kit(d.categories);
    })
    .catch(() => {});
})();
