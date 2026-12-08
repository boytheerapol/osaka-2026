/* Osaka 2026 — static trip site. Two modes: overview (#/…) and travel (#/go/…). */
(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch { /* private mode */ } },
  };
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const safeUrl = (u) => (/^https:\/\/(www\.google\.com\/maps|maps\.app\.goo\.gl|commons\.wikimedia\.org|upload\.wikimedia\.org|thumb\.wikimedia\.org)/.test(u || "") ? u : "");
  const yen = (n) => (n ? `¥${Number(n).toLocaleString("en-US")}` : "");
  const ICON = { walk: "🚶", train: "🚆", bus: "🚌", other: "➡️" };
  const KIND = { walk: "เดิน", train: "รถไฟ/รถใต้ดิน", bus: "รถบัส", other: "เดินทาง" };

  let T = null; // trip data
  const params = new URLSearchParams(location.search);

  /* ---------- today (Japan time) ---------- */
  function nowJst() {
    const f = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Tokyo", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hour12: false }).formatToParts(new Date());
    const g = (t) => f.find((p) => p.type === t).value;
    return { iso: `${g("year")}-${g("month")}-${g("day")}`, min: (+g("hour") % 24) * 60 + +g("minute") };
  }
  function todayDay() {
    const iso = params.get("today") || nowJst().iso;
    return T.days.find((d) => d.iso === iso) || null;
  }
  const mins = (hm) => (hm ? +hm.slice(0, 2) * 60 + +hm.slice(3, 5) : null);

  /* ---------- theme & mode ---------- */
  function applyTheme(t) {
    document.documentElement.dataset.theme = t;
    store.set("osaka26-theme", t);
  }
  applyTheme(store.get("osaka26-theme") || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"));
  $("#themeToggle").addEventListener("click", () => applyTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark"));

  const route = () => {
    const p = (location.hash.replace(/^#\/?/, "") || "").split("/").filter(Boolean).map(decodeURIComponent);
    return { name: p[0] || "home", a: p[1], b: p[2] };
  };
  $("#modeToggle").addEventListener("click", () => {
    const r = route();
    if (r.name === "go") location.hash = r.a ? `#/day/${r.a}` : "#/";
    else location.hash = r.name === "day" && r.a ? `#/go/${r.a}` : "#/go";
  });

  /* ---------- shared pieces ---------- */
  const mapBtn = (url, label = "🗺 เปิด Google Maps", cls = "btn-map") =>
    safeUrl(url) ? `<a class="btn ${cls} btn-sm" href="${esc(url)}" target="_blank" rel="noopener">${label}</a>` : "";

  function carousel(photos) {
    if (!photos || !photos.length) return "";
    return `<div class="carousel" data-carousel>
      <div class="slides" tabindex="0" aria-label="รูปไฮไลท์ของวัน">
        ${photos.map((p, i) => `<figure class="slide"><img src="${esc(p.url)}" alt="${esc(p.caption)}" loading="${i ? "lazy" : "eager"}" decoding="async">
          <figcaption>${esc(p.caption)}<small>📷 ${esc(p.credit)} · <a href="${esc(safeUrl(p.page))}" target="_blank" rel="noopener">ที่มา</a></small></figcaption></figure>`).join("")}
      </div>
      ${photos.length > 1 ? `<button class="cbtn prev" type="button" aria-label="รูปก่อนหน้า">‹</button><button class="cbtn next" type="button" aria-label="รูปถัดไป">›</button>
      <div class="dots">${photos.map((_, i) => `<i class="${i ? "" : "on"}"></i>`).join("")}</div>` : ""}
    </div>`;
  }
  function initCarousels(root) {
    $$("[data-carousel]", root).forEach((c) => {
      const sl = $(".slides", c), dots = $$(".dots i", c);
      const go = (d) => { const w = sl.clientWidth; sl.scrollTo({ left: Math.round(sl.scrollLeft / w + d) * w, behavior: "smooth" }); };
      sl.addEventListener("scroll", () => { const i = Math.round(sl.scrollLeft / sl.clientWidth); dots.forEach((x, k) => x.classList.toggle("on", k === i)); }, { passive: true });
      $(".prev", c)?.addEventListener("click", () => go(-1));
      $(".next", c)?.addEventListener("click", () => go(1));
    });
  }
  const dayLabel = (d) => `D${d.n} · ${d.date.replace(" 2026", "")}`;

  /* ---------- OVERVIEW ---------- */
  function viewHome() {
    const first = T.days[0];
    return `
    <section class="hero">
      <p class="muted" style="color:#fff;opacity:.85">CHEER Holidays</p>
      <h1>${esc(T.title)}</h1>
      <p>${esc(T.subtitle)}</p>
      <div class="chips"><span class="chip">📅 ${esc(T.range)}</span><span class="chip">👥 ${T.travellers} ท่าน</span><span class="chip">🏨 Umeda → Namba</span><span class="chip">🚆 เดินทางด้วยรถไฟ/บัส ไม่ใช้แท็กซี่</span></div>
    </section>
    <a class="btn btn-primary btn-block" href="#/go">🚆 เปิดโหมดเดินทาง · ทีละ step พร้อมแผนที่</a>

    <h2>ภาพรวม 8 วัน</h2>
    <div class="grid">${T.days.map((d) => `
      <a class="daycard" href="#/day/${d.n}">
        <div class="cover" style="background-image:url('${esc(d.photos[0]?.url || "")}')" role="img" aria-label="${esc(d.photos[0]?.caption || "")}"></div>
        <div class="body"><div class="dn">${esc(dayLabel(d))}</div><strong>${esc(d.title)}</strong>
        <div class="hl">${esc(d.highlight)}</div>
        <div class="row" style="margin-top:8px"><span class="chip solid">⏱ ${esc(d.travel)}</span>${d.fare ? `<span class="chip solid">🎫 ${esc(d.fare)}</span>` : ""}</div></div>
      </a>`).join("")}</div>

    <h2>✈️ เที่ยวบิน</h2>
    ${T.flights.map((f) => `<div class="card"><strong>${esc(f.dir)} · ${esc(f.flight)}</strong><div class="muted">${esc(f.date)}</div><div>${esc(f.route)}</div><div class="muted">${esc(f.terminal)}</div></div>`).join("")}

    <h2>🏨 ที่พัก</h2>
    ${T.hotels.map((h) => `<div class="card"><strong>${esc(h.name)}</strong> <span class="chip">${esc(h.nights)}</span>
      <div class="muted">${esc(h.jp)}</div><p>${esc(h.address)}</p><p class="muted">${esc(h.access)}</p>
      <div class="row"><span class="muted">${esc(h.contact)}</span>${mapBtn(h.map, "📍 แผนที่")}</div></div>`).join("")}

    ${T.tips.map((s) => `<details class="acc"><summary>${esc(s.title)}</summary><ul>${s.items.map((i) => `<li>${esc(i)}</li>`).join("")}</ul></details>`).join("")}
    ${footer()}`;
  }

  function viewDay(n) {
    const d = T.days.find((x) => x.n === +n) || T.days[0];
    const prev = T.days.find((x) => x.n === d.n - 1), next = T.days.find((x) => x.n === d.n + 1);
    return `
    ${dayBar("day", d.n)}
    ${carousel(d.photos)}
    <h1>${esc(dayLabel(d))}</h1><h2 style="margin-top:0">${esc(d.title)}</h2>
    <p>${esc(d.intro)}</p>
    <div class="daysum"><span class="chip solid">🏨 ${esc(d.hotel || "—")}</span><span class="chip solid">⏱ ${esc(d.travel)}</span>${d.fare ? `<span class="chip solid">🎫 ${esc(d.fare)}</span>` : ""}</div>
    <div class="row" style="margin:12px 0"><a class="btn btn-primary" href="#/go/${d.n}">🚆 ดูการเดินทางวันนี้</a>${mapBtn(d.routeUrl, "🗺 เส้นทางทั้งวัน")}</div>
    <h2>โปรแกรมของวัน</h2>
    <ul class="tl">${d.timeline.map((t) => `<li>
      <div><span class="t">${esc(t.time)}</span> · <strong>${esc(t.title)}</strong></div>
      ${t.place ? `<div class="place">📍 ${esc(t.place)}</div>` : ""}
      ${t.detail ? `<div class="detail">${esc(t.detail)}</div>` : ""}
      ${t.fee ? `<div class="food">🎫 ${esc(t.fee)}</div>` : ""}
      ${t.food ? `<div class="food">${esc(t.food)}</div>` : ""}
      ${mapBtn(t.map, "📍 แผนที่")}
    </li>`).join("")}</ul>
    <div class="row" style="justify-content:space-between;margin-top:16px">
      ${prev ? `<a class="btn" href="#/day/${prev.n}">‹ D${prev.n}</a>` : "<span></span>"}${next ? `<a class="btn" href="#/day/${next.n}">D${next.n} ›</a>` : ""}
    </div>${footer()}`;
  }

  function dayBar(kind, cur) {
    const td = todayDay();
    return `<nav class="daybar" aria-label="เลือกวัน">${T.days.map((d) =>
      `<a href="#/${kind === "go" ? "go" : "day"}/${d.n}" class="${d.n === +cur ? "on" : ""} ${td && td.n === d.n ? "today" : ""}">D${d.n} · ${esc(d.date.split(" ")[0])}</a>`).join("")}</nav>`;
  }

  function listPage(kind) {
    return (sub) => {
      const sets = kind === "eat" ? { food: "🍜 ร้านอาหาร", cafe: "☕ คาเฟ่ & ขนม" } : { shop: "🛍 ช้อปปิ้ง", more: "🎡 ที่เที่ยวเพิ่มเติม" };
      const keys = Object.keys(sets);
      const key = keys.includes(sub) ? sub : keys[0];
      const items = T[key];
      const areas = [...new Set(items.map((i) => i.area))];
      const short = (a) => a.replace(/\s*\(.*$/, "").replace(/^A\d+\s*·\s*/, "");
      return `
      <h1>${kind === "eat" ? "กิน" : "ช้อป & ที่เที่ยวเพิ่ม"}</h1>
      <div class="tabs">${keys.map((k) => `<button class="${k === key ? "on" : ""}" data-key="${k}">${sets[k]}</button>`).join("")}</div>
      <div class="search"><input type="search" id="q" placeholder="ค้นหาชื่อ / เมนู / ย่าน" aria-label="ค้นหา"></div>
      <div class="filters" id="areas"><button class="on" data-area="">ทุกย่าน</button>${areas.map((a) => `<button data-area="${esc(a)}">${esc(short(a))}</button>`).join("")}</div>
      <div id="list">${listHtml(items, "", "")}</div>${footer()}`;
    };
  }
  function listHtml(items, area, q) {
    const ql = q.trim().toLowerCase();
    const rows = items.filter((i) => (!area || i.area === area) && (!ql || JSON.stringify(i).toLowerCase().includes(ql)));
    if (!rows.length) return `<p class="muted">ไม่พบรายการ</p>`;
    let last = "", out = "";
    for (const i of rows) {
      if (i.area !== last) { out += `<div class="area">${esc(i.area)}</div>`; last = i.area; }
      const extra = [i.type, i.menu, i.vibe, i.highlight, i.why].filter(Boolean).join(" · ");
      out += `<div class="card item"><h3>${esc(i.name)}</h3><div class="jp">${esc(i.jp)}</div>
        ${extra ? `<p>${esc(extra)}</p>` : ""}
        <p class="muted">${[i.price && "💴 " + i.price, i.fee && "🎫 " + i.fee, i.time && "⏱ " + i.time, i.fit && "👥 " + i.fit].filter(Boolean).map(esc).join(" · ")}</p>
        ${i.note ? `<p class="muted">${esc(i.note)}</p>` : ""}
        ${i.near ? `<p class="muted">📌 ${esc(i.near)}</p>` : ""}
        ${mapBtn(i.map, "📍 แผนที่")}</div>`;
    }
    return out;
  }
  function initList(sub, kind) {
    const sets = kind === "eat" ? ["food", "cafe"] : ["shop", "more"];
    const key = sets.includes(sub) ? sub : sets[0];
    let area = "", q = "";
    const redraw = () => { $("#list").innerHTML = listHtml(T[key], area, q); };
    $$(".tabs button").forEach((b) => b.addEventListener("click", () => { location.hash = `#/${kind}/${b.dataset.key}`; }));
    $$("#areas button").forEach((b) => b.addEventListener("click", () => {
      area = b.dataset.area; $$("#areas button").forEach((x) => x.classList.toggle("on", x === b)); redraw();
    }));
    $("#q").addEventListener("input", (e) => { q = e.target.value; redraw(); });
  }

  function viewGuide() {
    return `<h1>คู่มือ & ควรรู้</h1>
    ${T.guide.map((g) => `<details class="acc"><summary>${esc(g.title)}</summary><div class="kv">${g.rows.map((r) => `<b>${esc(r.k)}</b><div>${esc(r.v)}${r.when ? `<div class="muted">${esc(r.when)}</div>` : ""}</div>`).join("")}</div></details>`).join("")}
    <details class="acc"><summary>✅ สิ่งที่ต้องจอง/เตรียม</summary><ul>${T.checklist.map((c) => `<li><strong>${esc(c.item)}</strong>${c.due ? ` <span class="chip">${esc(c.due)}</span>` : ""}<div class="muted">${esc(c.note)}</div></li>`).join("")}</ul></details>
    <h2>📲 แชร์ให้ทุกคน</h2>
    <div class="card" style="text-align:center">
      <img class="qr" src="qr.svg" alt="QR code ลิงก์เว็บ" width="220" height="220">
      <p class="muted">สแกนเพื่อเปิดเว็บ หรือกดปุ่มด้านล่าง</p>
      <div class="row" style="justify-content:center"><button class="btn btn-primary" id="shareBtn" type="button">แชร์ลิงก์</button><button class="btn" id="installBtn" type="button" hidden>ติดตั้งลงหน้าจอ</button></div>
      <p class="muted" id="shareMsg"></p>
    </div>${footer()}`;
  }
  function initGuide() {
    $("#shareBtn")?.addEventListener("click", async () => {
      const url = location.origin + location.pathname;
      try { if (navigator.share) await navigator.share({ title: "Osaka 2026", url }); else { await navigator.clipboard.writeText(url); $("#shareMsg").textContent = "คัดลอกลิงก์แล้ว"; } } catch { /* cancelled */ }
    });
    if (deferredInstall) { const b = $("#installBtn"); b.hidden = false; b.addEventListener("click", () => deferredInstall.prompt()); }
  }
  let deferredInstall = null;
  addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); deferredInstall = e; });

  const footer = () => `<footer class="foot">ข้อมูลจาก ${esc(T.dataFrom)} · เวลา/ราคา/วันเปิด-ปิด อาจเปลี่ยน ตรวจอีกครั้งก่อนเดินทาง<br>รูปภาพ: Wikimedia Commons (เครดิตใต้รูป) · CHEER Holidays</footer>`;

  /* ---------- TRAVEL MODE ---------- */
  function viewGoIndex() {
    const td = todayDay();
    return `<h1>🚆 โหมดเดินทาง</h1>
    <p class="muted">เลือกวัน แล้วดูทีละ step: เดินหรือนั่งอะไร สายไหน ขึ้น-ลงที่ไหน ทางออกไหน พร้อมปุ่มเปิด Google Maps</p>
    <div class="grid">${T.days.map((d) => {
      const parts = d.tabs[0].parts;
      return `<a class="daycard" href="#/go/${d.n}"><div class="body"><div class="dn">${esc(dayLabel(d))}${td && td.n === d.n ? " · <span class='chip solid'>วันนี้</span>" : ""}</div>
      <strong>${esc(d.title)}</strong><div class="hl">${parts.length} จุดหมาย · ${d.tabs[0].parts.reduce((a, p) => a + p.steps.length, 0)} step · ${esc(d.fare || "")}</div></div></a>`;
    }).join("")}</div>${footer()}`;
  }

  function stepHtml(s) {
    const rows = [["สาย/ขบวน", s.line], ["ขึ้นที่", s.board], ["เปลี่ยน", s.transfer], ["ลงที่/Exit", s.exit], ["เดินต่อ", s.walk]].filter((r) => r[1]);
    const badge = s.group === "เด็ก (USJ)" ? `<span class="badge kids">🎢 กลุ่มเด็ก USJ</span>` : s.group === "ผู้ใหญ่ (Kobe)" ? `<span class="badge adults">🥩 กลุ่มผู้ใหญ่ Kobe</span>` : "";
    return `<article class="step ${s.kind}">
      <div class="top"><span aria-hidden="true">${ICON[s.kind]}</span><span class="time">${esc(s.time)}</span><span class="ttl">${esc(s.title)}</span></div>
      <ul class="how">${rows.map(([k, v]) => `<li><b>${k}</b> ${esc(v)}</li>`).join("")}</ul>
      <div class="meta"><span class="badge">${KIND[s.kind]}</span>${s.min ? `<span class="badge">⏱ ${s.min} นาที</span>` : ""}${s.walkM ? `<span class="badge">👣 ${s.walkM.toLocaleString("en-US")} ม.</span>` : ""}${s.yen ? `<span class="badge">${yen(s.yen)}/คน</span>` : ""}${badge}</div>
      <div class="row">${mapBtn(s.map)}</div>
      ${s.tip ? `<details><summary>💡 เคล็ดลับ</summary><p>${esc(s.tip)}</p></details>` : ""}
    </article>`;
  }

  function viewGoDay(n, tabKey) {
    const d = T.days.find((x) => x.n === +n) || T.days[0];
    const tab = d.tabs.find((t) => t.key === tabKey) || d.tabs[0];
    const td = todayDay(), isToday = td && td.n === d.n;
    const nowMin = params.get("now") ? mins(params.get("now")) : nowJst().min;
    let openIdx = 0;
    if (isToday) tab.parts.forEach((p, i) => { if (mins(p.start) <= nowMin) openIdx = i; });
    return `
    ${dayBar("go", d.n)}
    <h1>${esc(dayLabel(d))}${isToday ? ` <span class="chip solid">วันนี้</span>` : ""}</h1>
    <p class="muted" style="margin-top:-4px">${esc(d.title)}</p>
    <div class="row">${mapBtn(d.routeUrl, "🗺 เส้นทางทั้งวัน", "btn-primary")}<a class="btn btn-sm" href="#/day/${d.n}">🗓 ดูภาพรวมวันนี้</a></div>
    ${d.tabs.length > 1 ? `<div class="tabs">${d.tabs.map((t) => `<button class="${t.key === tab.key ? "on" : ""}" data-tab="${t.key}">${esc(t.label)}</button>`).join("")}</div>` : ""}
    <div class="partnav">
      <select id="partSel" aria-label="เลือกช่วงการเดินทาง (${tab.parts.length} ช่วง)">
        ${tab.parts.map((p, i) => `<option value="${i}">${i + 1}. ${esc(p.start)} · ${esc(p.from)} → ${esc(p.to)} (${p.steps.length} step)</option>`).join("")}
      </select>
      <button class="btn btn-sm" id="openAll" type="button" title="เปิดทั้งหมด" aria-label="เปิดทั้งหมด">⤢</button>
      <button class="btn btn-sm" id="closeAll" type="button" title="พับทั้งหมด" aria-label="พับทั้งหมด">⤡</button>
    </div>
    ${tab.parts.map((p, i) => `
      <details class="part" id="part${i}" ${i === openIdx ? "open" : ""}>
        <summary><span class="pn">${i + 1}</span>
          <span class="ptitle">${esc(p.from)} → ${esc(p.to)}<small>${esc(p.start)} · ${p.steps.length} step${p.totalMin ? ` · ~${p.totalMin} นาที` : ""}${p.yen ? ` · ${yen(p.yen)}/คน` : ""}</small></span>
          <span class="caret">›</span></summary>
        <div class="steps">${p.steps.map(stepHtml).join("")}</div>
      </details>`).join("")}
    <div class="muted" style="margin-top:10px">รวมค่ารถ/คน (ผู้ใหญ่ ICOCA): ${yen(tab.yen) || "—"}</div>
    ${footer()}`;
  }
  function initGoDay(n) {
    const sel = $("#partSel");
    sel?.addEventListener("change", () => {
      const el = $("#part" + sel.value); if (!el) return;
      el.open = true; el.scrollIntoView({ behavior: "smooth", block: "start" });
    });
    $$("details.part").forEach((el, i) => el.addEventListener("toggle", () => { if (el.open && sel) sel.value = i; }));
    $("#openAll")?.addEventListener("click", () => $$("details.part").forEach((e) => (e.open = true)));
    $("#closeAll")?.addEventListener("click", () => $$("details.part").forEach((e) => (e.open = false)));
    $$(".tabs button[data-tab]").forEach((b) => b.addEventListener("click", () => { location.hash = `#/go/${n}/${b.dataset.tab}`; }));
    $(".daybar a.on")?.scrollIntoView({ inline: "center", block: "nearest" });
  }

  /* ---------- router ---------- */
  function render() {
    if (!T) return;
    const r = route(), main = $("#main");
    const travel = r.name === "go";
    document.body.classList.toggle("travel", travel);
    const mt = $("#modeToggle");
    mt.setAttribute("aria-pressed", travel);
    $(".mode-icon", mt).textContent = travel ? "🗓" : "🚆";
    $(".mode-label", mt).textContent = travel ? "โหมดภาพรวม" : "โหมดเดินทาง";
    store.set("osaka26-mode", travel ? "go" : "ov");
    let tab = "home";
    switch (r.name) {
      case "go": main.innerHTML = r.a ? viewGoDay(r.a, r.b) : viewGoIndex(); if (r.a) initGoDay(r.a); break;
      case "day": main.innerHTML = viewDay(r.a || 1); tab = "day"; break;
      case "eat": main.innerHTML = listPage("eat")(r.a); initList(r.a, "eat"); tab = "eat"; break;
      case "explore": main.innerHTML = listPage("explore")(r.a); initList(r.a, "explore"); tab = "explore"; break;
      case "guide": main.innerHTML = viewGuide(); initGuide(); tab = "guide"; break;
      default: main.innerHTML = viewHome();
    }
    // list pages route their tab clicks through "#/eat/<key>" / "#/explore/<key>"
    $$("#tabbar a").forEach((a) => a.classList.toggle("on", a.dataset.tab === tab));
    initCarousels(main);
    if (!(travel && r.a)) scrollTo(0, 0);
    document.title = travel ? "เดินทาง · Osaka 2026" : "Osaka 2026 · Osaka Kyoto Nara Uji";
    renderFab(travel);
  }
  function renderFab(travel) {
    $("#fab")?.remove();
    const td = todayDay();
    if (!td) return;
    const a = document.createElement("a");
    a.id = "fab"; a.className = "btn btn-primary fab";
    a.href = travel ? `#/go/${td.n}` : `#/day/${td.n}`;
    a.textContent = `📍 วันนี้ · D${td.n}`;
    document.body.appendChild(a);
  }

  /* ---------- boot ---------- */
  addEventListener("hashchange", render);
  addEventListener("online", () => ($("#offlinePill").hidden = true));
  addEventListener("offline", () => ($("#offlinePill").hidden = false));
  if (!navigator.onLine) $("#offlinePill").hidden = false;

  fetch("data/trip.json")
    .then((r) => r.json())
    .then((j) => {
      T = j;
      if (!location.hash && store.get("osaka26-mode") === "go" && !params.has("today")) location.hash = "#/go";
      render();
    })
    .catch(() => { $("#main").innerHTML = `<p class="loading">โหลดข้อมูลไม่สำเร็จ ลองรีเฟรชหน้านี้อีกครั้ง</p>`; });

  if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("sw.js").catch(() => {});
})();
