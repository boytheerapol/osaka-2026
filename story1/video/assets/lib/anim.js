// Shared scene builder: draws one scene from scenes.js with art.js as separate layers,
// then adds the standard moves to the scene's paused timeline. Each scene file adds its own gags after it.
// Everything is a function of timeline time (no callbacks, no randomness without a seed).
window.buildScene = function (id, idx, tl) {
  const A = window.ART, s = window.SCENES[idx], a = s.art;
  const vo = (window.VO[idx + 1] || {}).dur || 0, T = window.sceneTimes(s, vo);
  const prev = window.SCENES[idx - 1];
  let seed = (idx + 1) * 7919;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  // ---------- layers ----------
  let h = `<g id="${id}-stage"><g id="${id}-cam"><g>` + A.sky(a.bg, id) + (a.ground ? A.ground(a.ground) : '');
  if (a.credits) h += A.credits();
  if (a.speed) h += `<g id="${id}-speed">${A.speed()}</g>`;
  (a.props || []).forEach(([n, x, y, sc], j) => { h += `<g id="${id}-prop${j}">${A.P[n](x, y, sc)}</g>`; });
  const cast = A.CAST[a.cast] || [];
  cast.forEach(([x, y, sc, i], j) => { h += `<g id="${id}-p${j}">${A.person(x, y, sc, i, a.cast === 'run')}</g>`; });
  if (a.shika) h += `<g id="${id}-shika">${A.shika(...a.shika)}</g>`;
  h += `</g>`;
  if (a.stampbook !== undefined) h += `<g id="${id}-book"><g transform="translate(0 85)">${A.stampbook()}</g></g>`;
  h += `</g>`;
  if (a.banner) h += `<g id="${id}-banner"><g transform="translate(180 150) scale(.8) translate(-180 -150)">${A.banner(a.banner)}</g></g>`;
  const left = a.shika && a.shika[0] > 180, [sx, sy] = a.sfxAt || [left ? 100 : 260, a.banner ? 262 : 210];
  if (a.sfx) h += `<g id="${id}-sfx">${A.txt(sx, sy, a.sfx, 30, '#fff', left ? -10 : 8)}</g>`;
  h += `</g>`;
  // Real-photo polaroid cards over the dimmed scene.
  (s.photos || []).forEach((pid, j) => {
    const ph = window.PHOTOS[pid], tilt = j % 2 ? 4 : -4, src = 'assets/photos/' + ph.src.split('/').pop();
    h += `<g id="${id}-card${j}" opacity="0"><rect width="360" height="640" fill="#1b1530" opacity=".45"/>` +
      [[40, 70], [320, 110], [30, 470], [330, 430]].map(([x, y]) => A.g(x, y, 1, A.paint(A.p('M0 -12 L3 -3 L12 0 L3 3 L0 12 L-3 3 L-12 0 L-3 -3Z'), '#ffe14d'))).join('') +
      `<g id="${id}-pic${j}"><g transform="translate(180 255) scale(.88) rotate(${tilt})">` + A.paint(A.r(-156, -130, 312, 272, 6), '#fffdf7') +
      `<clipPath id="${id}-clip${j}"><rect x="-144" y="-118" width="288" height="192"/></clipPath><image href="${src}" x="-144" y="-118" width="288" height="192" preserveAspectRatio="xMidYMid slice" clip-path="url(#${id}-clip${j})"/>` +
      `<rect x="-144" y="-118" width="288" height="192" fill="none" stroke="${A.K}" stroke-width="2"/>` +
      `<text x="0" y="112" text-anchor="middle" font-family="Mali, sans-serif" font-size="${ph.place.length > 22 ? 15 : 19}" font-weight="700" fill="${A.K}">${A.esc(ph.place)}</text>` +
      A.paint(A.r(-40, -146, 80, 26, 3), '#ffe9a0', 'opacity=".9"') + `</g></g>` +
      `<g id="${id}-real${j}">${A.txt(tilt < 0 ? 240 : 120, 112, 'ほんもの!', 26, '#fff', tilt < 0 ? 8 : -8)}</g></g>`;
  });
  if (a.stamp) h += `<g id="${id}-stampwrap" opacity="0"><g id="${id}-stamp"><g transform="translate(180 300) scale(2) translate(-300 -66)">${A.stamp(a.stamp)}</g></g></g>`;
  document.getElementById(id + '-art').innerHTML = h;
  const $ = n => document.getElementById(`${id}-${n}`);

  // ---------- standard moves ----------
  tl.fromTo($('cam'), { scale: 1 }, { scale: 1.03, svgOrigin: '180 420', duration: s.d, ease: 'sine.inOut' }, 0);
  // A new day whips in from the right.
  if (idx > 0 && prev && prev.day !== s.day) tl.fromTo($('stage'), { x: 360 }, { x: 0, duration: 0.32, ease: 'power3.out' }, 0);
  const hook = idx === 0;   // frame 0 is the thumbnail: the first scene starts fully drawn
  (a.props || []).forEach(([n, x, y], j) => {
    if (!hook) tl.fromTo($('prop' + j), { y: -50, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4, ease: 'back.out(1.6)' }, 0.05 + j * 0.09);
  });
  cast.forEach(([x, y, sc], j) => {
    const foot = `${x} ${y + 30 * sc}`, t0 = 0.3 + j * 0.08 + rnd() * 0.06;
    if (!hook) tl.fromTo($('p' + j), { scale: 0 }, { scale: 1, svgOrigin: foot, duration: 0.36, ease: 'back.out(2)' }, t0);
    const per = 0.55 + rnd() * 0.25;   // idle breath, never in unison
    tl.to($('p' + j), { scaleY: 0.985, svgOrigin: foot, duration: per, ease: 'sine.inOut', yoyo: true, repeat: Math.max(1, Math.floor((s.d - t0 - 0.5) / per) - 1) }, t0 + 0.4);
  });
  if (a.shika) {
    const [x, y, sc] = a.shika, foot = `${x} ${y + 46 * sc}`, sh = $('shika');
    if (!hook) tl.fromTo(sh, { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 0.28, ease: 'back.out(2)' }, T.enter);
    tl.to(sh, { scaleY: 0.88, scaleX: 1.08, svgOrigin: foot, duration: 0.1, ease: 'power2.out' }, T.enter + 0.28)
      .to(sh, { scaleY: 1.06, scaleX: 0.96, svgOrigin: foot, duration: 0.12, ease: 'power2.out' })
      .to(sh, { scaleY: 1, scaleX: 1, svgOrigin: foot, duration: 0.22, ease: 'back.out(3)' });
    // Blinks at seeded moments; the mouth flaps with the real voice.
    const blink = sh.querySelector('.blink'), talk = sh.querySelector('.talk');
    for (let t = 1.6 + rnd(); t < s.d - 0.3; t += 2.5 + rnd() * 1.5) { tl.set(blink, { opacity: 1 }, t); tl.set(blink, { opacity: 0 }, t + 0.1); }
    ((window.VO[idx + 1] || {}).talk || []).forEach(([t, o]) => tl.set(talk, { opacity: o }, T.VO + t));
  }
  if (a.stampbook !== undefined) tl.fromTo($('book'), { y: -40, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4, ease: 'back.out(1.6)' }, 1.0);
  if (a.banner && !hook) tl.fromTo($('banner'), { scale: 2.2, opacity: 0 }, { scale: 1, opacity: 1, svgOrigin: '180 150', duration: 0.25, ease: 'power4.in' }, T.banner);
  if (a.sfx && T.sfx != null) {
    tl.fromTo($('sfx'), { scale: 0, rotation: -20 }, { scale: 1, rotation: 0, svgOrigin: `${sx} ${sy}`, duration: 0.3, ease: 'back.out(3)' }, T.sfx)
      .to($('sfx'), { opacity: 0, duration: 0.2 }, T.sfx + 1.6);
  } else if (a.sfx) tl.set($('sfx'), { opacity: 0 }, 0);
  T.cards.forEach((t, j) => {
    const out = j % 2 ? -420 : 420;
    tl.fromTo($('card' + j), { opacity: 0 }, { opacity: 1, duration: 0.15 }, t)
      .fromTo($('pic' + j), { y: -140, rotation: 8 }, { y: 0, rotation: 0, transformOrigin: '50% 50%', duration: 0.45, ease: 'back.out(1.8)' }, t)
      .fromTo($('real' + j), { scale: 0 }, { scale: 1, transformOrigin: '50% 50%', duration: 0.25, ease: 'back.out(3)' }, t + 0.35)
      .to($('pic' + j), { x: out, rotation: out > 0 ? 18 : -18, transformOrigin: '50% 50%', duration: 0.27, ease: 'power2.in' }, t + T.CARD - 0.3)
      .to($('card' + j), { opacity: 0, duration: 0.15 }, t + T.CARD - 0.15);
  });
  if (a.stamp) {
    tl.set($('stampwrap'), { opacity: 1 }, T.stamp)
      .fromTo($('stamp'), { scale: 1.25, rotation: -12 }, { scale: 1, rotation: 0, svgOrigin: '180 300', duration: 0.2, ease: 'power4.in' }, T.stamp)
      .fromTo($('stage'), { x: 0 }, { x: 3, duration: 0.04, yoyo: true, repeat: 3, ease: 'none' }, T.stamp + 0.2);
  }
  const sign = $('sign');
  if (sign) {
    tl.fromTo(sign, { y: -24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4, ease: 'back.out(1.6)' }, hook ? 0.6 : 0.35);
    if (T.cards.length) tl.to(sign, { opacity: 0, duration: 0.12 }, T.cards[0]).to(sign, { opacity: 1, duration: 0.2 }, T.cards[T.cards.length - 1] + T.CARD);
  }
  return { s, T, $, rnd };
};
