/* Osaka 2026 — static trip site. Two modes: overview (#/…) and travel (#/go/…). */
(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const store = {
    get(k) {
      try {
        return localStorage.getItem(k);
      } catch {
        return null;
      }
    },
    set(k, v) {
      try {
        localStorage.setItem(k, v);
      } catch {
        /* private mode */
      }
    },
  };
  const esc = (s) =>
    String(s ?? "").replace(
      /[&<>"']/g,
      (c) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[c],
    );
  const safeUrl = (u) =>
    /^https:\/\/(www\.google\.com\/maps|maps\.app\.goo\.gl|commons\.wikimedia\.org|upload\.wikimedia\.org|thumb\.wikimedia\.org)/.test(
      u || "",
    )
      ? u
      : "";
  const yen = (n) => (n ? `¥${Number(n).toLocaleString("en-US")}` : "");
  const ICON = { walk: "🚶", train: "🚆", bus: "🚌", other: "➡️" };
  const KIND = {
    walk: "เดิน",
    train: "รถไฟ/รถใต้ดิน",
    bus: "รถบัส",
    other: "เดินทาง",
  };
  const PATHS = {
    home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M10 21v-6h4v6"/>',
    calendar:
      '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/>',
    bowl: '<path d="M3 11h18a9 9 0 0 1-18 0Z"/><path d="M8 7.5c0-1.5 1-2 1-3.5M12 7.5c0-1.5 1-2 1-3.5M16 7.5c0-1.5 1-2 1-3.5"/>',
    bag: '<path d="M5 8h14l-1 13H6L5 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
    book: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2V5Z"/><path d="M4 19a2 2 0 0 1 2-2h13"/>',
    moon: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5Z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    chev: '<path d="m9 6 6 6-6 6"/>',
    play: '<path d="M7 4.5v15l13-7.5Z" fill="currentColor"/>',
    down: '<path d="M12 5v14M5 12l7 7 7-7"/>',
    plane:
      '<path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2Z"/>',
    card: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20M6 15h4"/>',
    cash: '<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6 12h.01M18 12h.01"/>',
    train:
      '<rect x="5" y="3" width="14" height="14" rx="3"/><path d="M5 11h14M9 21l-2-4M15 21l2-4M9 14h.01M15 14h.01"/>',
    pin: '<path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21Z"/><circle cx="12" cy="9.5" r="2.5"/>',
    stairs: '<path d="M3 20h5v-5h5v-5h5V5h3"/>',
    coat: '<path d="M8 3 4 6l-1 15h6V11l3-3 3 3v10h6L20 6l-4-3-4 4-4-4Z"/>',
  };
  const ico = (n) =>
    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${PATHS[n] || ""}</svg>`;
  $$("#tabbar a").forEach((a) =>
    a.insertAdjacentHTML("afterbegin", ico(a.dataset.ico)),
  );

  let T = null; // trip data
  const params = new URLSearchParams(location.search);

  /* ---------- today (Japan time) ---------- */
  function nowJst() {
    const f = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Tokyo",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).formatToParts(new Date());
    const g = (t) => f.find((p) => p.type === t).value;
    return {
      iso: `${g("year")}-${g("month")}-${g("day")}`,
      min: (+g("hour") % 24) * 60 + +g("minute"),
    };
  }
  function todayDay() {
    const iso = params.get("today") || nowJst().iso;
    return T.days.find((d) => d.iso === iso) || null;
  }
  const mins = (hm) => (hm ? +hm.slice(0, 2) * 60 + +hm.slice(3, 5) : null);

  /* ---------- theme & mode ---------- */
  function applyTheme(t) {
    document.documentElement.dataset.theme = t;
    $("#themeColor")?.setAttribute(
      "content",
      t === "dark" ? "#0c1324" : "#f5efe3",
    );
    const b = $("#themeToggle");
    b.innerHTML = ico(t === "dark" ? "sun" : "moon");
    b.setAttribute(
      "aria-label",
      t === "dark" ? "เปลี่ยนเป็นโหมดกลางวัน" : "เปลี่ยนเป็นโหมดกลางคืน",
    );
  }
  // Light first for customers; only a tap on the toggle is remembered (new key: old v1 values were saved automatically).
  applyTheme(store.get("osaka26-theme2") || "light");
  $("#themeToggle").addEventListener("click", () => {
    const t =
      document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    store.set("osaka26-theme2", t);
    applyTheme(t);
  });

  const route = () => {
    const p = (location.hash.replace(/^#\/?/, "") || "")
      .split("/")
      .filter(Boolean)
      .map(decodeURIComponent);
    return { name: p[0] || "home", a: p[1], b: p[2] };
  };
  // Travel mode is for the tour leader only: no visible button. Enter via #/go or a 1.2 s press on the logo.
  $("#modeToggle").addEventListener("click", () => {
    const r = route();
    location.hash = r.a ? `#/day/${r.a}` : "#/";
  });
  {
    const brand = $("#brand");
    let timer = 0,
      fired = false;
    const cancel = () => clearTimeout(timer);
    brand.addEventListener("pointerdown", () => {
      fired = false;
      timer = setTimeout(() => {
        fired = true;
        location.hash = "#/go";
      }, 1200);
    });
    ["pointerup", "pointerleave", "pointercancel"].forEach((e) =>
      brand.addEventListener(e, cancel),
    );
    brand.addEventListener("click", (e) => {
      if (fired) e.preventDefault();
    });
    brand.addEventListener("contextmenu", (e) => e.preventDefault());
  }

  /* ---------- shared pieces ---------- */
  const mapBtn = (url, label = "🗺 เปิด Google Maps", cls = "btn-map") =>
    safeUrl(url)
      ? `<a class="btn ${cls} btn-sm" href="${esc(url)}" target="_blank" rel="noopener">${label}</a>`
      : "";

  // Placeholder tint from scripts/photo_colors.py, shown until the photo fades in.
  const bgStyle = (p) =>
    /^#[0-9a-f]{6}$/i.test(p?.bg || "")
      ? ` style="background-color:${p.bg}"`
      : "";
  // Thai has no spaces between words, so a title can break inside a name (ฟุชิ|มิ); prefer breaking at the spaces between phrases (a phrase wider than the line still wraps inside).
  const phrases = (s) =>
    esc(s)
      .split(" ")
      .map((w) => `<span class="nw">${w}</span>`)
      .join(" ");
  const httpsUrl = (u) => (/^https:\/\/[^\s"'<>]+$/.test(u || "") ? u : "");
  const credit = (p) =>
    p?.credit
      ? `<details class="cred"><summary aria-label="ที่มารูป">i</summary><p>${esc(p.credit)}${httpsUrl(p.page) ? ` · <a href="${esc(p.page)}" target="_blank" rel="noopener">ที่มา</a>` : ""}</p></details>`
      : "";
  function carousel(photos, label = "รูปไฮไลต์", eager = false) {
    if (!photos || !photos.length) return "";
    return `<div class="carousel" data-carousel>
      <div class="slides" tabindex="0" aria-label="${esc(label)}">
        ${photos
          .map(
            (
              p,
              i,
            ) => `<figure class="slide"${bgStyle(p)}><img src="${esc(p.src || p.url)}" alt="${esc(p.caption)}" loading="${!i && eager ? "eager" : "lazy"}" decoding="async" onload="this.classList.add('in')" onerror="this.classList.add('in')">
          <figcaption>${esc(p.caption)}</figcaption>
          ${credit(p)}</figure>`,
          )
          .join("")}
      </div>
      ${
        photos.length > 1
          ? `<button class="cbtn prev" type="button" aria-label="รูปก่อนหน้า">‹</button><button class="cbtn next" type="button" aria-label="รูปถัดไป">›</button>
      <div class="dots">${photos.map((_, i) => `<i class="${i ? "" : "on"}"></i>`).join("")}</div>`
          : ""
      }
    </div>`;
  }
  // Carousels advance every 4.5 s while on screen; touch, hover or focus pauses them; reduced motion turns autoplay off.
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  let carouselIo = null;
  function initCarousels(root) {
    carouselIo?.disconnect();
    carouselIo = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          e.target._visible = e.isIntersecting;
        }),
      { threshold: 0.6 },
    );
    $$("[data-carousel]", root).forEach((c) => {
      const sl = $(".slides", c),
        dots = $$(".dots i", c),
        n = dots.length;
      let pausedUntil = 0;
      const hold = (ms = 8000) => {
        pausedUntil = Date.now() + ms;
      };
      const idx = () => Math.round(sl.scrollLeft / sl.clientWidth);
      const to = (i) =>
        sl.scrollTo({
          left: ((i + n) % n) * sl.clientWidth,
          behavior: "smooth",
        });
      sl.addEventListener(
        "scroll",
        () => {
          const i = idx();
          dots.forEach((x, k) => x.classList.toggle("on", k === i));
        },
        { passive: true },
      );
      $(".prev", c)?.addEventListener("click", () => {
        hold();
        to(idx() - 1);
      });
      $(".next", c)?.addEventListener("click", () => {
        hold();
        to(idx() + 1);
      });
      if (n < 2) return;
      ["pointerdown", "wheel", "focusin"].forEach((ev) =>
        c.addEventListener(ev, () => hold(), { passive: true }),
      );
      c.addEventListener("mouseenter", () => hold(1e9));
      c.addEventListener("mouseleave", () => hold(2000));
      carouselIo.observe(c);
      const t = setInterval(() => {
        if (!c.isConnected) return clearInterval(t);
        if (
          calm.matches ||
          !c._visible ||
          document.hidden ||
          Date.now() < pausedUntil
        )
          return;
        to(idx() + 1);
      }, 4500);
    });
  }
  const dayLabel = (d) => `D${d.n} · ${d.date.replace(" 2026", "")}`;

  /* ---------- OVERVIEW ---------- */
  const flightParts = (f) => {
    const m = f.route.match(
      /\((\w{3})\)\s*([\d:]+).*\((\w{3})\)\s*([\d:]+)(.*)$/,
    );
    return m
      ? { from: m[1], dep: m[2], to: m[3], arr: m[4] + m[5].trim() }
      : null;
  };
  const cover = (d) =>
    (d.stops || []).find((s) => s.kind !== "meal" && s.photos?.length)
      ?.photos[0] ||
    d.photos?.[0] ||
    {};
  const XMAS = { "2026-12-24": "คริสต์มาสอีฟ", "2026-12-25": "คริสต์มาส" };
  const THAI_N = ["", "หนึ่ง", "สอง", "สาม", "สี่", "ห้า"];
  // Highlighted meals: ones the whole group eats (not D4 Kobe beef: the kids are at USJ).
  const FEATURED = [
    ["Genroku", "Genroku Sushi", "ต้นตำรับซูชิสายพาน"],
    ["Rikimaru", "Yakiniku Rikimaru", "ฉลองคืนคริสต์มาส"],
    [
      "Kani Doraku",
      "Kani Doraku",
      "มื้อส่งท้ายทริป · ปูต้นตำรับตั้งแต่ปี 1962",
    ],
  ];
  const HERO_SRC = "img/d5-kiyomizu-1.webp";
  const pic = (p, eager = false) =>
    p?.src
      ? `<img src="${esc(p.src)}" alt="${esc(p.caption)}" loading="${eager ? "eager" : "lazy"}"${eager ? ' fetchpriority="high"' : ""} decoding="async" onload="this.classList.add('in')" onerror="this.classList.add('in')">`
      : "";
  function viewHome() {
    const all = T.days.flatMap((d) =>
      (d.stops || []).map((s) => ({ ...s, day: d })),
    );
    const hero =
      all.flatMap((s) => s.photos || []).find((p) => p.src === HERO_SRC) ||
      cover(T.days[0]);
    const lights = T.days
      .map((d) =>
        all.find((s) => s.day === d && s.kind === "light" && s.photos?.length),
      )
      .filter(Boolean);
    const meals = all.filter((s) => s.kind === "meal");
    const featured = FEATURED.map(([k, name, note]) => {
      const s = meals.find((m) => m.name.includes(k));
      return s && { ...s, short: name, note };
    }).filter(Boolean);
    const cities = T.subtitle.split("·").length;
    return `
    <section class="hero2"${bgStyle(hero)}>
      ${pic(hero, true)}
      <div class="hero-in wrap">
        <p class="hero-kicker">CHEER HOLIDAYS · ${esc(T.range)}</p>
        <h1><span class="nw">Christmas</span> <span class="nw">in Kansai</span></h1>
        <p class="hero-sub">โอซาก้า · เกียวโต · นารา · อุจิ<br>${T.days.length} วันกับแสงไฟฤดูหนาวและวัดเก่าพันปี</p>
        <div class="row hero-cta"><button class="hbtn" type="button" data-to="days">ดูโปรแกรม ${T.days.length} วัน ${ico("down")}</button><a class="hbtn ghost" href="#/guide">คู่มือก่อนเดินทาง</a></div>
      </div>
      ${credit(hero)}
    </section>
    <section class="stats"><div class="wrap">
      <div><b>${T.days.length} วัน</b><span>${T.days.length - 1} คืน · ${esc(T.range.replace(/\s*\d{4}$/, ""))}</span></div>
      <div><b>${cities} เมือง</b><span>โอซาก้า เกียวโต นารา อุจิ</span></div>
      <div><b>${lights.length} คืนชมไฟ</b><span>รวมคืนคริสต์มาสอีฟและคริสต์มาส</span></div>
      <div><b>${meals.length} มื้อ</b><span>จัดร้านไว้ให้แล้ว</span></div>
    </div></section>

    <section class="about wrap">
      <div><p class="kicker">เกี่ยวกับทริปนี้</p><h2>${phrases("ฤดูหนาวที่คันไซ ในแบบชิลล์ๆ")}</h2></div>
      <p>เดินเล่นกับกวางที่นารา ชมพระอาทิตย์ตกบนตึกสูงอุเมดะ ไหว้พระที่เกียวโตยามพลบ จิบมัทฉะที่อุจิ และฉลองคริสต์มาสท่ามกลางแสงไฟของโอซาก้า</p>
    </section>

    <section class="wrap vsec">
      <button class="vcard" type="button" data-video aria-label="เล่นคลิปแนะนำทริป 4 นาที">
        <span class="vposter"><img src="media/trip-story.jpg" alt="" width="540" height="960" loading="lazy" decoding="async"><span class="vplay">${ico("play")}</span></span>
        <span class="vtxt"><span class="kicker">คลิปแนะนำทริป</span><b>ดูทริปนี้ใน 4 นาที</b><span class="muted">การ์ตูนพาเที่ยวโอซาก้า เกียวโต นารา · เสียงพากย์ไทย</span><span class="vbtn">${ico("play")} เล่นคลิป</span></span>
      </button>
    </section>

    <section class="wrap" id="days">
      <div class="sec-head"><h2>โปรแกรม ${T.days.length} วัน</h2><span class="muted">แตะเพื่อดูรายละเอียด</span></div>
      <div class="days2">${T.days
        .map((d) => {
          const c = cover(d),
            x = XMAS[d.iso];
          return `<a class="dcard2" href="#/day/${d.n}">
          <div class="ph"${bgStyle(c)}>${pic(c)}${x ? `<span class="badge2 xmas">${esc(x)}</span>` : ""}</div>
          <div class="bd"><span class="num" aria-hidden="true">${String(d.n).padStart(2, "0")}</span><div>
            <p class="meta">${esc(d.dateLabel || d.date)}${d.depart ? ` · ${esc(d.depart)}` : ""}</p>
            <h3>${phrases(d.title)}</h3>
            <p class="places">${(d.places || [])
              .slice(0, 4)
              .map((p) => `<span>${esc(p)}</span>`)
              .join(" <i>·</i> ")}</p>
          </div></div>
        </a>`;
        })
        .join("")}</div>
    </section>

    ${
      lights.length
        ? `<section class="lights"><div class="wrap">
      <p class="kicker">สกู๊ปพิเศษ</p><h2>${THAI_N[lights.length] || lights.length}คืนแห่งแสงไฟ</h2>
      <p class="sub">${lights.map((s) => esc(s.name)).join(" · ")}</p>
      <div class="lrow">${lights
        .map(
          (
            s,
          ) => `<a class="lcard" href="#/day/${s.day.n}"><div class="ph"${bgStyle(s.photos[0])}>${pic(s.photos[0])}</div>
        <p><b>D${s.day.n} · ${esc(XMAS[s.day.iso] ? "คืน" + XMAS[s.day.iso] : s.day.dateLabel)}</b>${esc(s.name)}</p></a>`,
        )
        .join("")}</div>
    </div></section>`
        : ""
    }

    ${
      featured.length
        ? `<section class="wrap">
      <div class="sec-head"><h2>มื้อที่รอคุณอยู่</h2><a class="more" href="#/eat">ร้านทั้งหมด ${meals.length} มื้อ ${ico("chev")}</a></div>
      <div class="meals2">${featured
        .map(
          (
            m,
          ) => `<a class="mcard" href="#/day/${m.day.n}"${bgStyle(m.photos?.[0])}>${pic(m.photos?.[0])}
        <div class="cap"><span>D${m.day.n} · ${esc(m.note)}</span><b>${esc(m.short)}</b></div></a>`,
        )
        .join("")}</div>
    </section>`
        : ""
    }

    <section class="wrap">
      <div class="sec-head"><h2>เที่ยวบิน</h2><span class="muted">Thai AirAsia X</span></div>
      <div class="duo">${T.flights
        .map((f) => {
          const p = flightParts(f);
          return `<div class="flight"><div class="dir">${esc(f.dir)} · ${esc(f.flight.replace(/\s*\(.*\)/, ""))}</div>
          ${
            p
              ? `<div class="route"><b>${esc(p.from)}</b><span class="line">${ico("plane")}</span><b>${esc(p.to)}</b></div>
          <div class="times"><span>${esc(p.dep)}</span><span>${esc(f.date)}</span><span>${esc(p.arr)}</span></div>`
              : `<p>${esc(f.route)}</p>`
          }
        </div>`;
        })
        .join("")}</div>
      <div class="sec-head"><h2>ที่พัก</h2><span class="muted">${T.days.length - 1} คืน · ${T.hotels.length} โรงแรม</span></div>
      <div class="duo">${T.hotels
        .map(
          (h) => `<div class="hotel"><div class="bd">
        <span class="chip">${esc(h.nights)}</span>
        <b style="margin-top:8px">${esc(h.name)}</b><div class="muted">${esc(h.jp)}</div>
      </div></div>`,
        )
        .join("")}</div>
      ${footer()}
    </section>`;
  }

  const WD = {
    อาทิตย์: "อา.",
    จันทร์: "จ.",
    อังคาร: "อ.",
    พุธ: "พ.",
    พฤหัส: "พฤ.",
    ศุกร์: "ศ.",
    เสาร์: "ส.",
  };
  const two = (n) => String(n).padStart(2, "0");
  function datePicker(cur) {
    const td = todayDay();
    return `<nav class="datepick" aria-label="เลือกวัน">${T.days
      .map((d) => {
        const [wd] = (d.dateLabel || "").split(" ");
        return `<a href="#/day/${d.n}" class="${d.n === cur ? "on" : ""}${td && td.n === d.n ? " today" : ""}${XMAS[d.iso] ? " xmas" : ""}"${d.n === cur ? ' aria-current="page"' : ""} aria-label="วันที่ ${d.n} · ${esc(d.dateLabel || d.date)}">
        <small>${esc(WD[wd] || "D" + d.n)}</small><b>${esc(d.date.split(" ")[0])}</b></a>`;
      })
      .join("")}</nav>`;
  }
  // "วันนี้โดยย่อ" (from option B): every stop of the day on one screen; a tap scrolls to its story card.
  const agendaKind = (s) =>
    s.kind === "light"
      ? "แสงไฟ"
      : s.kind === "meal"
        ? s.meal || "มื้ออาหาร"
        : "เที่ยว";
  function agenda(d) {
    const stops = d.stops || [];
    if (!stops.length) return "";
    let grp = null;
    const rows = stops
      .map((s) => {
        let head = "";
        if ((s.group || null) !== grp) {
          grp = s.group || null;
          if (grp)
            head = `<li class="ag-group">${esc(GROUPS[grp] || grp)}</li>`;
        }
        return `${head}<li><button type="button" data-stop="stop-${esc(s.id)}"><time>${esc(s.time)}</time><span class="nm">${esc(s.name)}</span><span class="k ${esc(s.kind)}">${esc(agendaKind(s))}</span></button></li>`;
      })
      .join("");
    const meals = stops.filter((s) => s.kind === "meal").length;
    return `<section class="agenda" aria-labelledby="agh">
      <div class="ag-head"><h2 id="agh">วันนี้โดยย่อ</h2><span>${stops.length} จุด${meals ? ` · ${meals} มื้อ` : ""}${d.depart ? ` · ${esc(d.depart)}` : ""}</span></div>
      <ol>${rows}</ol>
    </section>`;
  }
  function viewDay(n) {
    const d = T.days.find((x) => x.n === +n) || T.days[0];
    const prev = T.days.find((x) => x.n === d.n - 1),
      next = T.days.find((x) => x.n === d.n + 1);
    const c = cover(d),
      x = XMAS[d.iso];
    return `
    ${datePicker(d.n)}
    <header class="dhero"${bgStyle(c)}>
      ${pic(c, true)}
      <div class="dhero-in">
        <span class="dnum" aria-hidden="true">${two(d.n)}</span>
        <div><p class="dkick">วันที่ ${d.n} · ${esc(d.dateLabel || d.date)}${x ? ` · <b>${esc(x)}</b>` : ""}</p>
        <h1>${phrases(d.title)}</h1></div>
      </div>
      ${credit(c)}
    </header>
    <div class="dgrid">
      <div class="dmain">
        ${d.intro ? `<p class="lede dlede">${esc(d.intro)}</p>` : ""}
        <div class="ag-inline">${agenda(d)}</div>
        ${stopsHtml(d)}
      </div>
      <aside class="dside">${agenda(d).replace('id="agh"', 'id="agh2"').replace('aria-labelledby="agh"', 'aria-labelledby="agh2"')}</aside>
    </div>
    <nav class="daynav">
      ${prev ? `<a href="#/day/${prev.n}"><small>‹ ก่อนหน้า · ${two(prev.n)}</small>${esc(prev.title)}</a>` : "<span></span>"}
      ${next ? `<a class="nx" href="#/day/${next.n}"><small>ถัดไป · ${two(next.n)} ›</small>${esc(next.title)}</a>` : ""}
    </nav>${footer()}`;
  }
  function initDay() {
    $(".datepick a.on")?.scrollIntoView({ inline: "center", block: "nearest" });
    $$("[data-stop]").forEach((b) =>
      b.addEventListener("click", () => {
        const el = document.getElementById(b.dataset.stop);
        if (el)
          scrollTo({
            top:
              el.getBoundingClientRect().top +
              scrollY -
              topbar.offsetHeight -
              12,
            behavior: calm.matches ? "auto" : "smooth",
          });
      }),
    );
  }

  const GROUPS = {
    kids: "กลุ่มเด็ก · Universal Studios Japan",
    adults: "กลุ่มผู้ใหญ่ · Kobe",
  };
  const kindLabel = (s) =>
    s.kind === "light"
      ? "ไฟประดับคริสต์มาส"
      : s.kind === "meal"
        ? s.meal || "มื้ออาหาร"
        : "";
  function stopHtml(s, i) {
    const label = kindLabel(s);
    return `<article class="stop ${esc(s.kind)}" id="stop-${esc(s.id)}">
      <div class="stop-time"><span>${esc(s.time)}</span></div>
      <div class="stop-card">
        ${carousel(s.photos, s.name, i === 0)}
        <div class="stop-text">
          ${label ? `<p class="stop-kind">${esc(label)}</p>` : ""}
          <h2>${esc(s.name)}</h2>${s.jp ? `<p class="jp">${esc(s.jp)}</p>` : ""}
          ${(s.text || "")
            .split("\n")
            .filter(Boolean)
            .map((p) => `<p>${esc(p)}</p>`)
            .join("")}
          ${s.signature ? `<p class="sig"><b>เมนูเด่น</b>${esc(s.signature)}</p>` : ""}
          ${s.season ? `<p class="season">${esc(s.season)}</p>` : ""}
        </div>
      </div>
    </article>`;
  }
  // Day tip (source/day_meta.json "tip"): shown right after the stop it names, else after the last stop.
  const tipHtml = (t) =>
    `<aside class="tipq" aria-label="เคล็ดลับ"><p class="tq-k">เคล็ดลับที่ ${esc(t.place)}</p><p class="tq-t">${esc(t.text)}</p></aside>`;
  function stopsHtml(d) {
    let out = "",
      grp = null;
    const stops = d.stops || [],
      t = d.tip?.text ? d.tip : null;
    const at = t
      ? stops.findIndex(
          (s) => s.name.includes(t.place) || t.place.includes(s.name),
        )
      : -1;
    stops.forEach((s, i) => {
      if ((s.group || null) !== grp) {
        grp = s.group || null;
        if (grp) out += `<h2 class="grouphead">${esc(GROUPS[grp] || grp)}</h2>`;
      }
      out += stopHtml(s, i);
      if (t && (i === at || (at < 0 && i === stops.length - 1)))
        out += tipHtml(t);
    });
    return out ? `<div class="stops">${out}</div>` : "";
  }

  function dayBar(kind, cur) {
    const td = todayDay();
    return `<nav class="daybar" aria-label="เลือกวัน">${T.days
      .map(
        (d) =>
          `<a href="#/${kind === "go" ? "go" : "day"}/${d.n}" class="${d.n === +cur ? "on" : ""} ${td && td.n === d.n ? "today" : ""}">D${d.n} · ${esc(d.date.split(" ")[0])}</a>`,
      )
      .join("")}</nav>`;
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
  const jumpBar = (links) =>
    `<nav class="jump" aria-label="ไปยังหมวด">${links.map(([id, label]) => `<button type="button" data-jump="${esc(id)}">${esc(label)}</button>`).join("")}</nav>`;
  // Map links search by place name, so no coordinates are needed. "map" in source/day_meta.json overrides the
  // default (Japanese name + area) where Google showed a list instead of one place; each was checked by hand.
  const mapQ = (it, a) =>
    it.map ||
    [it.jp || it.name, a?.jp || (it.area || "").split(" · ")[0]]
      .filter(Boolean)
      .join(" ");
  const mapOne = (it, a) =>
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapQ(it, a))}`;
  const mapBtn2 = (it, a) =>
    `<p class="sheet-go"><a class="btn btn-sm btn-map" href="${esc(mapOne(it, a))}" target="_blank" rel="noopener">${ico("pin")} เปิดแผนที่</a></p>`;
  const pinLink = (it, a) =>
    `<a class="pin" href="${esc(mapOne(it, a))}" target="_blank" rel="noopener" aria-label="เปิด ${esc(it.name)} ใน Google Maps">${ico("pin")}</a>`;
  // Photo tiles open their full story in a bottom sheet (<dialog>), so list pages stay short.
  let sheetItems = [];
  const sheetBtn = (it, eyebrow, extra = "") =>
    `data-sheet="${sheetItems.push({ it, eyebrow, extra }) - 1}"`;
  function tile(it, eyebrow, badge = "") {
    const p = it.photos?.[0];
    return `<div class="tile-wrap"${it.day ? ` data-day="${it.day.n}"` : ""}><button type="button" class="tile" ${sheetBtn(it, eyebrow, mapBtn2(it) + (it.day ? `<p class="sheet-go"><a class="btn btn-sm" href="#/day/${it.day.n}">ดูในวันที่ ${it.day.n} ${ico("chev")}</a></p>` : ""))}>
      <span class="ph"${bgStyle(p)}>${pic(p)}${badge ? `<span class="badge2">${esc(badge)}</span>` : ""}</span>
      <span class="tb"><small>${esc(eyebrow)}</small><b>${esc(it.name)}</b></span></button>${pinLink(it)}</div>`;
  }
  const phead = (kick, title, lede) =>
    `<header class="phead"><p class="kicker">${kick}</p><h1>${phrases(title)}</h1><p class="lede">${esc(lede)}</p></header>`;
  function viewEat() {
    sheetItems = [];
    const meals = T.days.flatMap((d) =>
      (d.stops || [])
        .filter((s) => s.kind === "meal")
        .map((s) => ({ ...s, day: d })),
    );
    const star = meals.find((m) => m.name.includes("Kani Doraku"));
    const mealDays = [...new Set(meals.map((m) => m.day.n))];
    const kind = (m) => `D${m.day.n} · ${m.meal || "มื้ออาหาร"}`;
    return `${phead("กิน · 食", "ร้านอร่อยของทริปนี้", "มื้อที่จองไว้ในโปรแกรม ร้านแนะนำสำหรับมื้ออิสระ และคาเฟ่ขนมหวานตามเส้นทางที่เราไป")}
    ${jumpBar([
      ["eat-plan", "ในโปรแกรม"],
      ["eat-more", "ร้านแนะนำเพิ่ม"],
      ["eat-cafe", "คาเฟ่ & ขนม"],
    ])}
    <section id="eat-plan" class="psec"><div class="sec-head"><h2>ร้านในโปรแกรม</h2><span class="muted">${meals.length} มื้อ</span></div>
      ${
        star
          ? `<button type="button" class="feat" ${sheetBtn(star, kind(star), mapBtn2(star) + `<p class="sheet-go"><a class="btn btn-sm" href="#/day/${star.day.n}">ดูในวันที่ ${star.day.n} ${ico("chev")}</a></p>`)}>
        <span class="ph"${bgStyle(star.photos?.[0])}>${pic(star.photos?.[0])}<span class="badge2 xmas">มื้อไฮไลต์ · D${star.day.n}</span></span>
        <span class="tb"><small>มื้อส่งท้ายทริป · โดทงโบริ</small><b>Kani Doraku</b><span>ร้านปูต้นตำรับใต้ป้ายปูยักษ์ เปิดมาตั้งแต่ปี 1962 ชุดกลางวันรวมเมนูปูหลายแบบไว้ในชุดเดียว</span></span></button>`
          : ""
      }
      <div class="dayfilter" role="group" aria-label="กรองตามวัน"><button type="button" data-day-filter="" aria-pressed="true">ทุกวัน</button>${mealDays.map((n) => `<button type="button" data-day-filter="${n}" aria-pressed="false">D${n}</button>`).join("")}</div>
      <div class="tiles">${meals.map((m) => tile(m, m.signature || m.meal || "", `D${m.day.n}`)).join("")}</div></section>
    <section id="eat-more" class="psec"><div class="sec-head"><h2>ร้านแนะนำเพิ่ม</h2><span class="muted">สำหรับมื้ออิสระ</span></div>
      <div class="tiles">${(T.eatPicks || []).map((it) => tile(it, it.area)).join("")}</div></section>
    <section id="eat-cafe" class="psec"><div class="sec-head"><h2>คาเฟ่ & ขนม</h2><span class="muted">${(T.cafePicks || []).length} ร้าน</span></div>
      <div class="tiles">${(T.cafePicks || []).map((it) => tile(it, it.area)).join("")}</div></section>
    ${footer()}`;
  }
  const KINDS = { see: "เที่ยว", shop: "ช้อป" };
  // Starts at the first spot, not the viewer's location, so it reads right before the trip too.
  // Phones open this in the Google Maps app (up to 9 waypoints = 11 spots; areas have at most 8).
  // shortcut: a phone browser without the app keeps only 3 waypoints; fine while customers have the app.
  const mapAll = (a) => {
    const q = a.items.map((it) => encodeURIComponent(mapQ(it, a))),
      first = q.shift(),
      last = q.pop();
    return `https://www.google.com/maps/dir/?api=1&travelmode=walking&origin=${first}&destination=${last}${q.length ? `&waypoints=${q.slice(0, 9).join("%7C")}` : ""}`;
  };
  function viewExplore() {
    sheetItems = [];
    const areas = T.areas || [];
    return `${phead("ช้อป & เที่ยวเพิ่ม", "เสน่ห์ของแต่ละย่าน", "ร้านน่าช้อปและมุมน่าแวะเพิ่มในแต่ละย่าน เรียงตามวันที่ผ่าน มีเวลาว่างเมื่อไหร่ก็เลือกแวะได้")}
    <nav class="jump areapick" aria-label="ไปยังย่าน">${areas
      .map((a) => {
        const p = a.items[0]?.photos?.[0];
        return `<button type="button" data-jump="area-${esc(a.id)}"><span class="ph"${bgStyle(p)}>${pic(p)}</span><span><b>${esc(a.name)}</b><small>${esc(a.when)}</small></span></button>`;
      })
      .join("")}</nav>
    ${areas
      .map((a) => {
        const p = a.items[0]?.photos?.[0];
        return `<section id="area-${esc(a.id)}" class="psec">
      <div class="abanner"${bgStyle(p)}>${pic(p)}<div class="ab-in"><div><h2>${esc(a.name)}</h2><p>${esc(a.jp)} · ${a.items.length} จุดแนะนำ</p></div><span class="chip">${esc(a.when)}</span></div></div>
      <p class="lede sm">${esc(a.intro)}</p>
      <div class="rows">${a.items
        .map(
          (
            it,
          ) => `<div class="row-wrap"><button type="button" class="row-it" ${sheetBtn(it, KINDS[it.kind] || "", mapBtn2(it, a))}>
        <span class="ph"${bgStyle(it.photos?.[0])}>${pic(it.photos?.[0])}</span>
        <span class="tb"><small class="${esc(it.kind)}">${esc(KINDS[it.kind] || "")}</small><b>${esc(it.name)}</b><span>${esc(it.text)}</span></span></button>
        ${pinLink(it, a)}</div>`,
        )
        .join("")}</div>
      ${a.items.length > 1 ? `<a class="btn route-btn" href="${esc(mapAll(a))}" target="_blank" rel="noopener">${ico("pin")} ดูทุกจุดของ ${esc(a.name)} บนแผนที่</a>` : ""}
    </section>`;
      })
      .join("")}
    ${footer()}`;
  }
  function initSheets() {
    $$("[data-sheet]").forEach((b) =>
      b.addEventListener("click", () =>
        openSheet(sheetItems[+b.dataset.sheet], b),
      ),
    );
    $$("[data-day-filter]").forEach((b) =>
      b.addEventListener("click", () => {
        const n = b.dataset.dayFilter;
        $$("[data-day-filter]").forEach((x) =>
          x.setAttribute("aria-pressed", String(x === b)),
        );
        $$("#eat-plan .tile-wrap").forEach((t) => {
          t.hidden = !!n && t.dataset.day !== n;
        });
      }),
    );
  }
  const sheet = $("#sheet");
  function openSheet(x, from) {
    if (!x || !sheet) return;
    $(".sheet-body", sheet).innerHTML = card(x.it, x.eyebrow, x.extra);
    sheet._from = from;
    sheet.showModal();
    $(".sheet-body", sheet).scrollTop = 0;
    initCarousels(sheet);
  }
  sheet?.addEventListener("click", (e) => {
    if (e.target === sheet || e.target.closest("[data-close]")) sheet.close();
  });
  sheet?.addEventListener("close", () => sheet._from?.focus?.());
  sheet?.addEventListener("click", (e) => {
    if (e.target.closest(".sheet-go a")) sheet.close();
  });
  // One global listener: it does nothing on pages without a jump bar.
  function spyJump() {
    const bar = $(".jump");
    if (!bar) return;
    const btns = $$("[data-jump]");
    // 120 = the click offset (118) plus rounding; at page end the last section may never reach the top.
    const atEnd =
      innerHeight + scrollY >= document.documentElement.scrollHeight - 2;
    const on = atEnd
      ? btns.at(-1)
      : btns
          .filter(
            (b) =>
              document.getElementById(b.dataset.jump).getBoundingClientRect()
                .top <= 120,
          )
          .at(-1) || btns[0];
    if (on.getAttribute("aria-current")) return;
    btns.forEach((b) => b.removeAttribute("aria-current"));
    on.setAttribute("aria-current", "true");
    bar.scrollTo({
      left: on.offsetLeft - (bar.clientWidth - on.offsetWidth) / 2,
      behavior: "smooth",
    });
  }
  addEventListener("scroll", spyJump, { passive: true });
  function initJump() {
    spyJump();
    $$("[data-jump]").forEach((b) =>
      b.addEventListener("click", () => {
        const el = document.getElementById(b.dataset.jump);
        if (el)
          scrollTo({
            top: el.getBoundingClientRect().top + scrollY - 118,
            behavior: "smooth",
          });
      }),
    );
  }

  function howtoBlock(h) {
    if (!h) return "";
    let n = 1;
    return `<details class="acc"><summary>${esc(h.title)}</summary><div class="howto"><p>${esc(h.intro)}</p>
      <div class="row">${h.links.map((l, i) => (httpsUrl(l.url) ? `<a class="btn ${i ? "" : "btn-primary"} btn-sm" href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.label)}</a>` : "")).join("")}</div>
      ${h.groups
        .map((g) => {
          const start = n;
          n += g.steps.length;
          return `<h3>${esc(g.title)}</h3><ol start="${start}">${g.steps.map((s) => `<li>${esc(s)}</li>`).join("")}</ol>`;
        })
        .join("")}
      <h3>ข้อควรรู้</h3><ul>${h.notes.map((s) => `<li>${esc(s)}</li>`).join("")}</ul>
    </div></details>`;
  }

  // Guide accordions in three groups; titles come from Excel, so match on keywords.
  const GUIDE_GROUPS = [
    ["ก่อนเดินทาง", /อากาศ|แอป|เงิน|คริสต์มาส/],
    ["ระหว่างทริป", /ICOCA|รถไฟ|รถเมล์|rush|กลุ่ม/],
  ];
  const acc = (g) =>
    `<details class="acc"><summary>${esc(g.title)}</summary><div class="kv">${g.rows.map((r) => `<b>${esc(r.k)}</b><div>${esc(r.v)}${r.when && r.when !== "—" ? `<div class="muted">${esc(r.when)}</div>` : ""}</div>`).join("")}</div></details>`;
  const tel = (v) => (String(v).match(/\+?\d[\d-]{1,}\d/) || [""])[0];
  function viewGuide() {
    const guide = T.guide || [];
    const sos = guide.find((g) => /ฉุกเฉิน/.test(g.title));
    const rest = guide.filter((g) => g !== sos);
    const inGroup = (re) => rest.filter((g) => re.test(g.title));
    const other = rest.filter(
      (g) => !GUIDE_GROUPS.some(([, re]) => re.test(g.title)),
    );
    const checklist = `<details class="acc"><summary>✅ สิ่งที่ต้องจอง/เตรียม</summary><ul>${T.checklist.map((c) => `<li><strong>${esc(c.item)}</strong>${c.due ? ` <span class="chip">${esc(c.due)}</span>` : ""}<div class="muted">${esc(c.note)}</div></li>`).join("")}</ul></details>`;
    const big = sos ? sos.rows.filter((r) => /^\d{3}$/.test(tel(r.v))) : [];
    const small = sos ? sos.rows.filter((r) => !big.includes(r)) : [];
    return `${phead("ก่อนออกเดินทาง", "คู่มือ & ควรรู้", "เรื่องที่ควรรู้ก่อนบิน และระหว่างเที่ยว เปิดอ่านทีละหัวข้อได้")}
    <div class="tips">${(T.tipCards || []).map((c) => `<div class="tip"><span class="ic">${ico(c.icon)}</span><b>${esc(c.title)}</b><p>${esc(c.text)}</p></div>`).join("")}</div>
    <h2 class="gsec">ก่อนเดินทาง</h2>
    ${inGroup(GUIDE_GROUPS[0][1]).map(acc).join("")}${checklist}
    <h2 class="gsec">ระหว่างทริป</h2>
    ${howtoBlock(T.howto)}${inGroup(GUIDE_GROUPS[1][1]).map(acc).join("")}${other.map(acc).join("")}
    ${
      sos
        ? `<h2 class="gsec">ฉุกเฉิน</h2>
    <div class="sos"><p class="muted">โทรฟรีจากทุกเครื่อง</p>
      <div class="sos-big">${big.map((r) => `<a href="tel:${tel(r.v)}"><b>${esc(tel(r.v))}</b><span>${esc(r.k)}</span></a>`).join("")}</div>
      <ul>${small
        .map((r) => {
          const t = tel(r.v);
          return `<li><b>${esc(r.k)}</b><span>${t ? esc(r.v).replace(esc(t), `<a href="tel:${t.replace(/-/g, "")}">${esc(t)}</a>`) : esc(r.v)}</span></li>`;
        })
        .join("")}</ul>
    </div>`
        : ""
    }
    <h2 class="gsec">แชร์ให้ทุกคน</h2>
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
      try {
        if (navigator.share)
          await navigator.share({ title: "Osaka 2026", url });
        else {
          await navigator.clipboard.writeText(url);
          $("#shareMsg").textContent = "คัดลอกลิงก์แล้ว";
        }
      } catch {
        /* cancelled */
      }
    });
    if (deferredInstall) {
      const b = $("#installBtn");
      b.hidden = false;
      b.addEventListener("click", () => deferredInstall.prompt());
    }
  }
  let deferredInstall = null;
  addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferredInstall = e;
  });

  const footer =
    () => `<footer class="foot"><div class="foot-brand"><span class="brand-logo"><img class="logo-light" src="icons/cheer-logo.webp" alt="" width="240" height="179" loading="lazy"><img class="logo-dark" src="icons/cheer-logo-dark.webp" alt="" width="240" height="179" loading="lazy"></span><b>CHEER Holidays</b></div>
    <p>โปรแกรมอาจปรับตามสภาพอากาศและเวลาเปิดจริง</p></footer>`;

  /* ---------- TRAVEL MODE ---------- */
  function viewGoIndex() {
    const td = todayDay();
    return `<h1>🚆 โหมดเดินทาง</h1>
    <p class="muted">เลือกวัน แล้วดูทีละ step: เดินหรือนั่งอะไร สายไหน ขึ้น-ลงที่ไหน ทางออกไหน พร้อมปุ่มเปิด Google Maps</p>
    <div class="grid">${T.days
      .map((d) => {
        const parts = d.tabs[0].parts;
        return `<a class="daycard" href="#/go/${d.n}"><div class="body"><div class="dn">${esc(dayLabel(d))}${td && td.n === d.n ? " · <span class='chip solid'>วันนี้</span>" : ""}</div>
      <strong>${esc(d.goTitle || d.title)}</strong><div class="hl">${parts.length} จุดหมาย · ${d.tabs[0].parts.reduce((a, p) => a + p.steps.length, 0)} step · ${esc(d.fare || "")}</div></div></a>`;
      })
      .join("")}</div>${footer()}`;
  }

  function stepHtml(s) {
    const rows = [
      ["สาย/ขบวน", s.line],
      ["ขึ้นที่", s.board],
      ["เปลี่ยน", s.transfer],
      ["ลงที่/Exit", s.exit],
      ["เดินต่อ", s.walk],
    ].filter((r) => r[1]);
    const badge =
      s.group === "เด็ก (USJ)"
        ? `<span class="badge kids">🎢 กลุ่มเด็ก USJ</span>`
        : s.group === "ผู้ใหญ่ (Kobe)"
          ? `<span class="badge adults">🥩 กลุ่มผู้ใหญ่ Kobe</span>`
          : "";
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
    const td = todayDay(),
      isToday = td && td.n === d.n;
    const nowMin = params.get("now") ? mins(params.get("now")) : nowJst().min;
    let openIdx = 0;
    if (isToday)
      tab.parts.forEach((p, i) => {
        if (mins(p.start) <= nowMin) openIdx = i;
      });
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
    ${tab.parts
      .map(
        (p, i) => `
      <details class="part" id="part${i}" ${i === openIdx ? "open" : ""}>
        <summary><span class="pn">${i + 1}</span>
          <span class="ptitle">${esc(p.from)} → ${esc(p.to)}<small>${esc(p.start)} · ${p.steps.length} step${p.totalMin ? ` · ~${p.totalMin} นาที` : ""}${p.yen ? ` · ${yen(p.yen)}/คน` : ""}</small></span>
          <span class="caret">›</span></summary>
        <div class="steps">${p.steps.map(stepHtml).join("")}</div>
      </details>`,
      )
      .join("")}
    <div class="muted" style="margin-top:10px">รวมค่ารถ/คน (ผู้ใหญ่ ICOCA): ${yen(tab.yen) || "—"}</div>
    ${footer()}`;
  }
  function initGoDay(n) {
    const sel = $("#partSel");
    sel?.addEventListener("change", () => {
      const el = $("#part" + sel.value);
      if (!el) return;
      el.open = true;
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    });
    $$("details.part").forEach((el, i) =>
      el.addEventListener("toggle", () => {
        if (el.open && sel) sel.value = i;
      }),
    );
    $("#openAll")?.addEventListener("click", () =>
      $$("details.part").forEach((e) => (e.open = true)),
    );
    $("#closeAll")?.addEventListener("click", () =>
      $$("details.part").forEach((e) => (e.open = false)),
    );
    $$(".tabs button[data-tab]").forEach((b) =>
      b.addEventListener("click", () => {
        location.hash = `#/go/${n}/${b.dataset.tab}`;
      }),
    );
    $(".daybar a.on")?.scrollIntoView({ inline: "center", block: "nearest" });
  }

  /* ---------- router ---------- */
  function render() {
    if (!T) return;
    if (sheet?.open) sheet.close();
    const r = route(),
      main = $("#main");
    const travel = r.name === "go";
    document.body.classList.toggle("travel", travel);
    store.set("osaka26-mode", travel ? "go" : "ov");
    let tab = "home";
    switch (r.name) {
      case "go":
        main.innerHTML = r.a ? viewGoDay(r.a, r.b) : viewGoIndex();
        if (r.a) initGoDay(r.a);
        break;
      case "day":
        main.innerHTML = viewDay(r.a || 1);
        initDay();
        tab = "day";
        break;
      case "eat":
        main.innerHTML = viewEat();
        initJump();
        initSheets();
        tab = "eat";
        break;
      case "explore":
        main.innerHTML = viewExplore();
        initJump();
        initSheets();
        tab = "explore";
        break;
      case "guide":
        main.innerHTML = viewGuide();
        initGuide();
        tab = "guide";
        break;
      default:
        main.innerHTML = viewHome();
        initHome();
    }
    document.body.classList.toggle("home", tab === "home" && !travel);
    document.body.classList.toggle("dayview", tab === "day");
    // list pages route their tab clicks through "#/eat/<key>" / "#/explore/<key>"
    $$("#tabbar a").forEach((a) =>
      a.classList.toggle("on", a.dataset.tab === tab),
    );
    initCarousels(main);
    if (!(travel && r.a)) scrollTo(0, 0);
    document.title = travel
      ? "เดินทาง · Osaka 2026"
      : "Osaka 2026 · Osaka Kyoto Nara Uji";
    renderFab(travel);
    onHomeScroll();
  }
  // Home: the top bar floats clear over the hero photo, then turns solid once the photo scrolls away.
  const topbar = $(".topbar");
  function onHomeScroll() {
    const h = $(".hero2");
    topbar.classList.toggle(
      "over",
      !!h &&
        document.body.classList.contains("home") &&
        h.getBoundingClientRect().bottom > topbar.offsetHeight,
    );
  }
  addEventListener("scroll", onHomeScroll, { passive: true });
  // The video loads only on tap (preload=none, src set here), so visitors on mobile data don't pay for it unasked.
  function openVideo() {
    const d = document.createElement("dialog");
    d.className = "vsheet";
    d.innerHTML = `<button class="sheet-x" type="button" aria-label="ปิด">×</button><video controls playsinline preload="none" poster="media/trip-story.jpg"></video>`;
    const v = d.querySelector("video");
    d.querySelector(".sheet-x").addEventListener("click", () => d.close());
    d.addEventListener("click", (e) => {
      if (e.target === d) d.close();
    });
    d.addEventListener("close", () => {
      v.pause();
      v.removeAttribute("src");
      v.load();
      d.remove();
    });
    document.body.appendChild(d);
    v.src = "media/trip-story.mp4";
    d.showModal();
    v.play().catch(() => {});
  }
  function initHome() {
    $$("[data-video]").forEach((b) => b.addEventListener("click", openVideo));
    $$("[data-to]").forEach((b) =>
      b.addEventListener("click", () => {
        const el = document.getElementById(b.dataset.to);
        if (el)
          scrollTo({
            top:
              el.getBoundingClientRect().top +
              scrollY -
              topbar.offsetHeight -
              8,
            behavior: calm.matches ? "auto" : "smooth",
          });
      }),
    );
  }
  function renderFab(travel) {
    $("#fab")?.remove();
    const td = todayDay();
    if (!td) return;
    const a = document.createElement("a");
    a.id = "fab";
    a.className = "btn btn-primary fab";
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
      if (
        !location.hash &&
        store.get("osaka26-mode") === "go" &&
        !params.has("today")
      )
        location.hash = "#/go";
      render();
    })
    .catch(() => {
      $("#main").innerHTML =
        `<p class="loading">โหลดข้อมูลไม่สำเร็จ ลองรีเฟรชหน้านี้อีกครั้ง</p>`;
    });

  // ?sw turns the offline cache on for a localhost test (it is https-only otherwise).
  if (
    "serviceWorker" in navigator &&
    (location.protocol === "https:" || params.has("sw"))
  ) {
    // A returning visitor first sees the cached old version; when the new worker takes over, reload once to show
    // the new site. First visits have no controller yet, so they never reload.
    const hadController = !!navigator.serviceWorker.controller;
    let reloaded = false;
    navigator.serviceWorker.addEventListener("controllerchange", () => {
      if (hadController && !reloaded) {
        reloaded = true;
        location.reload();
      }
    });
    navigator.serviceWorker.register("sw.js").catch(() => {});
  }
})();
