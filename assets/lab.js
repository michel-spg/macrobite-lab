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
    // data-task: where this chapter is needed in the worksheet
    secs.filter((s) => s.dataset.task).forEach((s) => {
      const n = document.createElement("p"); n.className = "task";
      n.innerHTML = `<b>In the task</b> ${esc(s.dataset.task)}`;
      $("h2", s).after(n);
    });
    const saved = loadAll()[unitId];
    if (saved) saved.done.forEach((d) => done.add(d));
    const rail = $("#rail");
    let part = ""; // data-part: starts a group of chapters
    rail.innerHTML = secs.map((s, k) => {
      part = s.dataset.part ?? part;
      const eb = $(".eyebrow", s); if (eb) eb.textContent = `${part ? part + " · " : ""}Chapter ${String(k + 1).padStart(2, "0")}`;
      return `${s.dataset.part ? `<span class="railpart">${esc(part)}</span>` : ""}<a href="#${s.id}" data-sec="${s.id}"><b>${String(k + 1).padStart(2, "0")}</b>${esc(s.dataset.nav)}</a>`;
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
          const ex = $(".explain", el); ex.hidden = false; ex.textContent = (ok ? "Right. " : "Not quite. ") + why;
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

  // copy text and report it next to the button; if the clipboard is blocked, select the source instead
  function copyButton(btn, tip, getText, source) {
    let timer;
    btn.addEventListener("click", async () => {
      try { await navigator.clipboard.writeText(getText()); tip.textContent = "✓ Copied"; }
      catch { getSelection().selectAllChildren(source); tip.textContent = "Selected. Now copy with Ctrl+C or ⌘C."; }
      clearTimeout(timer); timer = setTimeout(() => { tip.textContent = ""; }, 4000);
    });
  }

  // code builder: put lines of code into the sections of a test.
  // p = { name, async, slots: [[id, label]], blocks: [{ id, code, slot?, after?, before?, gap?, why?, wrong }] }
  // A block without a slot is a distractor. Works with drag (mouse, touch), and with buttons for the keyboard.
  function builder(box, p, onDone) {
    const byId = Object.fromEntries(p.blocks.map((b) => [b.id, b]));
    const labels = Object.fromEntries(p.slots);
    box.classList.add("builder");
    box.innerHTML = `
      <div class="b-col"><h3>Blocks</h3><div class="b-list b-pool" data-zone="pool"></div></div>
      <div class="b-col b-test"><pre class="b-line"></pre>
        ${p.slots.map(([id, l]) => `<div class="b-slot" role="group" aria-label="${esc(l)}"><div class="b-label">// ${esc(l)}</div><div class="b-list" data-zone="${id}"></div></div>`).join("")}
        <pre class="b-line">});</pre></div>
      <div class="row b-actions"><button class="btn primary b-check" type="button">Check</button><button class="btn b-reset" type="button">Start over</button></div>
      <p class="b-msg" role="status"></p>
      <div class="b-result" hidden><pre tabindex="0" aria-label="Finished test"></pre>
        <div class="row"><button class="btn primary b-copy" type="button">Copy test</button><span class="b-tip" role="status"></span></div></div>`;
    $(".b-line", box).textContent = `test("${p.name}", ${p.async}`;
    const zones = $$(".b-list", box), pool = zones[0], msg = $(".b-msg", box), result = $(".b-result", box);
    const zoneOf = (el) => el.parentElement.dataset.zone;
    const codeOf = (el) => { const b = byId[el.dataset.id], s = $("select", el); return s ? b.code.replace("___", s.value) : b.code; };

    function refresh() {
      $$(".b-block", box).forEach((el) => {
        const z = zoneOf(el), inPool = z === "pool";
        $(".b-send", el).hidden = !inPool; $(".b-move", el).hidden = inPool;
        $("[data-do=up]", el).disabled = !el.previousElementSibling;
        $("[data-do=down]", el).disabled = !el.nextElementSibling;
      });
      zones.forEach((z) => z.classList.toggle("empty", !z.children.length));
    }
    function clearMarks() {
      result.hidden = true; msg.textContent = "";
      $$(".b-block", box).forEach((el) => { el.classList.remove("right", "wrong"); const n = $(".b-why", el); n.hidden = true; n.textContent = ""; });
    }
    function place(el, zone, ref = null) {
      if (ref === el || (ref === el.nextElementSibling && el.parentElement === zone)) return;
      clearMarks();
      zone.insertBefore(el, ref);
      refresh();
      msg.textContent = zone === pool ? "Back to the blocks." : `Placed in ${labels[zone.dataset.zone]}, line ${[...zone.children].indexOf(el) + 1}.`;
    }

    function make(b) {
      const el = document.createElement("div"); el.className = "b-block"; el.dataset.id = b.id;
      const code = esc(b.code).replace("___", `<select aria-label="Status"><option value="?">?</option>${(b.gap?.options ?? []).map((o) => `<option>${esc(o)}</option>`).join("")}</select>`);
      el.innerHTML = `<span class="b-grip" aria-hidden="true">⠿</span><code>${code}</code>
        <div class="b-send">${p.slots.map(([id, l]) => `<button type="button" data-to="${id}" aria-label="Put into ${esc(l)}">${esc(l)}</button>`).join("")}</div>
        <div class="b-move"><button type="button" data-do="up" aria-label="Move up">↑</button><button type="button" data-do="down" aria-label="Move down">↓</button><button type="button" data-do="out" aria-label="Remove">✕</button></div>
        <div class="b-why" hidden></div>`;
      $$(".b-send button, .b-move button", el).forEach((x) => x.setAttribute("aria-description", b.code.split("\n")[0]));
      $("select", el)?.addEventListener("change", clearMarks);
      return el;
    }

    box.addEventListener("click", (e) => {
      const btn = e.target.closest(".b-block button"); if (!btn) return;
      const el = btn.closest(".b-block"), z = el.parentElement;
      if (btn.dataset.to) { place(el, zones.find((x) => x.dataset.zone === btn.dataset.to)); $("[data-do=out]", el).focus(); return; }
      if (btn.dataset.do === "out") { place(el, pool); $(".b-send button", el).focus(); return; }
      if (btn.dataset.do === "up") place(el, z, el.previousElementSibling);
      else place(el, z, el.nextElementSibling.nextElementSibling);
      // a disabled button loses the focus, so move on to the opposite one
      (btn.disabled ? $(`[data-do=${btn.dataset.do === "up" ? "down" : "up"}]:enabled, [data-do=out]`, el) : btn).focus();
    });

    /* drag: mouse anywhere on the block, touch and pen only on the grip, so the page still scrolls */
    let drag = null;
    const hit = (x, y) => {
      const zone = zones.find((z) => { const r = (z.closest(".b-slot") ?? z).getBoundingClientRect(); return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom; });
      if (!zone) return null;
      const ref = [...zone.children].find((c) => { if (c === drag.el) return false; const r = c.getBoundingClientRect(); return y < r.top + r.height / 2; }) ?? null;
      return { zone, ref };
    };
    const unmark = () => { zones.forEach((z) => z.classList.remove("over")); $$(".b-before", box).forEach((x) => x.classList.remove("b-before")); };
    function end(commit) {
      if (!drag) return;
      const { el, target, moved } = drag; drag = null;
      el.classList.remove("dragging"); el.style.translate = ""; document.documentElement.classList.remove("b-grabbing"); unmark();
      if (commit && moved && target) place(el, target.zone, target.ref);
    }
    box.addEventListener("pointerdown", (e) => {
      const el = e.target.closest(".b-block");
      if (drag || !el || e.button !== 0 || e.target.closest("button, select")) return;
      if (e.pointerType !== "mouse" && !e.target.closest(".b-grip")) return;
      e.preventDefault();
      drag = { el, id: e.pointerId, x: e.pageX, y: e.pageY, moved: false, target: null };
      el.setPointerCapture(e.pointerId);
    });
    box.addEventListener("pointermove", (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      const dx = e.pageX - drag.x, dy = e.pageY - drag.y;
      if (!drag.moved && Math.hypot(dx, dy) < 5) return;
      if (!drag.moved) { drag.moved = true; drag.el.classList.add("dragging"); document.documentElement.classList.add("b-grabbing"); }
      drag.el.style.translate = `${dx}px ${dy}px`;
      if (e.clientY < 90) scrollBy({ top: -14, behavior: "instant" }); else if (e.clientY > innerHeight - 50) scrollBy({ top: 14, behavior: "instant" });
      unmark(); drag.target = hit(e.clientX, e.clientY);
      if (drag.target) { drag.target.zone.classList.add("over"); drag.target.ref?.classList.add("b-before"); }
    });
    box.addEventListener("pointerup", (e) => { if (drag && e.pointerId === drag.id) end(true); });
    box.addEventListener("pointercancel", (e) => { if (drag && e.pointerId === drag.id) end(false); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") end(false); });

    function check() {
      clearMarks();
      const placed = zones.slice(1).flatMap((z) => [...z.children]);
      if (!placed.length) { msg.textContent = "Put some blocks in first."; return; }
      const pos = Object.fromEntries(placed.map((el, i) => [el.dataset.id, i]));
      let bad = 0;
      placed.forEach((el, i) => {
        const b = byId[el.dataset.id], sel = $("select", el);
        const order = (b.after ?? []).every((a) => !(a in pos) || pos[a] < i) && (b.before ?? []).every((a) => !(a in pos) || pos[a] > i);
        const gapOk = !sel || sel.value === b.gap.correct;
        const ok = b.slot === zoneOf(el) && order && gapOk;
        if (!ok) bad++;
        el.classList.add(ok ? "right" : "wrong");
        const why = $(".b-why", el); why.hidden = false;
        why.textContent = ok ? `✓ ${b.why}` : `✗ ${b.slot === zoneOf(el) && order ? b.gap.wrong : b.wrong}`;
      });
      const missing = p.blocks.filter((b) => b.slot && !(b.id in pos)).length;
      if (bad || missing) {
        msg.textContent = [bad && (bad === 1 ? "One block does not fit yet." : `${bad} blocks do not fit yet.`), missing && (missing === 1 ? "One block is still missing." : `${missing} blocks are still missing.`)].filter(Boolean).join(" ");
        return;
      }
      msg.textContent = "All correct!";
      const body = zones.slice(1).map((z) => `  // ${labels[z.dataset.zone]}\n` + [...z.children].map((el) => codeOf(el).replace(/^/gm, "  ")).join("\n")).join("\n\n");
      $("pre", result).textContent = `test("${p.name}", ${p.async}\n${body}\n});`;
      result.hidden = false;
      onDone?.(placed.map((el) => ({ id: el.dataset.id, code: codeOf(el), phase: labels[zoneOf(el)], text: byId[el.dataset.id].why })));
    }
    $(".b-check", box).addEventListener("click", check);
    const ready = $("pre", result);
    copyButton($(".b-copy", box), $(".b-tip", box), () => ready.textContent, ready);
    function build() { zones.forEach((z) => z.replaceChildren()); pool.append(...p.blocks.map(make)); clearMarks(); refresh(); }
    $(".b-reset", box).addEventListener("click", build);
    build();
  }

  // walk through a test line by line and show which part of the app is busy.
  // p = { head, steps: [{ phase, code, text, on }], chain: [[name, detail, "real" | "fake" | "unused"]], fail?: { at, text }, term: [[class, text]], after }
  // on = index in chain. With fail, the run stops at step fail.at.
  function walk(box, p, onDone) {
    const last = p.fail ? p.fail.at : p.steps.length - 1;
    box.classList.add("walk");
    box.innerHTML = `
      <div class="w-chain">${p.chain.map(([n, d, s]) => `<div class="${s}"><b>${esc(n)}</b><small>${esc(d)}</small></div>`).join("")}</div>
      <div class="w-main">
        <div class="w-code" tabindex="0" role="group" aria-label="Code of the test"><pre>${esc(p.head)}</pre>
          ${p.steps.map((s, i) => `${s.phase !== p.steps[i - 1]?.phase ? `<pre class="w-phase">  // ${esc(s.phase)}</pre>` : ""}<pre class="w-line">${esc(s.code.replace(/^/gm, "  "))}</pre>`).join("")}
          <pre>});</pre></div>
        <div class="w-side"><p class="w-text" role="status"></p>
          <div class="row"><button class="btn primary w-next" type="button">Next line</button><button class="btn w-again" type="button">From the start</button></div></div>
      </div>
      <div class="terminal w-term" hidden></div>`;
    const lines = $$(".w-line", box), nodes = $$(".w-chain > div", box), text = $(".w-text", box), next = $(".w-next", box), again = $(".w-again", box), term = $(".w-term", box);
    let at = -1;
    function show() {
      const ended = at > last, failed = p.fail && at >= last;
      lines.forEach((l, i) => {
        l.classList.toggle("now", i === at); l.classList.toggle("past", i < at);
        l.classList.toggle("broken", Boolean(failed && i === last)); l.classList.toggle("never", Boolean(failed && i > last));
      });
      nodes.forEach((n, i) => n.classList.toggle("busy", i === p.steps[at]?.on));
      const s = p.steps[at];
      text.innerHTML = at < 0 ? "Step through the test line by line. At the top you see which part is busy."
        : ended ? esc(p.after) : `<b>${esc(s.phase)}</b> ${esc(p.fail && at === last ? p.fail.text : s.text)}`;
      next.textContent = at < 0 ? "First line" : at === last ? "Show result" : "Next line";
      next.disabled = ended; again.disabled = at < 0; term.hidden = !ended;
      if (ended) term.innerHTML = p.term.map(([c, t]) => `<div class="${c}">${esc(t)}</div>`).join("");
    }
    next.addEventListener("click", () => { at++; show(); if (at > last) { again.focus({ preventScroll: true }); onDone?.(); } });
    again.addEventListener("click", () => { at = -1; show(); next.focus({ preventScroll: true }); });
    show();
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

  window.Lab = { UNITS, reduce, $, $$, wait, esc, page, mark, seg, travel, travelY, sorter, quiz, orderGame, builder, walk, copyButton, typeLines, loadAll };
})();
