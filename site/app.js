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
  const PATHS = {
    home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M10 21v-6h4v6"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/>',
    bowl: '<path d="M3 11h18a9 9 0 0 1-18 0Z"/><path d="M8 7.5c0-1.5 1-2 1-3.5M12 7.5c0-1.5 1-2 1-3.5M16 7.5c0-1.5 1-2 1-3.5"/>',
    bag: '<path d="M5 8h14l-1 13H6L5 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
    book: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2V5Z"/><path d="M4 19a2 2 0 0 1 2-2h13"/>',
    moon: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5Z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    chev: '<path d="m9 6 6 6-6 6"/>',
    plane: '<path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2Z"/>',
    card: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20M6 15h4"/>',
    cash: '<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6 12h.01M18 12h.01"/>',
    train: '<rect x="5" y="3" width="14" height="14" rx="3"/><path d="M5 11h14M9 21l-2-4M15 21l2-4M9 14h.01M15 14h.01"/>',
    pin: '<path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21Z"/><circle cx="12" cy="9.5" r="2.5"/>',
    stairs: '<path d="M3 20h5v-5h5v-5h5V5h3"/>',
    coat: '<path d="M8 3 4 6l-1 15h6V11l3-3 3 3v10h6L20 6l-4-3-4 4-4-4Z"/>',
  };
  const ico = (n) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${PATHS[n] || ""}</svg>`;
  $$("#tabbar a").forEach((a) => a.insertAdjacentHTML("afterbegin", ico(a.dataset.ico)));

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
    $("#themeColor")?.setAttribute("content", t === "dark" ? "#0c1324" : "#f5efe3");
    const b = $("#themeToggle");
    b.innerHTML = ico(t === "dark" ? "sun" : "moon");
    b.setAttribute("aria-label", t === "dark" ? "เปลี่ยนเป็นโหมดกลางวัน" : "เปลี่ยนเป็นโหมดกลางคืน");
  }
  // Light first for customers; only a tap on the toggle is remembered (new key: old v1 values were saved automatically).
  applyTheme(store.get("osaka26-theme2") || "light");
  $("#themeToggle").addEventListener("click", () => {
    const t = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    store.set("osaka26-theme2", t);
    applyTheme(t);
  });

  const route = () => {
    const p = (location.hash.replace(/^#\/?/, "") || "").split("/").filter(Boolean).map(decodeURIComponent);
    return { name: p[0] || "home", a: p[1], b: p[2] };
  };
  // Travel mode is for the tour leader only: no visible button. Enter via #/go or a 1.2 s press on the logo.
  $("#modeToggle").addEventListener("click", () => {
    const r = route();
    location.hash = r.a ? `#/day/${r.a}` : "#/";
  });
  {
    const brand = $("#brand");
    let timer = 0, fired = false;
    const cancel = () => clearTimeout(timer);
    brand.addEventListener("pointerdown", () => { fired = false; timer = setTimeout(() => { fired = true; location.hash = "#/go"; }, 1200); });
    ["pointerup", "pointerleave", "pointercancel"].forEach((e) => brand.addEventListener(e, cancel));
    brand.addEventListener("click", (e) => { if (fired) e.preventDefault(); });
    brand.addEventListener("contextmenu", (e) => e.preventDefault());
  }

  /* ---------- shared pieces ---------- */
  const mapBtn = (url, label = "🗺 เปิด Google Maps", cls = "btn-map") =>
    safeUrl(url) ? `<a class="btn ${cls} btn-sm" href="${esc(url)}" target="_blank" rel="noopener">${label}</a>` : "";

  // Placeholder tint from scripts/photo_colors.py, shown until the photo fades in.
  const bgStyle = (p) => (/^#[0-9a-f]{6}$/i.test(p?.bg || "") ? ` style="background-color:${p.bg}"` : "");
  // Thai has no spaces between words, so a title can break inside a name (ฟุชิ|มิ); prefer breaking at the spaces between phrases (a phrase wider than the line still wraps inside).
  const phrases = (s) => esc(s).split(" ").map((w) => `<span class="nw">${w}</span>`).join(" ");
  const httpsUrl = (u) => (/^https:\/\/[^\s"'<>]+$/.test(u || "") ? u : "");
  function carousel(photos, label = "รูปไฮไลต์", eager = false) {
    if (!photos || !photos.length) return "";
    return `<div class="carousel" data-carousel>
      <div class="slides" tabindex="0" aria-label="${esc(label)}">
        ${photos.map((p, i) => `<figure class="slide"${bgStyle(p)}><img src="${esc(p.src || p.url)}" alt="${esc(p.caption)}" loading="${!i && eager ? "eager" : "lazy"}" decoding="async" onload="this.classList.add('in')" onerror="this.classList.add('in')">
          <figcaption>${esc(p.caption)}</figcaption>
          ${p.credit ? `<details class="cred"><summary aria-label="ที่มารูป">i</summary><p>${esc(p.credit)}${httpsUrl(p.page) ? ` · <a href="${esc(p.page)}" target="_blank" rel="noopener">ที่มา</a>` : ""}</p></details>` : ""}</figure>`).join("")}
      </div>
      ${photos.length > 1 ? `<button class="cbtn prev" type="button" aria-label="รูปก่อนหน้า">‹</button><button class="cbtn next" type="button" aria-label="รูปถัดไป">›</button>
      <div class="dots">${photos.map((_, i) => `<i class="${i ? "" : "on"}"></i>`).join("")}</div>` : ""}
    </div>`;
  }
  // Carousels advance every 4.5 s while on screen; touch, hover or focus pauses them; reduced motion turns autoplay off.
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  let carouselIo = null;
  function initCarousels(root) {
    carouselIo?.disconnect();
    carouselIo = new IntersectionObserver((es) => es.forEach((e) => { e.target._visible = e.isIntersecting; }), { threshold: 0.6 });
    $$("[data-carousel]", root).forEach((c) => {
      const sl = $(".slides", c), dots = $$(".dots i", c), n = dots.length;
      let pausedUntil = 0;
      const hold = (ms = 8000) => { pausedUntil = Date.now() + ms; };
      const idx = () => Math.round(sl.scrollLeft / sl.clientWidth);
      const to = (i) => sl.scrollTo({ left: ((i + n) % n) * sl.clientWidth, behavior: "smooth" });
      sl.addEventListener("scroll", () => { const i = idx(); dots.forEach((x, k) => x.classList.toggle("on", k === i)); }, { passive: true });
      $(".prev", c)?.addEventListener("click", () => { hold(); to(idx() - 1); });
      $(".next", c)?.addEventListener("click", () => { hold(); to(idx() + 1); });
      if (n < 2) return;
      ["pointerdown", "wheel", "focusin"].forEach((ev) => c.addEventListener(ev, () => hold(), { passive: true }));
      c.addEventListener("mouseenter", () => hold(1e9));
      c.addEventListener("mouseleave", () => hold(2000));
      carouselIo.observe(c);
      const t = setInterval(() => {
        if (!c.isConnected) return clearInterval(t);
        if (calm.matches || !c._visible || document.hidden || Date.now() < pausedUntil) return;
        to(idx() + 1);
      }, 4500);
    });
  }
  const dayLabel = (d) => `D${d.n} · ${d.date.replace(" 2026", "")}`;

  /* ---------- hero: Kansai Christmas night (vector, animated by CSS) ---------- */
  function heroSvg() {
    const rnd = (a, b) => a + Math.random() * (b - a);
    const snow = Array.from({ length: 36 }, () =>
      `<circle cx="${rnd(0, 680).toFixed(0)}" cy="-10" r="${rnd(0.8, 2.3).toFixed(1)}" style="animation:h-fall ${rnd(7, 13).toFixed(1)}s linear ${(-rnd(0, 13)).toFixed(1)}s infinite"/>`).join("");
    const cols = ["#c8402b", "#d9642b", "#e3a15a", "#a8331f"];
    const leaves = Array.from({ length: 16 }, (_, i) =>
      `<g transform="translate(${rnd(40, 680).toFixed(0)},0) scale(${rnd(0.9, 1.6).toFixed(2)})"><path d="M0 -6 L2 -1.5 L6.5 -3 L3.5 1 L5 6 L0 3.5 L-5 6 L-3.5 1 L-6.5 -3 L-2 -1.5Z" fill="${cols[i % 4]}" style="transform-box:fill-box;transform-origin:center;animation:h-leaf ${rnd(9, 15).toFixed(1)}s ease-in-out ${(-rnd(0, 15)).toFixed(1)}s infinite"/></g>`).join("");
    const lantern = (x, y, c, dk, delay) => `<g class="sw" style="animation-delay:${delay}s"><line x1="${x}" y1="${y}" x2="${x}" y2="${y + 8}" style="stroke:var(--h-string)"/><rect x="${x - 8}" y="${y + 8}" width="16" height="22" rx="7" fill="${c}"/><rect x="${x - 8}" y="${y + 16}" width="16" height="2" fill="${dk}"/></g>`;
    return `<svg viewBox="0 0 680 440" preserveAspectRatio="xMidYMax slice" role="img" aria-label="ภาพวาดคืนฤดูหนาวในคันไซ: ปราสาทโอซาก้า ซุ้มโทริอิสีแดง ต้นคริสต์มาส กวางนารา และรถไฟ ท่ามกลางหิมะและใบเมเปิลที่ร่วงลงมา">
      <rect width="680" height="440" style="fill:var(--h-sky)"/>
      <g class="sun"><circle cx="520" cy="118" r="82" fill="#f8cfa3" opacity=".22"/><circle cx="520" cy="118" r="60" fill="#f8cfa3" opacity=".4"/><circle cx="520" cy="118" r="38" fill="#ec8a52"/></g>
      <g class="cloud" style="fill:#fffaf1"><g class="drift"><rect x="360" y="62" width="110" height="18" rx="9"/><rect x="384" y="50" width="56" height="20" rx="10"/></g><g class="drift" style="animation-delay:-6s"><rect x="452" y="150" width="130" height="18" rx="9"/><rect x="480" y="138" width="60" height="20" rx="10"/></g><g class="drift" style="animation-delay:-11s"><rect x="40" y="210" width="90" height="14" rx="7"/></g></g>
      <g class="moon"><circle cx="520" cy="118" r="36" fill="#f3e7c9"/><circle cx="536" cy="106" r="34" style="fill:var(--h-sky)"/></g>
      <g class="stars" fill="#f3e7c9"><circle class="tw" cx="430" cy="190" r="1.4"/><circle class="tw" cx="600" cy="210" r="1.4" style="animation-delay:.5s"/><circle class="tw" cx="640" cy="90" r="1.4" style="animation-delay:1s"/><circle class="tw" cx="470" cy="60" r="1.4" style="animation-delay:.3s"/><circle class="tw" cx="380" cy="230" r="1.4" style="animation-delay:.8s"/></g>
      <path d="M500 28 Q590 58 680 30" fill="none" style="stroke:var(--h-string)" stroke-width="1"/>
      ${lantern(560, 40, "#c8402b", "#7a1f2b", 0)}${lantern(636, 40, "#e3a15a", "#9a5a24", 0.7)}
      <g transform="translate(0,100)">
        <path d="M0 225 L80 200 L170 214 L260 186 L360 206 L460 190 L560 206 L680 192 V340 H0Z" style="fill:var(--h-hill)"/>
        <g transform="translate(-455,0)" style="fill:var(--h-tower)"><rect x="588" y="140" width="10" height="70"/><rect x="580" y="132" width="26" height="10"/><rect x="590" y="116" width="6" height="16"/><path d="M572 210 L614 210 L598 170 L588 170Z"/></g>
        <rect class="tw" x="136" y="118" width="4" height="4" style="fill:var(--h-win);animation-duration:2.4s"/>
        <g transform="translate(26,0)">
          <g style="fill:var(--h-castle)"><rect x="236" y="214" width="120" height="44"/><path d="M224 214 L368 214 L346 200 L246 200Z"/><rect x="258" y="182" width="76" height="20"/><path d="M248 184 L344 184 L328 170 L264 170Z"/><rect x="274" y="152" width="44" height="20"/><path d="M264 154 L328 154 L314 140 L278 140Z"/><path d="M290 140 L302 140 L296 130Z"/></g>
          <g style="fill:var(--h-win)" class="win"><rect x="252" y="226" width="6" height="8"/><rect x="272" y="226" width="6" height="8"/><rect x="314" y="226" width="6" height="8"/><rect x="334" y="226" width="6" height="8"/><rect x="272" y="188" width="5" height="7"/><rect x="315" y="188" width="5" height="7"/><rect x="293" y="158" width="5" height="7"/></g>
        </g>
        <g transform="translate(8,0)">
          <g fill="#c8402b"><rect x="404" y="206" width="6" height="56"/><rect x="452" y="206" width="6" height="56"/><path d="M392 198 Q431 192 470 198 L470 204 L392 204Z"/><rect x="398" y="212" width="66" height="5"/><rect x="428" y="204" width="6" height="8"/></g>
          <g fill="#a8331f"><rect x="474" y="214" width="5" height="48"/><rect x="512" y="214" width="5" height="48"/><path d="M465 207 Q495 202 526 207 L526 212 L465 212Z"/><rect x="469" y="219" width="54" height="4"/></g>
          <g fill="#86291a"><rect x="532" y="221" width="4" height="41"/><rect x="562" y="221" width="4" height="41"/><path d="M525 215 Q549 211 573 215 L573 219 L525 219Z"/><rect x="528" y="225" width="42" height="3"/></g>
        </g>
        <g transform="translate(74,0)">
          <path d="M150 170 L184 252 L116 252Z" style="fill:var(--h-tree)"/>
          <g fill="#ffd27a"><circle class="tw" cx="150" cy="188" r="2.3"/><circle class="tw" cx="142" cy="208" r="2.3" style="animation-delay:.4s"/><circle class="tw" cx="160" cy="220" r="2.3" style="animation-delay:.8s"/><circle class="tw" cx="134" cy="236" r="2.3" style="animation-delay:.2s"/><circle class="tw" cx="168" cy="240" r="2.3" style="animation-delay:1s"/><circle class="tw" cx="150" cy="246" r="2.3" style="animation-delay:.6s"/></g>
          <circle cx="150" cy="166" r="4.5" fill="#ffd27a"/>
        </g>
        <rect x="0" y="258" width="680" height="82" style="fill:var(--h-ground)"/>
        <g transform="translate(88,0)" style="fill:var(--h-ground)"><ellipse cx="62" cy="250" rx="24" ry="10"/><path d="M80 246 L90 224 L96 226 L86 250Z"/><ellipse cx="94" cy="222" rx="9" ry="5"/><path d="M42 254 v14 M49 254 v14 M74 254 v14 M81 254 v14" style="stroke:var(--h-ground)" stroke-width="3"/><path d="M92 218 l-5 -13 M92 212 l-7 -4 M97 218 l3 -13" style="stroke:var(--h-ground)" stroke-width="2" fill="none"/></g>
        <line x1="0" y1="290" x2="680" y2="290" style="stroke:var(--h-track)" stroke-width="2"/>
        <g class="train"><rect x="0" y="272" width="200" height="16" rx="6" fill="#7a1f2b"/><g fill="#ffe3b0"><rect x="14" y="276" width="16" height="6" rx="1"/><rect x="38" y="276" width="16" height="6" rx="1"/><rect x="62" y="276" width="16" height="6" rx="1"/><rect x="110" y="276" width="16" height="6" rx="1"/><rect x="134" y="276" width="16" height="6" rx="1"/><rect x="158" y="276" width="16" height="6" rx="1"/></g></g>
      </g>
      <g style="fill:var(--h-snow)" opacity=".8">${snow}</g><g>${leaves}</g>
    </svg>`;
  }

  /* ---------- OVERVIEW ---------- */
  const flightParts = (f) => {
    const m = f.route.match(/\((\w{3})\)\s*([\d:]+).*\((\w{3})\)\s*([\d:]+)(.*)$/);
    return m ? { from: m[1], dep: m[2], to: m[3], arr: m[4] + m[5].trim() } : null;
  };
  const cover = (d) => (d.stops || []).find((s) => s.kind !== "meal" && s.photos?.length)?.photos[0] || d.photos?.[0] || {};
  function viewHome() {
    return `
    <section class="hero">
      ${heroSvg()}
      <div class="hero-copy">
        <p class="hero-kicker">CHEER HOLIDAYS · ${esc(T.range)}</p>
        <h1>${esc(T.title)}</h1>
        <p class="hero-sub"><b>Christmas in Kansai</b><br>${esc(T.subtitle)}</p>
      </div>
    </section>
    <div class="facts"><div><b>8 วัน</b><span>7 คืน</span></div><div><b>4 เมือง</b><span>คันไซ</span></div><div><b>19–26</b><span>ธันวาคม 2026</span></div></div>

    <div class="sec-head"><h2>โปรแกรม 8 วัน</h2><span class="muted">แตะเพื่อดูรายละเอียด</span></div>
    <div class="days">${T.days.map((d) => `
      <a class="dcard" href="#/day/${d.n}">
        <div class="thumb" style="background-image:url('${esc(cover(d).src || cover(d).url || "")}')${/^#[0-9a-f]{6}$/i.test(cover(d).bg || "") ? `;background-color:${cover(d).bg}` : ""}" role="img" aria-label="${esc(cover(d).caption || "")}"><b>D${d.n}</b></div>
        <div class="body">
          <div class="meta"><span>${esc(d.dateLabel || d.date)}</span><span class="when">${esc(d.depart)}</span></div>
          <h3>${phrases(d.title)}</h3>
          <p class="places">${(d.places || []).map((p) => `<span>${esc(p)}</span>`).join(" <i>·</i> ")}</p>
        </div>
        <span class="go">${ico("chev")}</span>
      </a>`).join("")}</div>

    <div class="sec-head"><h2>เที่ยวบิน</h2><span class="muted">Thai AirAsia X</span></div>
    <div class="duo">${T.flights.map((f) => {
      const p = flightParts(f);
      return `<div class="flight"><div class="dir">${esc(f.dir)} · ${esc(f.flight.replace(/\s*\(.*\)/, ""))}</div>
        ${p ? `<div class="route"><b>${esc(p.from)}</b><span class="line">${ico("plane")}</span><b>${esc(p.to)}</b></div>
        <div class="times"><span>${esc(p.dep)}</span><span>${esc(f.date)}</span><span>${esc(p.arr)}</span></div>` : `<p>${esc(f.route)}</p>`}
      </div>`;
    }).join("")}</div>

    <div class="sec-head"><h2>ที่พัก</h2><span class="muted">7 คืน · 2 โรงแรม</span></div>
    <div class="duo">${T.hotels.map((h) => `<div class="hotel"><div class="bd">
      <span class="chip">${esc(h.nights)}</span>
      <b style="margin-top:8px">${esc(h.name)}</b><div class="muted">${esc(h.jp)}</div>
    </div></div>`).join("")}</div>`;
  }

  function viewDay(n) {
    const d = T.days.find((x) => x.n === +n) || T.days[0];
    const prev = T.days.find((x) => x.n === d.n - 1), next = T.days.find((x) => x.n === d.n + 1);
    return `
    ${dayBar("day", d.n)}
    <header class="dayhead">
      <p class="eyebrow">${esc(dayLabel(d))}${d.depart ? ` · ${esc(d.depart)}` : ""}</p>
      <h1>${phrases(d.title)}</h1>
      ${d.intro ? `<p class="lede">${esc(d.intro)}</p>` : ""}
    </header>
    ${stopsHtml(d)}
    <nav class="daynav">
      ${prev ? `<a href="#/day/${prev.n}"><small>วันก่อนหน้า</small>D${prev.n} · ${esc(prev.title)}</a>` : "<span></span>"}
      ${next ? `<a class="nx" href="#/day/${next.n}"><small>วันถัดไป</small>D${next.n} · ${esc(next.title)}</a>` : ""}
    </nav>${footer()}`;
  }

  const GROUPS = { kids: "กลุ่มเด็ก · Universal Studios Japan", adults: "กลุ่มผู้ใหญ่ · Kobe" };
  const kindLabel = (s) => (s.kind === "light" ? "ไฟประดับคริสต์มาส" : s.kind === "meal" ? s.meal || "มื้ออาหาร" : "");
  function stopHtml(s, i) {
    const label = kindLabel(s);
    return `<article class="stop ${esc(s.kind)}">
      <div class="stop-time"><span>${esc(s.time)}</span></div>
      <div class="stop-card">
        ${carousel(s.photos, s.name, i === 0)}
        <div class="stop-text">
          ${label ? `<p class="stop-kind">${esc(label)}</p>` : ""}
          <h2>${esc(s.name)}</h2>${s.jp ? `<p class="jp">${esc(s.jp)}</p>` : ""}
          ${(s.text || "").split("\n").filter(Boolean).map((p) => `<p>${esc(p)}</p>`).join("")}
          ${s.signature ? `<p class="sig"><b>เมนูเด่น</b>${esc(s.signature)}</p>` : ""}
          ${s.season ? `<p class="season">${esc(s.season)}</p>` : ""}
        </div>
      </div>
    </article>`;
  }
  function stopsHtml(d) {
    let out = "", grp = null;
    (d.stops || []).forEach((s, i) => {
      if ((s.group || null) !== grp) {
        grp = s.group || null;
        if (grp) out += `<h2 class="grouphead">${esc(GROUPS[grp] || grp)}</h2>`;
      }
      out += stopHtml(s, i);
    });
    return out ? `<div class="stops">${out}</div>` : "";
  }

  function dayBar(kind, cur) {
    const td = todayDay();
    return `<nav class="daybar" aria-label="เลือกวัน">${T.days.map((d) =>
      `<a href="#/${kind === "go" ? "go" : "day"}/${d.n}" class="${d.n === +cur ? "on" : ""} ${td && td.n === d.n ? "today" : ""}">D${d.n} · ${esc(d.date.split(" ")[0])}</a>`).join("")}</nav>`;
  }

  /* ---------- EAT & EXPLORE (curated, photo cards) ---------- */
  function card(it, eyebrow, extra = "") {
    return `<article class="pcard">
      ${carousel(it.photos, it.name)}
      <div class="pcard-text">
        ${eyebrow ? `<p class="stop-kind">${esc(eyebrow)}</p>` : ""}
        <h3>${esc(it.name)}</h3>${it.jp ? `<p class="jp">${esc(it.jp)}</p>` : ""}
        <p>${esc(it.text)}</p>
        ${it.signature ? `<p class="sig"><b>เมนูเด่น</b>${esc(it.signature)}</p>` : ""}${extra}
      </div>
    </article>`;
  }
  const jumpBar = (links) => `<nav class="jump" aria-label="ไปยังหมวด">${links.map(([id, label]) => `<button type="button" data-jump="${esc(id)}">${esc(label)}</button>`).join("")}</nav>`;
  function viewEat() {
    const meals = T.days.flatMap((d) => (d.stops || []).filter((s) => s.kind === "meal").map((s) => ({ ...s, day: d })));
    return `<p class="eyebrow">กินอะไรดี</p><h1>ร้านอร่อยของทริปนี้</h1>
    <p class="lede">มื้อที่จองไว้ในโปรแกรม ร้านแนะนำสำหรับมื้ออิสระ และคาเฟ่ขนมหวานตามเส้นทางที่เราไป</p>
    ${jumpBar([["eat-plan", "ในโปรแกรม"], ["eat-more", "ร้านแนะนำเพิ่ม"], ["eat-cafe", "คาเฟ่ & ขนม"]])}
    <section id="eat-plan" class="psec"><div class="sec-head"><h2>ร้านในโปรแกรม</h2><span class="muted">${meals.length} มื้อ</span></div>
      <div class="pgrid">${meals.map((m) => card(m, `D${m.day.n} · ${m.meal || "มื้ออาหาร"}`)).join("")}</div></section>
    <section id="eat-more" class="psec"><div class="sec-head"><h2>ร้านแนะนำเพิ่ม</h2><span class="muted">สำหรับมื้ออิสระ</span></div>
      <div class="pgrid">${(T.eatPicks || []).map((it) => card(it, it.area)).join("")}</div></section>
    <section id="eat-cafe" class="psec"><div class="sec-head"><h2>คาเฟ่ & ขนม</h2><span class="muted">${(T.cafePicks || []).length} ร้าน</span></div>
      <div class="pgrid">${(T.cafePicks || []).map((it) => card(it, it.area)).join("")}</div></section>
    ${footer()}`;
  }
  function viewExplore() {
    const areas = T.areas || [];
    return `<p class="eyebrow">ช้อป & เที่ยวเพิ่ม</p><h1>เสน่ห์ของแต่ละย่าน</h1>
    <p class="lede">ร้านน่าช้อปและมุมน่าแวะเพิ่มในแต่ละย่าน เรียงตามวันที่ผ่าน มีเวลาว่างเมื่อไหร่ก็เลือกแวะได้</p>
    ${jumpBar(areas.map((a) => [`area-${a.id}`, a.name]))}
    ${areas.map((a) => `<section id="area-${esc(a.id)}" class="psec">
      <div class="zone-head"><h2>${esc(a.name)}<small>${esc(a.jp)}</small></h2><span class="chip">${esc(a.when)}</span></div>
      <p class="lede sm">${esc(a.intro)}</p>
      <div class="pgrid">${a.items.map((it) => card(it, it.kind === "see" ? "เที่ยวเพิ่ม" : "ช้อป")).join("")}</div>
    </section>`).join("")}
    ${footer()}`;
  }
  // One global listener: it does nothing on pages without a jump bar.
  function spyJump() {
    const bar = $(".jump");
    if (!bar) return;
    const btns = $$("[data-jump]");
    // 120 = the click offset (118) plus rounding; at page end the last section may never reach the top.
    const atEnd = innerHeight + scrollY >= document.documentElement.scrollHeight - 2;
    const on = atEnd ? btns.at(-1) : btns.filter((b) => document.getElementById(b.dataset.jump).getBoundingClientRect().top <= 120).at(-1) || btns[0];
    if (on.getAttribute("aria-current")) return;
    btns.forEach((b) => b.removeAttribute("aria-current"));
    on.setAttribute("aria-current", "true");
    bar.scrollTo({ left: on.offsetLeft - (bar.clientWidth - on.offsetWidth) / 2, behavior: "smooth" });
  }
  addEventListener("scroll", spyJump, { passive: true });
  function initJump() {
    spyJump();
    $$("[data-jump]").forEach((b) => b.addEventListener("click", () => {
      const el = document.getElementById(b.dataset.jump);
      if (el) scrollTo({ top: el.getBoundingClientRect().top + scrollY - 118, behavior: "smooth" });
    }));
  }

  function howtoBlock(h) {
    if (!h) return "";
    let n = 1;
    return `<details class="acc"><summary>${esc(h.title)}</summary><div class="howto"><p>${esc(h.intro)}</p>
      <div class="row">${h.links.map((l, i) => (httpsUrl(l.url) ? `<a class="btn ${i ? "" : "btn-primary"} btn-sm" href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.label)}</a>` : "")).join("")}</div>
      ${h.groups.map((g) => { const start = n; n += g.steps.length; return `<h3>${esc(g.title)}</h3><ol start="${start}">${g.steps.map((s) => `<li>${esc(s)}</li>`).join("")}</ol>`; }).join("")}
      <h3>ข้อควรรู้</h3><ul>${h.notes.map((s) => `<li>${esc(s)}</li>`).join("")}</ul>
    </div></details>`;
  }

  function viewGuide() {
    return `<p class="eyebrow">ก่อนออกเดินทาง</p><h1>คู่มือ & ควรรู้</h1>
    <div class="tips">${(T.tipCards || []).map((c) => `<div class="tip"><span class="ic">${ico(c.icon)}</span><b>${esc(c.title)}</b><p>${esc(c.text)}</p></div>`).join("")}</div>
    <div class="sec-head"><h2>รายละเอียดเพิ่มเติม</h2><span class="muted">แตะเพื่อเปิดอ่าน</span></div>
    ${howtoBlock(T.howto)}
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

  const footer = () => `<footer class="foot">CHEER Holidays · Osaka 2026</footer>`;

  /* ---------- TRAVEL MODE ---------- */
  function viewGoIndex() {
    const td = todayDay();
    return `<h1>🚆 โหมดเดินทาง</h1>
    <p class="muted">เลือกวัน แล้วดูทีละ step: เดินหรือนั่งอะไร สายไหน ขึ้น-ลงที่ไหน ทางออกไหน พร้อมปุ่มเปิด Google Maps</p>
    <div class="grid">${T.days.map((d) => {
      const parts = d.tabs[0].parts;
      return `<a class="daycard" href="#/go/${d.n}"><div class="body"><div class="dn">${esc(dayLabel(d))}${td && td.n === d.n ? " · <span class='chip solid'>วันนี้</span>" : ""}</div>
      <strong>${esc(d.goTitle || d.title)}</strong><div class="hl">${parts.length} จุดหมาย · ${d.tabs[0].parts.reduce((a, p) => a + p.steps.length, 0)} step · ${esc(d.fare || "")}</div></div></a>`;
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
    <p class="muted" style="margin-top:-4px">${esc(d.goTitle || d.title)}</p>
    <div class="row">${mapBtn(d.routeUrl, "🗺 เส้นทางทั้งวัน", "btn-primary")}<a class="btn btn-sm" href="#/day/${d.n}">ดูหน้าลูกค้าของวันนี้</a></div>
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
    store.set("osaka26-mode", travel ? "go" : "ov");
    let tab = "home";
    switch (r.name) {
      case "go": main.innerHTML = r.a ? viewGoDay(r.a, r.b) : viewGoIndex(); if (r.a) initGoDay(r.a); break;
      case "day": main.innerHTML = viewDay(r.a || 1); tab = "day"; break;
      case "eat": main.innerHTML = viewEat(); initJump(); tab = "eat"; break;
      case "explore": main.innerHTML = viewExplore(); initJump(); tab = "explore"; break;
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
