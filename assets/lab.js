/* MacroBite Lab: shared page shell and helpers for all units. */
(() => {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const wait = (ms) => new Promise((r) => setTimeout(r, reduce ? Math.min(ms, 60) : ms));
  const esc = (t) => { const d = document.createElement("div"); d.textContent = String(t); return d.innerHTML; };

  const UNITS = [
    { id: "01", file: "01-spa.html", title: "SPA: Angular vs React", short: "Angular vs React", parts: ["browser", "web"], text: "Components, props, lists, events, state and routing: the same ideas in two frameworks." },
    { id: "02", file: "02-api.html", title: "Recipe API set-up", short: "Recipe API", parts: ["api"], text: "An Express API in three layers: route, controller, service. ESM imports and watch mode." },
    { id: "03", file: "03-webapp.html", title: "Recipe web app", short: "Recipe web app", parts: ["web", "api"], text: "Next.js App Router: folders are URLs, pages load data on the server, then fetch from the API." },
    { id: "04", file: "04-prisma.html", title: "SQLite and Prisma", short: "SQLite + Prisma", parts: ["api", "db"], text: "From a JSON file to two tables. Schema, migrations, Prisma Client and cascading deletes." },
    { id: "05", file: "05-post-delete.html", title: "POST and DELETE in the API", short: "POST + DELETE", parts: ["api", "db"], text: "Middleware chain, JSON vs multipart, validation, status codes and tests with Postman." },
    { id: "06", file: "06-server-actions.html", title: "Creating recipes with Server Actions", short: "Server Actions", parts: ["browser", "web", "api"], text: "Why the browser never talks to the API: CORS, Server Actions, useActionState." },
    { id: "07", file: "07-testing.html", title: "Testing the web app", short: "Testing", parts: ["web"], text: "Unit, component, integration and E2E tests with Vitest, MSW and Playwright." },
  ];

  /* ---------- progress, stored per unit ---------- */
  const KEY = "macrobite-lab:progress";
  function loadAll() { try { return JSON.parse(localStorage.getItem(KEY) || "{}"); } catch { return {}; } }
  function saveAll(p) { try { localStorage.setItem(KEY, JSON.stringify(p)); } catch {} }
  let unitId = null, total = 0;
  const done = new Set();
  function renderProgress() {
    const c = $("#doneCount"), bar = $("#doneBar");
    if (c) c.textContent = done.size;
    if (bar) bar.style.width = (total ? (done.size / total) * 100 : 0) + "%";
    $$(".rail a[data-sec]").forEach((a) => a.classList.toggle("done", done.has(a.dataset.sec)));
  }
  function mark(id) {
    if (!unitId || done.has(id)) return;
    done.add(id);
    const all = loadAll(); all[unitId] = { done: [...done], total }; saveAll(all);
    renderProgress();
  }

  /* ---------- page shell: topbar, rail, sidebar toggle ---------- */
  const ICON = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.2" aria-hidden="true"><rect x="1.5" y="2.5" width="13" height="11" rx="1.5"/><line x1="6" y1="2.5" x2="6" y2="13.5"/><rect class="pane" x="2.2" y="3.2" width="3.2" height="9.6" fill="currentColor" stroke="none"/></svg>';

  /* ---------- theme: system -> light -> dark, saved in localStorage ---------- */
  const THEME_KEY = "macrobite-lab:theme";
  const THEMES = {
    system: { label: "System", icon: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.2" aria-hidden="true"><rect x="1.5" y="2.5" width="13" height="8.5" rx="1"/><path d="M5.5 13.5h5M8 11v2.5"/></svg>' },
    light: { label: "Light", icon: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" aria-hidden="true"><circle cx="8" cy="8" r="3"/><path d="M8 1.5v1.6M8 12.9v1.6M1.5 8h1.6M12.9 8h1.6M3.4 3.4l1.1 1.1M11.5 11.5l1.1 1.1M3.4 12.6l1.1-1.1M11.5 4.5l1.1-1.1"/></svg>' },
    dark: { label: "Dark", icon: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round" aria-hidden="true"><path d="M13.5 9.6A5.8 5.8 0 0 1 6.4 2.5a5.8 5.8 0 1 0 7.1 7.1z"/></svg>' },
  };
  const ORDER = ["system", "light", "dark"];
  function getTheme() { try { const t = localStorage.getItem(THEME_KEY); return t === "light" || t === "dark" ? t : "system"; } catch { return "system"; } }
  function setTheme(t) {
    const root = document.documentElement;
    if (t === "system") root.removeAttribute("data-theme"); else root.setAttribute("data-theme", t);
    try { if (t === "system") localStorage.removeItem(THEME_KEY); else localStorage.setItem(THEME_KEY, t); } catch {}
  }
  function themeButton() {
    const b = document.createElement("button");
    b.type = "button"; b.className = "icon-btn theme-btn";
    const show = () => {
      const t = getTheme(), next = ORDER[(ORDER.indexOf(t) + 1) % ORDER.length];
      b.innerHTML = THEMES[t].icon;
      const l = `Theme: ${THEMES[t].label}. Switch to ${THEMES[next].label}`;
      b.setAttribute("aria-label", l); b.title = l;
    };
    b.addEventListener("click", () => { const t = getTheme(); setTheme(ORDER[(ORDER.indexOf(t) + 1) % ORDER.length]); show(); });
    show();
    return b;
  }

  function topbar(unit) {
    const i = unit ? UNITS.findIndex((u) => u.id === unit.id) : -1;
    const prev = i > 0 ? UNITS[i - 1] : null, next = i >= 0 && i < UNITS.length - 1 ? UNITS[i + 1] : null;
    const h = document.createElement("header");
    h.className = "topbar";
    h.innerHTML = `<div>
      ${unit ? `<button class="icon-btn" id="railToggle" type="button" aria-controls="rail" aria-expanded="true" aria-label="Hide chapters" title="Hide chapters">${ICON}</button>` : ""}
      <a class="home" href="index.html"><i aria-hidden="true"></i><b>MacroBite Lab</b></a>
      ${unit ? `<span>${unit.id} · ${esc(unit.short)}</span>` : `<span>WMC · 4EHIF</span>`}
      ${unit ? `<nav class="unitnav" aria-label="Units">
        ${prev ? `<a href="${prev.file}" title="${esc(prev.title)}">‹ ${prev.id}</a>` : ""}
        ${next ? `<a href="${next.file}" title="${esc(next.title)}">${next.id} ›</a>` : ""}
      </nav>` : ""}
    </div>`;
    h.firstElementChild.appendChild(themeButton());
    return h;
  }

  function page(opts = {}) {
    const unit = opts.unit ? UNITS.find((u) => u.id === opts.unit) : null;
    document.body.prepend(topbar(unit));
    const legal = () => {
      const f = document.createElement("footer"); f.className = "sitefoot";
      f.innerHTML = '<a href="legal.html" lang="de">Impressum &amp; Datenschutz</a>';
      ($("main") || $(".hub") || document.body).appendChild(f);
    };
    if (!unit) { legal(); return; }
    unitId = unit.id;
    const scrim = document.createElement("div"); scrim.className = "scrim"; scrim.id = "scrim";
    document.body.insertBefore(scrim, $(".shell"));

    const secs = $$("main section[data-nav]");
    total = secs.length;
    const saved = loadAll()[unitId];
    if (saved) saved.done.forEach((d) => done.add(d));
    const rail = $("#rail");
    rail.innerHTML = secs.map((s, k) => {
      const eb = $(".eyebrow", s); if (eb) eb.textContent = `Chapter ${String(k + 1).padStart(2, "0")}`;
      return `<a href="#${s.id}" data-sec="${s.id}"><b>${String(k + 1).padStart(2, "0")}</b>${esc(s.dataset.nav)}</a>`;
    }).join("") + `<div class="progress">Experiments done: <span id="doneCount">0</span> / ${total}<div class="bar"><i id="doneBar"></i></div></div>
      <a class="all" href="index.html">← All units</a>`;
    renderProgress();

    // highlight current chapter
    const links = $$(".rail a[data-sec]");
    const obs = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) links.forEach((a) => a.classList.toggle("active", a.dataset.sec === e.target.id)); });
    }, { rootMargin: "-40% 0px -55% 0px" });
    secs.forEach((s) => obs.observe(s));

    // sidebar: collapse on desktop, drawer on mobile
    const btn = $("#railToggle");
    const mobile = matchMedia("(max-width: 860px)");
    const visible = () => mobile.matches ? document.body.classList.contains("rail-open") : !document.body.classList.contains("rail-hidden");
    const sync = () => { const v = visible(), l = v ? "Hide chapters" : "Show chapters"; btn.setAttribute("aria-expanded", String(v)); btn.setAttribute("aria-label", l); btn.title = l; };
    const set = (show) => {
      if (mobile.matches) document.body.classList.toggle("rail-open", show);
      else { document.body.classList.toggle("rail-hidden", !show); try { localStorage.setItem("lab-rail-hidden", show ? "0" : "1"); } catch {} }
      sync();
    };
    btn.addEventListener("click", () => set(!visible()));
    scrim.addEventListener("click", () => set(false));
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && mobile.matches && visible()) { set(false); btn.focus(); } });
    $$(".rail a").forEach((a) => a.addEventListener("click", () => { if (mobile.matches) set(false); }));
    mobile.addEventListener("change", () => { document.body.classList.remove("rail-open"); sync(); });
    try { if (localStorage.getItem("lab-rail-hidden") === "1") document.body.classList.add("rail-hidden"); } catch {}
    sync();

    // end-of-page link to the next unit
    const i = UNITS.indexOf(unit), next = UNITS[i + 1];
    const foot = document.createElement("div");
    foot.className = "nextunit";
    foot.innerHTML = next
      ? `<a href="${next.file}"><small>Next unit</small><b>${next.id} · ${esc(next.title)}</b></a>`
      : `<a href="index.html"><small>Done</small><b>Back to all units</b></a>`;
    $("main").appendChild(foot);
    legal();
  }

  /* ---------- widgets ---------- */
  function seg(el, onChange) {
    el.addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (!b || !el.contains(b)) return;
      $$("button", el).forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      onChange(b.dataset.v);
    });
  }

  async function travel(packet, container, fromEl, toEl, ms = 700, opts = {}) {
    const c = container.getBoundingClientRect();
    const x = (el) => { const r = el.getBoundingClientRect(); return r.left - c.left + r.width / 2 - 8; };
    const x1 = x(fromEl), x2 = opts.stopAt != null ? opts.stopAt : x(toEl);
    packet.classList.toggle("err", !!opts.err);
    packet.style.opacity = 1;
    const a = packet.animate([{ left: x1 + "px" }, { left: x2 + "px" }], { duration: reduce ? 1 : ms, easing: "cubic-bezier(.5,0,.3,1)", fill: "forwards" });
    await a.finished;
    packet.style.left = x2 + "px";
  }

  // vertical variant: packet moves between elements stacked top to bottom
  async function travelY(packet, container, fromEl, toEl, ms = 500, opts = {}) {
    const c = container.getBoundingClientRect();
    const y = (el) => { const r = el.getBoundingClientRect(); return r.top - c.top + r.height / 2 - 8; };
    packet.classList.toggle("err", !!opts.err);
    packet.style.opacity = 1;
    const a = packet.animate([{ top: y(fromEl) + "px" }, { top: y(toEl) + "px" }], { duration: reduce ? 1 : ms, easing: "cubic-bezier(.5,0,.3,1)", fill: "forwards" });
    await a.finished;
    packet.style.top = y(toEl) + "px";
  }

  // sorting game: items = [[code, answer, why]], buckets = [[value, label]]
  function sorter(box, scoreEl, resetBtn, items, buckets, onDone) {
    let right = 0;
    const update = () => { scoreEl.textContent = `${right} / ${items.length} sorted correctly`; if (right === items.length) onDone?.(); };
    function build() {
      box.innerHTML = ""; right = 0; update();
      items.forEach(([code, answer, why]) => {
        const c = document.createElement("div"); c.className = "chip";
        c.innerHTML = `<code>${esc(code)}</code><div class="row">${buckets.map(([v, l]) => `<button class="btn" type="button" data-a="${v}">${esc(l)}</button>`).join("")}</div><div class="why" hidden></div>`;
        c.addEventListener("click", (e) => {
          const b = e.target.closest("button[data-a]"); if (!b || c.dataset.done) return;
          const ok = b.dataset.a === answer;
          c.classList.remove("wrong"); void c.offsetWidth; c.classList.add(ok ? "right" : "wrong");
          const w = $(".why", c); w.hidden = false; w.textContent = (ok ? "Right. " : "Not quite. ") + why;
          if (ok) { c.dataset.done = "1"; $$("button", c).forEach((x) => (x.disabled = true)); b.classList.add("primary"); right++; update(); }
        });
        box.appendChild(c);
      });
    }
    resetBtn.addEventListener("click", build);
    build();
  }

  // quiz: questions = [[question, answers[], correctIndex, explanation]]
  function quiz(box, scoreEl, resetBtn, questions, onDone) {
    let right = 0, answered = 0;
    function build() {
      box.innerHTML = ""; right = 0; answered = 0; scoreEl.textContent = `0 / ${questions.length}`;
      questions.forEach(([q, answers, correct, why], qi) => {
        const el = document.createElement("div"); el.className = "q card";
        el.innerHTML = `<h3>${qi + 1}. ${esc(q)}</h3><div class="answers">${answers.map((a, ai) => `<button type="button" data-i="${ai}">${esc(a)}</button>`).join("")}</div><p class="explain" hidden></p>`;
        el.addEventListener("click", (e) => {
          const b = e.target.closest("button[data-i]"); if (!b || el.dataset.done) return;
          el.dataset.done = "1"; answered++;
          const ok = Number(b.dataset.i) === correct; if (ok) right++;
          $$("button", el).forEach((x) => { x.disabled = true; if (Number(x.dataset.i) === correct) x.classList.add("correct"); });
          if (!ok) b.classList.add("incorrect");
          const ex = $(".explain", el); ex.hidden = false; ex.textContent = (ok ? "Correct. " : "Not quite. ") + why;
          scoreEl.textContent = `${right} / ${questions.length}`;
          if (answered === questions.length) onDone?.();
        });
        box.appendChild(el);
      });
    }
    resetBtn.addEventListener("click", build);
    build();
  }

  // order game: click the steps in the right order
  function orderGame(box, msgEl, resetBtn, steps, onDone) {
    function build() {
      let next = 0;
      msgEl.textContent = `Click step 1 of ${steps.length}.`;
      const shuffled = steps.map((s, i) => [s, i]).sort(() => Math.random() - 0.5);
      if (shuffled.every(([, i], k) => i === k) && steps.length > 1) shuffled.reverse();
      box.innerHTML = "";
      const list = document.createElement("ol"); list.className = "ordered";
      const pool = document.createElement("div"); pool.className = "pool";
      shuffled.forEach(([s, i]) => {
        const b = document.createElement("button"); b.type = "button"; b.className = "btn"; b.innerHTML = s;
        b.addEventListener("click", () => {
          if (i === next) {
            const li = document.createElement("li"); li.innerHTML = s; list.appendChild(li); b.remove(); next++;
            msgEl.textContent = next === steps.length ? "All steps in the right order." : `Right. Now step ${next + 1}.`;
            if (next === steps.length) onDone?.();
          } else {
            b.classList.remove("shake"); void b.offsetWidth; b.classList.add("shake");
            msgEl.textContent = "Not yet. Which step has to come first?";
          }
        });
        pool.appendChild(b);
      });
      box.append(list, pool);
    }
    resetBtn.addEventListener("click", build);
    build();
  }

  // print lines into a terminal-like box one after another
  async function typeLines(el, lines, gap = 350) {
    el.innerHTML = "";
    for (const [cls, text] of lines) {
      const d = document.createElement("div"); if (cls) d.className = cls; d.textContent = text;
      el.appendChild(d); el.scrollTop = el.scrollHeight;
      await wait(gap);
    }
  }

  window.Lab = { UNITS, reduce, $, $$, wait, esc, page, mark, seg, travel, travelY, sorter, quiz, orderGame, typeLines, loadAll };
})();
