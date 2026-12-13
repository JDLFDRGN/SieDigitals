// Loads portfolio pieces, homepage pictures and headings from /api/work (set in the admin page).
// If the request fails (offline, local preview, no database yet) the pictures and text already
// written in the HTML stay on the page, so the site never ends up empty.
(() => {
  const $ = (s, r = document) => r.querySelector(s);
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
  const abs = (u) => (/^(\/|https?:)/.test(u) ? u : "/" + u);
  const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "other";
  const setText = (sel, v) => { const n = $(sel); if (n && v != null && v !== "") n.textContent = v; };

  function heroText(s) {
    const put = (sel, v) => { const n = $(sel); if (n && v) n.textContent = v; };
    const live = $(".hero .strip .live"); // keeps its little dot
    if (live && s.hero_open) live.lastChild.textContent = s.hero_open;
    put(".hero .strip span:nth-child(2)", s.hero_studio);
    put(".hero .strip span:nth-child(4)", s.hero_place);
    put(".hero h1 > span", s.hero_line1);
    put(".hero h1 .mark", s.hero_mark);
    put(".hero .lead", s.hero_lead);
    put(".hero .cols2 .btn", s.hero_btn1);
    put(".hero .cols2 .link", s.hero_btn2);
    const memo = $(".hero .memo");
    if (memo && s.hero_memo) {
      [...memo.childNodes].forEach((n) => { if (n.nodeName !== "I") n.remove(); });
      s.hero_memo.split("\n").forEach((line, i) => { if (i) memo.append(document.createElement("br")); memo.append(line); });
    }
  }

  function hero(s) {
    heroText(s);
    [["p1", "hero1"], ["p2", "hero2"]].forEach(([cls, k]) => {
      const fig = $(".polaroid." + cls);
      if (!fig) return;
      if (s[k + "_image"]) fig.querySelector("img").src = abs(s[k + "_image"]);
      if (s[k + "_caption"]) fig.querySelector("figcaption").textContent = s[k + "_caption"];
    });
  }

  // the four numbers under the hero. A number left unchanged in the admin page keeps following the price list.
  function stats(s) {
    document.querySelectorAll(".facts > div").forEach((box, i) => {
      const num = $("b", box), label = $("span", box);
      num.dataset.auto = num.textContent;
      if (s[`stat${i + 1}_num`]) num.textContent = s[`stat${i + 1}_num`];
      if (s[`stat${i + 1}_label`]) label.textContent = s[`stat${i + 1}_label`];
    });
  }

  // "What clients said": heading text and the review cards
  function reviews(s) {
    const box = $(".notes");
    if (!box) return;
    const sec = box.closest("section");
    const tag = $(".sh .tag", sec);
    if (tag && s.reviews_label) tag.lastChild.textContent = s.reviews_label;
    const put = (sel, v) => { const n = $(sel, sec); if (n && v) n.textContent = v; };
    put(".sh small", s.reviews_note);
    put(".sh h2", s.reviews_title);
    put(".sh h2 + p", s.reviews_intro);
    const cards = [...box.querySelectorAll("blockquote")];
    // the admin page copies this card when a review is added
    const blank = cards[0].cloneNode(true);
    blank.classList.remove("wait"); blank.style.transitionDelay = "";
    window.__reviewCard = blank;
    let list;
    try { list = JSON.parse(s.reviews); } catch { return; }
    if (!Array.isArray(list)) return;
    list.forEach((r, i) => {
      const card = cards[i] || box.appendChild(blank.cloneNode(true));
      $("p", card).textContent = r.text;
      $("footer", card).textContent = r.by;
    });
    cards.slice(list.length).forEach((c) => c.remove());
    sec.hidden = !list.length;
  }

  // "What we can fix for you": heading text and the problem cards
  function fixes(s) {
    const box = $(".fix");
    if (!box) return;
    const sec = box.closest("section");
    const tag = $(".sh .tag", sec);
    if (tag && s.fix_label) tag.lastChild.textContent = s.fix_label;
    const put = (sel, v) => { const n = $(sel, sec); if (n && v) n.textContent = v; };
    put(".sh h2", s.fix_title);
    put(".sh h2 + p", s.fix_intro);
    const cards = [...box.querySelectorAll(":scope > a")];
    // the admin page copies this card when a problem is added
    const blank = cards[0].cloneNode(true);
    blank.classList.remove("wait"); blank.style.transitionDelay = "";
    window.__fixCard = blank;
    let list;
    try { list = JSON.parse(s.fixes); } catch {}
    if (Array.isArray(list)) {
      list.forEach((r, i) => {
        const card = cards[i] || box.appendChild(blank.cloneNode(true));
        card.setAttribute("href", r.link);
        $("em", card).textContent = String(i + 1).padStart(2, "0");
        $("span", card).replaceChildren(el("b", { text: r.title }), r.text);
      });
      cards.slice(list.length).forEach((c) => c.remove());
      sec.hidden = !list.length;
    }
    // the small count follows the number of cards unless other words were saved
    const n = box.querySelectorAll(":scope > a").length;
    put(".sh small", s.fix_note || n + (n === 1 ? " common case" : " common cases"));
  }

  // the "Ready when your deadline is" section and its "What we design" collage
  function closing(s) {
    const sec = $('[data-sec="Start"]');
    if (!sec) return;
    const put = (sel, v) => { const n = $(sel, sec); if (n && v) n.textContent = v; };
    put("h2", s.closing_title);
    put("h2 + p", s.closing_intro);
    put(".nook h4", s.nook_title);
    const memo = $(".nook .memo", sec);
    if (memo && s.nook_memo) {
      [...memo.childNodes].forEach((n) => { if (n.nodeName !== "I") n.remove(); });
      s.nook_memo.split("\n").forEach((line, i) => { if (i) memo.append(document.createElement("br")); memo.append(line); });
    }
    let list;
    try { list = JSON.parse(s.nook_items); } catch {}
    const ul = $(".nook .card ul", sec);
    if (ul && Array.isArray(list)) ul.replaceChildren(...list.map((t) => el("li", { text: t })));
  }

  // the About page: photo card, info table, story and the toolkit heading
  function about(s) {
    const sec = $('[data-sec="About"]');
    if (!sec) return;
    const put = (scope, sel, v) => { const n = $(sel, scope); if (n && v) n.textContent = v; };
    const label = (scope, v) => { const n = $(".tag", scope); if (n && v) n.lastChild.textContent = v; };
    const read = (v) => { try { const l = JSON.parse(v); return Array.isArray(l) ? l : null; } catch { return null; } };

    label(sec, s.about_label);
    put(sec, "h1", s.about_title);
    put(sec, ".lead", s.about_lead);
    put(sec, "figcaption span:nth-child(1)", s.about_cap1);
    put(sec, "figcaption span:nth-child(2)", s.about_cap2);
    if (s.about_image) $("figure img", sec).src = abs(s.about_image);
    const specs = read(s.about_specs), dl = $(".spec", sec);
    if (specs && dl) {
      // the "local time" row is a live clock, so it stays
      const clock = $("[data-clock]", dl).closest("dd"), clockName = clock.previousElementSibling;
      [...dl.children].forEach((n) => { if (n !== clock && n !== clockName) n.remove(); });
      specs.forEach((r) => clockName.before(el("dt", { text: r.k }), el("dd", { text: r.v })));
    }

    const story = $('[data-sec="Story"]');
    label(story, s.story_label);
    put(story, ".sh small", s.story_note);
    put(story, ".sh h2", s.story_title);
    put(story, ".sh h2 + p", s.story_intro);
    const line = $(".timeline", story), cards = [...line.querySelectorAll("li")];
    // the admin page copies this one when a step is added
    const blank = cards[0].cloneNode(true);
    blank.classList.remove("wait"); blank.style.transitionDelay = "";
    window.__stepCard = blank;
    const steps = read(s.story_steps);
    if (steps) {
      steps.forEach((r, i) => {
        const li = cards[i] || line.appendChild(blank.cloneNode(true));
        $("small", li).textContent = r.when;
        $("h3", li).textContent = r.title;
        $("p", li).textContent = r.text;
      });
      cards.slice(steps.length).forEach((c) => c.remove());
    }

    const kit = $('[data-sec="Toolkit"]');
    label(kit, s.kit_label);
    put(kit, ".sh h2", s.kit_title);
  }

  function featured(works, s) {
    const sec = $('[data-sec="Work"]');
    const list = $(".index");
    if (!sec || !list) return;
    const tag = $(".sh .tag", sec);
    if (tag && s.featured_label) tag.lastChild.textContent = s.featured_label;
    setText('[data-sec="Work"] .sh h2', s.featured_title);
    setText('[data-sec="Work"] .sh h2 + p', s.featured_intro);
    setText('[data-sec="Work"] .btn.alt', s.featured_btn);
    featuredList(works);
    // the small count follows the pieces unless other words were saved
    const n = works.filter((w) => w.featured).length;
    setText('[data-sec="Work"] .sh small', s.featured_note || (n ? n + " featured" : ""));
  }

  // also used by the admin page to redraw just the pieces after a change
  window.sieDrawFeatured = featuredList;
  function featuredList(works) {
    const sec = $('[data-sec="Work"]');
    const list = $(".index");
    if (!sec || !list) return;
    const f = works.filter((w) => w.featured);
    sec.hidden = !f.length;
    list.textContent = "";
    f.forEach((w, n) =>
      list.append(el("li", {}, el("button", {
        type: "button", "data-id": String(w.id), "data-img": abs(w.image), "data-title": w.title, "data-text": w.text, "data-kind": w.category,
        ...(n === 0 ? { class: "on" } : {}),
      }, el("em", { text: String(n + 1).padStart(2, "0") }),
        el("span", {}, el("b", { text: w.title }), el("small", { text: w.category })),
        el("i", { text: "↗" })))));
    const first = f[0];
    if (!first) return;
    $("#fimg").src = abs(first.image); $("#fimg").alt = first.title;
    $("#ftitle").textContent = first.title; $("#ftext").textContent = first.text; $("#fkind").textContent = first.category;
  }

  function portfolio(works, s) {
    const gal = $(".gallery");
    if (!gal) return;
    setText(".phead h1", s.portfolio_title);
    setText(".phead h1 + p", s.portfolio_intro);
    setText(".phead small", works.length + (works.length === 1 ? " piece" : " pieces"));
    const cats = [...new Map(works.map((w) => [slug(w.category), w.category])).entries()];
    const chips = $('.chips[data-group="work"]');
    if (chips) {
      chips.textContent = "";
      chips.append(el("button", { type: "button", "data-filter": "all", class: "on" }, "All ", el("sup", { text: String(works.length) })));
      cats.forEach(([k, name]) =>
        chips.append(el("button", { type: "button", "data-filter": k }, name + " ",
          el("sup", { text: String(works.filter((w) => slug(w.category) === k).length) }))));
    }
    gal.textContent = "";
    if (!works.length) { gal.append(el("p", { text: "New work is on its way." })); return; }
    works.forEach((w) =>
      gal.append(el("button", { type: "button", class: "tile", "data-id": String(w.id), "data-cat": slug(w.category), "data-full": abs(w.image), "data-cap": w.title },
        el("span", { class: "ph" }, el("img", { src: abs(w.image), alt: w.title, loading: "lazy" })),
        el("small", { text: w.category }), el("b", { text: w.title }), el("span", { text: "View ↗" }))));
  }

  fetch("/api/work", { cache: "no-store" })
    .then((r) => (r.ok ? r.json() : Promise.reject(new Error("no data"))))
    .then((d) => {
      if (!d || !Array.isArray(d.works)) throw new Error("bad data");
      const s = d.settings || {};
      hero(s); fixes(s); reviews(s); closing(s); about(s); featured(d.works, s); portfolio(d.works, s);
      // wait for the price list first, so its counts don't overwrite the numbers set in the admin page
      return Promise.resolve(window.sieReady).then(() => {
        stats(s);
        // the toolkit count follows the price list
        const count = $('[data-sec="Toolkit"] .sh small'), n = document.querySelectorAll("[data-kit] span").length;
        if (count) count.textContent = n + (n === 1 ? " service" : " services");
        // tells the admin page (which shows this site in a frame) that everything is drawn
        window.__work = d; window.__workReady = true; window.dispatchEvent(new Event("sie-work-ready"));
      });
    })
    .catch(() => {});
})();
