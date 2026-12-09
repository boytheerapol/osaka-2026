// Story1 art kit: flat pastel mascot drawings with thick dark outlines, after the reference clip's line style.
// drawScene(art, id) -> one 360x640 (9:16) SVG string. Every part is a function so the video can reuse it.
(function () {
const K = '#2a2622', W = 'stroke="' + K + '" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"';
const c = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}"/>`;
const e = (x, y, rx, ry, a) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}"${a ? ` transform="rotate(${a} ${x} ${y})"` : ''}/>`;
const r = (x, y, w, h, rr = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rr}"/>`;
const p = d => `<path d="${d}"/>`;
const g = (x, y, s, inner, rot = 0) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">${inner}</g>`;
const paint = (shape, fill, extra = '') => shape.replace('/>', ` fill="${fill}" ${W} ${extra}/>`);
const flat = (shape, fill) => shape.replace('/>', ` fill="${fill}"/>`);
// Union of shapes with one outer outline (clouds, trees, blobs): fat dark pass, then fills on top.
const merged = (shapes, fill) => shapes.map(s => s.replace('/>', ` fill="${K}" stroke="${K}" stroke-width="8"/>`)).join('') + shapes.map(s => flat(s, fill)).join('');
const txt = (x, y, t, size, fill = '#fff', rot = 0, font = 'Mochiy Pop One, Mali, sans-serif') =>
  `<text x="${x}" y="${y}" font-family="${font}" font-size="${size}" font-weight="700" text-anchor="middle" fill="${fill}" stroke="${K}" stroke-width="6" paint-order="stroke" stroke-linejoin="round" transform="rotate(${rot} ${x} ${y})">${t}</text>`;

// ---------- sky and ground ----------
const SKY = { day: ['#6ec6f0', '#d3f0fb'], dusk: ['#ee7f58', '#ffd99a'], night: ['#1b2252', '#3d3f88'], xmas: ['#142048', '#2f3f7c'], home: ['#fff0d2', '#ffe1ad'] };
function sky(kind, id) {
  const [a, b] = SKY[kind];
  let s = `<defs><linearGradient id="sk${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="360" height="640" fill="url(#sk${id})"/>`;
  if (kind === 'day') s += cloud(70, 90, 1) + cloud(280, 150, 0.8);
  if (kind === 'dusk') s += paint(c(290, 380, 46), '#ffb347') + cloud(80, 110, 0.8);
  if (kind === 'night' || kind === 'xmas') for (let i = 0, q = 7; i < 26; i++) { q = q * 16807 % 2147483647; s += flat(c(q % 360, (q >> 8) % 330, 1.6), '#fff8d0'); }
  if (kind === 'xmas') for (let i = 0, q = 3; i < 40; i++) { q = q * 16807 % 2147483647; s += flat(c(q % 360, (q >> 9) % 640, 2.6), '#ffffff'); }
  if (kind === 'home') s += paint(r(220, 90, 110, 120, 6), '#bfe6f7') + flat(r(272, 90, 6, 120), K) + flat(r(220, 147, 110, 6), K);
  return s;
}
const cloud = (x, y, s) => g(x, y, s, merged([c(-26, 6, 18), c(0, -6, 24), c(26, 6, 18), e(0, 12, 44, 12)], '#ffffff'));
const tree = (x, y, s) => g(x, y, s, paint(r(-7, -10, 14, 40, 3), '#a0673a') + merged([c(-20, -30, 26), c(18, -34, 28), c(0, -60, 28)], '#6cc46a'));
function ground(kind) {
  const band = (y, fill, top) => paint(p(`M-10 ${y} Q180 ${y - 26} 370 ${y} V650 H-10Z`), fill) + (top || '');
  switch (kind) {
    case 'grass': return band(520, '#8fd56a') + flat(p('M150 640 Q170 560 190 520 Q205 560 230 640Z'), '#e9d9a6');
    case 'street': return paint(r(-10, 530, 380, 120), '#cfc8bf') + paint(r(-10, 520, 380, 14), '#eee7dc');
    case 'temple': return paint(r(-10, 540, 380, 110), '#e3d3ad');
    case 'stone': return paint(r(-10, 535, 380, 115), '#d8cfc0') + [40, 120, 200, 280].map(x => flat(r(x, 560, 60, 22, 6), '#c4b9a6')).join('');
    case 'hill': return band(470, '#7ccf73');
    case 'pond': return paint(r(-10, 430, 380, 110), '#7fc4e6') + band(545, '#8fd56a');
    case 'split': return paint(r(-10, 530, 380, 120), '#cfc8bf') + flat(r(0, 0, 178, 640), '#ff9ec7') .replace('fill', 'opacity=".18" fill') + flat(r(182, 0, 178, 640), '#7fb2ff').replace('fill', 'opacity=".18" fill') + p('M180 0 L172 160 L188 320 L172 480 L180 640').replace('/>', ` fill="none" stroke="#fff" stroke-width="7"/>`);
    case 'floor': return paint(r(-10, 520, 380, 130), '#d49a61') + [560, 600].map(y => flat(r(0, y, 360, 3), '#a8713f')).join('');
  }
  return '';
}

// ---------- the Travel Party ----------
// Young Trio: bright hoodies with a hood ring. Grown-ups: coats and scarves. Women carry hair or a bow.
const PARTY = [
  { young: 1, col: '#5aa9ff', hat: 'beanie' }, { young: 1, col: '#5fd39a', hat: 'phones' }, { young: 1, col: '#ff8fc0', woman: 1, hat: 'bow' },
  { col: '#c9b79c', scarf: '#e24c4b', glasses: 1 }, { col: '#8f9bb3', scarf: '#2f4b8f', camera: 1 },
  { col: '#d8b48a', scarf: '#f2b632', woman: 1 }, { col: '#b9a3c9', scarf: '#8a4fb8', woman: 1, glasses: 1 }];
function person(x, y, s, i, run) {
  const o = PARTY[i];
  let b = '';
  if (o.woman && !o.young) b += paint(c(0, -40, 11), '#4a3426');          // hair bun
  b += paint(e(0, 0, 25, 29), o.col);                                     // body (hoodie or coat)
  if (o.young) b += paint(c(0, -6, 19), o.col);                           // hood ring
  b += paint(c(0, -6, 15), '#fffaf3');                                    // face
  if (o.woman && !o.young) b += flat(p('M-15 -8 Q-14 -22 0 -22 Q14 -22 15 -8 Q8 -16 0 -16 Q-8 -16 -15 -8Z'), '#4a3426');
  b += flat(c(-5, -8, 2.4), K) + flat(c(5, -8, 2.4), K) + p('M-4 -1 Q0 3 4 -1').replace('/>', ` fill="none" ${W} stroke-width="2.5"/>`);
  b += flat(c(-9, -2, 2.6), '#ff9a9a') + flat(c(9, -2, 2.6), '#ff9a9a');
  if (o.scarf) b += paint(r(-17, 8, 34, 9, 4), o.scarf) + paint(r(6, 12, 8, 16, 3), o.scarf);
  if (o.glasses) b += `<g fill="none" ${W} stroke-width="2">${c(-5, -8, 5)}${c(5, -8, 5)}</g>`;
  if (o.camera) b += paint(r(-9, 14, 18, 12, 2), '#444') + flat(c(0, 20, 3.5), '#9fd3ff');
  if (o.hat === 'beanie') b += paint(p('M-17 -14 Q0 -40 17 -14Z'), '#ffd23f') + paint(c(0, -34, 5), '#fff');
  if (o.hat === 'phones') b += p('M-17 -8 Q0 -40 17 -8').replace('/>', ` fill="none" ${W}/>`) + paint(r(-21, -12, 7, 12, 3), '#333') + paint(r(14, -12, 7, 12, 3), '#333');
  if (o.hat === 'bow') b += paint(p('M0 -22 L-12 -30 L-12 -16Z'), '#ff4f8b') + paint(p('M0 -22 L12 -30 L12 -16Z'), '#ff4f8b');
  b += paint(e(-10, 28, 8, 5), K) + paint(e(10, 28, 8, 5), K);            // feet
  return g(x, y, s, b, run ? -12 : 0);
}
const CAST = {
  all: [[50, 480, 0.95], [120, 490, 0.95], [190, 480, 0.95], [255, 560, 0.95], [325, 560, 0.95], [55, 575, 0.95], [130, 585, 0.95]].map((q, i) => [...q, i]),
  mix: [[40, 580, 0.8, 0], [92, 590, 0.8, 3], [268, 590, 0.8, 2], [320, 580, 0.8, 5]],
  two: [[50, 580, 0.85, 1], [315, 580, 0.85, 6]],
  young: [[205, 575, 0.8, 0], [255, 585, 0.8, 1], [305, 575, 0.8, 2]],
  one: [[300, 580, 0.85, 2]],
  split: [[35, 585, 0.7, 0], [85, 595, 0.7, 1], [135, 585, 0.7, 2], [212, 585, 0.65, 3], [252, 595, 0.65, 4], [292, 585, 0.65, 5], [332, 595, 0.65, 6]],
  split2: [[30, 590, 0.65, 3], [70, 600, 0.65, 4], [110, 590, 0.65, 5], [150, 600, 0.65, 6], [225, 590, 0.7, 0], [275, 600, 0.7, 1], [325, 590, 0.7, 2]],
  run: [[84, 600, 0.75, 0], [128, 575, 0.7, 1], [285, 590, 0.75, 2], [318, 565, 0.65, 3], [250, 615, 0.7, 4], [170, 615, 0.7, 5], [62, 560, 0.6, 6]]
};

// ---------- Shika, the Guide Deer ----------
const TAN = '#eaa863', PINK = '#ff9fb0';
function shika(x, y, s, pose = 'stand', mini) {
  let b = '';
  const armUp = pose === 'wave' || pose === 'show' || pose === 'greedy';
  if (!mini) b += `<g fill="none" stroke="#8a5a2b" stroke-width="5" stroke-linecap="round">${p('M-10 -50 L-16 -68 M-14 -60 L-24 -64')}${p('M10 -50 L16 -68 M14 -60 L24 -64')}</g>`;
  b += paint(e(-26, -44, 12, 6, -30), TAN) + paint(e(26, -44, 12, 6, 30), TAN) + flat(e(-26, -44, 7, 3, -30), PINK) + flat(e(26, -44, 7, 3, 30), PINK);
  b += merged([e(0, 14, 28, 24), c(0, -26, 26)], TAN);
  b += flat(e(0, 18, 16, 14), '#fff4e4') + flat(c(-18, 6, 3), '#fff') + flat(c(20, 12, 3), '#fff') + flat(c(-14, 20, 2.5), '#fff');
  b += [-16, -6, 6, 16].map((lx, i) => paint(r(lx - 4, 32, 9, pose === 'run' && i % 2 ? 8 : 14, 4), '#b77a3e')).join('');
  b += paint(e(0, -14, 14, 10), '#fff4e4') + flat(e(0, -18, 4, 3), K);
  const eyes = pose === 'dizzy' ? `<g fill="none" ${W} stroke-width="2.5">${p('M-14 -30 a4 4 0 1 1 4 4')}${p('M14 -30 a4 4 0 1 0 -4 4')}</g>`
    : pose === 'bow' ? `<g fill="none" ${W} stroke-width="3">${p('M-15 -30 Q-10 -26 -5 -30')}${p('M5 -30 Q10 -26 15 -30')}</g>`
    : flat(c(-10, -30, 5.5), K) + flat(c(10, -30, 5.5), K) + flat(c(-8.5, -32, 1.8), '#fff') + flat(c(11.5, -32, 1.8), '#fff');
  b += eyes + flat(c(-18, -18, 4), '#ff8f9f') + flat(c(18, -18, 4), '#ff8f9f');
  b += `<g class="blink" opacity="0">${flat(c(-10, -30, 6.5), TAN)}${flat(c(10, -30, 6.5), TAN)}<g fill="none" ${W} stroke-width="2.5">${p('M-15 -29 Q-10 -26 -5 -29')}${p('M5 -29 Q10 -26 15 -29')}</g></g>`;
  const open = pose === 'shock' || pose === 'caught' || pose === 'wave' || pose === 'run';
  b += open ? paint(e(0, -8, 4, 5), '#c0392b') : (pose === 'eat' || pose === 'jiggle') ? paint(e(-9, -10, 7, 6), TAN) + paint(e(9, -10, 7, 6), TAN) : p('M-4 -9 Q0 -5 4 -9').replace('/>', ` fill="none" ${W} stroke-width="2.5"/>`);
  b += `<g class="talk" opacity="0">${flat(e(0, -9, 9, 6), '#fff4e4')}${paint(e(0, -8, 5, 5.5), '#c0392b')}</g>`;
  if (pose === 'sad') b += paint(e(-11, -22, 2.5, 4), '#7fd0ff') + p('M-4 -6 Q0 -10 4 -6').replace('/>', ` fill="none" ${W} stroke-width="2.5"/>`);
  b += armUp ? paint(e(-30, -6, 7, 13, 30), TAN) + paint(e(32, -16, 7, 13, -150), TAN) : paint(e(-27, 10, 7, 11, 20), TAN) + paint(e(27, 10, 7, 11, -20), TAN);
  if (pose === 'santa') b += paint(p('M-26 -44 Q0 -78 26 -44Z'), '#e53935') + paint(c(30, -64, 7), '#fff') + paint(r(-28, -48, 56, 10, 5), '#fff');
  if (pose === 'samurai') b += paint(p('M-30 -38 Q0 -74 30 -38Z'), '#3b3b4f') + `<path d="M0 -54 L-26 -86 M0 -54 L26 -86" fill="none" stroke="#e6b422" stroke-width="7" stroke-linecap="round"/>` + paint(r(-34, -42, 68, 8, 3), '#c62828');
  if (pose === 'mustache') b += paint(e(-7, -6, 8, 4, -10), '#7cb342') + paint(e(7, -6, 8, 4, 10), '#7cb342');
  if (pose === 'shock' || pose === 'run' || pose === 'caught') b += paint(p('M34 -50 q6 10 0 14 q-6 -4 0 -14Z'), '#9fe0ff');
  if (pose === 'caught') b += txt(0, -88, '!', 34, '#ffd23f', 0) + paint(r(30, -2, 6, 34, 2), '#bbb') + paint(e(33, -8, 10, 7), '#9b3d2e');
  if (pose === 'greedy') b += [-44, 0, 44].map(lx => paint(r(lx - 3, -64, 6, 24, 3), '#c49a6c') + paint(e(lx, -66, 9, 6), '#c49a6c')).join('');
  if (pose === 'skewers') b += [-36, 36].map(lx => paint(r(lx - 2, -40, 4, 44, 2), '#d9b77e') + [-34, -24].map(yy => paint(c(lx, yy, 6), '#e57b3b')).join('')).join('');
  if (pose === 'show') b += paint(c(40, -40, 14), '#c8823e') + txt(40, -35, '10', 12, '#fff', 0);
  if (pose === 'eat') b += paint(r(18, 0, 26, 9, 4), '#f6d27a');
  if (pose === 'jiggle' || pose === 'dizzy') b += `<g fill="none" ${W} stroke-width="3">${p('M-44 -20 q-6 8 0 16')}${p('M44 -20 q6 8 0 16')}</g>`;
  return g(x, y, s, b, pose === 'bow' ? 22 : pose === 'run' ? -14 : pose === 'jiggle' ? -6 : 0);
}

// ---------- props: landmarks, food, things ----------
const P = {
  tree,
  plane: (x, y, s) => g(x, y, s, paint(e(0, 0, 70, 16), '#fff') + paint(p('M-10 0 L-40 34 L-20 34 L20 0Z'), '#e53935') + paint(p('M-58 -4 L-72 -30 L-56 -30 L-44 -8Z'), '#e53935') + [-30, -14, 2, 18, 34].map(wx => flat(c(wx, -4, 3.5), '#5aa9ff')).join(''), -12),
  bus: (x, y, s) => g(x, y, s, paint(r(-70, -40, 140, 70, 14), '#7ec8e3') + [-52, -18, 16].map(wx => paint(r(wx, -28, 28, 22, 4), '#e8f7ff')).join('') + paint(r(46, -28, 18, 40, 4), '#e8f7ff') + paint(c(-40, 32, 12), '#444') + paint(c(40, 32, 12), '#444')),
  ramen: (x, y, s) => g(x, y, s, `<g fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round">${p('M-14 -40 q8 -10 0 -20 q-8 -10 0 -20')}${p('M14 -40 q8 -10 0 -20')}</g>` + paint(p('M-48 -20 H48 Q44 30 0 32 Q-44 30 -48 -20Z'), '#d9534f') + paint(e(0, -20, 48, 10), '#f3c56b') + flat(p('M-30 -22 q10 -6 20 0 q10 6 20 0 q10 -6 20 0'), 'none').replace('fill="none"', `fill="none" ${W} stroke-width="2.5"`)),
  deer: (x, y, s) => shika(x, y, s, 'bow', 1),
  buddha: (x, y, s) => g(x, y, s, paint(c(0, -40, 120), '#f7d36b') + merged([e(0, 80, 110, 90), c(0, -60, 62)], '#a8834e') + [-24, -8, 8, 24, -16, 0, 16].map((bx, i) => flat(c(bx, i < 4 ? -100 : -86, 6), '#7a5a30')).join('') + `<g fill="none" ${W} stroke-width="3">${p('M-24 -56 q8 6 16 0')}${p('M8 -56 q8 6 16 0')}${p('M-8 -28 q8 4 16 0')}</g>` + paint(e(-62, -54, 10, 28), '#a8834e') + paint(e(62, -54, 10, 28), '#a8834e')),
  katsu: (x, y, s) => g(x, y, s, paint(e(0, 10, 56, 16), '#fff') + paint(r(-38, -16, 76, 26, 10), '#e0a24a') + [-24, -8, 8, 24].map(lx => flat(r(lx, -16, 2, 26), '#b97b2d')).join('') + paint(e(-46, -4, 14, 10), '#9ad46a')),
  shop: (x, y, s) => g(x, y, s, paint(r(-80, -60, 160, 140, 6), '#fff6e0') + paint(p('M-88 -60 H88 L80 -30 H-80Z'), '#e53935') + paint(r(-60, -10, 120, 70, 6), '#bfe6f7') + paint(r(-24, 10, 48, 28, 12), '#555') + flat(c(-10, 24, 4), '#ffd23f') + flat(c(12, 20, 3), '#ff4f8b') + flat(c(18, 28, 3), '#5aa9ff') + txt(0, -38, 'GAME', 20, '#fff', 0)),
  umeda: (x, y, s) => g(x, y, s, paint(r(-70, -150, 50, 330, 4), '#a9c4dc') + paint(r(20, -150, 50, 330, 4), '#a9c4dc') + paint(p('M-74 -170 H74 V-120 H-74Z'), '#cfe0ee') + paint(c(0, -145, 18), '#ffd59a') + [-120, -80, -40, 0, 40, 80, 120].map(wy => flat(r(-62, wy, 34, 6), '#7a97b4') + flat(r(28, wy, 34, 6), '#7a97b4')).join('')),
  xtree: (x, y, s) => g(x, y, s, paint(r(-8, 40, 16, 24), '#8a5a2b') + paint(p('M0 -90 L50 0 H-50Z'), '#3faa5a') + paint(p('M0 -50 L60 44 H-60Z'), '#3faa5a') + paint(p('M0 -104 l6 12 h13 l-10 8 4 13 -13 -8 -13 8 4 -13 -10 -8 h13Z'), '#ffd23f') + [[-20, 10, '#e53935'], [18, -10, '#5aa9ff'], [-6, 30, '#ffd23f'], [30, 30, '#ff4f8b'], [0, -40, '#e53935']].map(([ox, oy, f]) => paint(c(ox, oy, 6), f)).join('')),
  castle: (x, y, s) => g(x, y, s, paint(p('M-110 120 L-90 40 H90 L110 120Z'), '#9aa0a6') + paint(r(-70, -10, 140, 50), '#fbfbf5') + paint(p('M-96 -10 H96 L70 -40 H-70Z'), '#4fae8f') + paint(r(-50, -70, 100, 34), '#fbfbf5') + paint(p('M-72 -70 H72 L46 -100 H-46Z'), '#4fae8f') + paint(r(-30, -126, 60, 30), '#fbfbf5') + paint(p('M-48 -126 H48 L22 -156 H-22Z'), '#4fae8f') + paint(e(-24, -160, 6, 10, -20), '#e6b422') + paint(e(24, -160, 6, 10, 20), '#e6b422') + [-40, -10, 20].map(wx => flat(r(wx, 4, 16, 18), '#2f4f4f')).join('')),
  neon: (x, y, s) => g(x, y, s, paint(r(-50, -70, 100, 140, 10), '#2b2140') + paint(r(-40, -60, 80, 120, 8), '#ff4f8b').replace('fill', 'fill-opacity=".25" fill') + txt(0, -20, 'うま', 26, '#ffe14d', 0) + txt(0, 30, 'い!', 26, '#5ff', 0)),
  booths: (x, y, s) => g(x, y, s, paint(r(-170, -70, 340, 160, 8), '#c9874a') + [-170, -85, 0, 85, 170].map(bx => paint(r(bx - 5, -70, 10, 160), '#8a5a2b')).join('') + paint(r(-170, 40, 340, 18), '#e8c49a') + [-127, -42, 42].map((bx, i) => person(bx, 10, 0.75, [0, 3, 2][i])).join('') + [-127, -42, 42, 127].map(bx => paint(e(bx, 38, 20, 6), '#d9534f')).join('')),
  park: (x, y, s) => g(x, y, s, `<path d="M-90 60 Q-90 -100 0 -100 Q90 -100 90 60" fill="none" stroke="${K}" stroke-width="10"/><path d="M-90 60 Q-90 -100 0 -100 Q90 -100 90 60" fill="none" stroke="#ff8fc0" stroke-width="5"/>` + paint(r(-40, -20, 80, 90), '#d6c4ff') + paint(p('M-40 -20 L-20 -70 L0 -20 L20 -70 L40 -20Z'), '#8f6bd8') + paint(r(-12, 30, 24, 40, 12), '#5a3d9a') + paint(c(0, -100, 10), '#ffd23f')),
  ijinkan: (x, y, s) => g(x, y, s, paint(r(-70, -40, 140, 120), '#c8664a') + paint(p('M-84 -40 L0 -100 L84 -40Z'), '#5a6b4e') + paint(r(-6, -150, 4, 56), '#555') + paint(p('M-4 -150 q14 -10 24 0 q-10 4 -24 0Z'), '#e6b422') + [-46, 14].map(wx => paint(r(wx, -16, 32, 36), '#fff') + flat(r(wx + 14, -16, 4, 36), K)).join('') + paint(r(-14, 34, 28, 46), '#7a3b2b')),
  steak: (x, y, s) => g(x, y, s, paint(e(0, 10, 64, 18), '#fff') + paint(p('M-44 -6 Q-40 -30 0 -26 Q44 -24 40 4 Q0 14 -44 -6Z'), '#9b3d2e') + `<g ${W} stroke-width="3">${p('M-24 -20 L-10 0 M-4 -22 L10 2 M16 -20 L28 -2')}</g>`),
  porttower: (x, y, s) => g(x, y, s, paint(p('M-40 160 Q-4 20 -40 -120 H40 Q4 20 40 160Z'), '#e53935') + [-90, -40, 10, 60, 110].map(wy => flat(r(-30, wy, 60, 3), '#ffd0c8')).join('') + paint(r(-48, -140, 96, 22, 6), '#f5f5f5') + paint(r(-4, -170, 8, 30), '#bbb')),
  kiyomizu: (x, y, s) => g(x, y, s, paint(p('M-120 -60 L0 -120 L120 -60Z'), '#6b5a4a') + paint(r(-100, -60, 200, 50), '#d9a066') + [-90, -60, -30, 0, 30, 60, 90].map(px => paint(r(px - 5, -10, 10, 150), '#b07a45')).join('') + [30, 80].map(py => flat(r(-100, py, 200, 7), '#8a5a2b')).join('') + paint(r(-110, -14, 220, 12), '#8a5a2b')),
  falls: (x, y, s) => g(x, y, s, paint(r(-80, -40, 160, 16, 4), '#8a8070') + [-40, 0, 40].map(fx => paint(r(fx - 5, -24, 10, 64), '#8fd3ff')).join('') + paint(e(0, 46, 90, 14), '#8fd3ff')),
  pagoda: (x, y, s) => g(x, y, s, [0, 1, 2, 3, 4].map(i => { const yy = 80 - i * 44, w = 70 - i * 8; return paint(r(-w * 0.55, yy - 30, w * 1.1, 30), '#c0563b') + paint(p(`M${-w - 16} ${yy - 26} Q0 ${yy - 50} ${w + 16} ${yy - 26} L${w} ${yy - 36} H${-w}Z`), '#3b3b4f'); }).join('') + paint(r(-3, -190, 6, 44), '#e6b422')),
  lantern: (x, y, s) => g(x, y, s, flat(r(-1, -90, 2, 40), K) + paint(e(0, -20, 22, 32), '#ff6b5a') + `<g ${W} stroke-width="2">${p('M-22 -26 H22 M-20 -10 H20')}</g>` + paint(r(-12, -56, 24, 6, 2), K) + paint(r(-12, 12, 24, 6, 2), K)),
  phoenix: (x, y, s) => g(x, y, s, [1, -1].map(m => (m < 0 ? '<g transform="scale(1 -0.45) translate(0 -258)" opacity=".35">' : '<g>') + paint(r(-130, 40, 260, 40), '#e8c9a0') + paint(p('M-140 40 L-110 20 H110 L140 40Z'), '#7a6a5a') + paint(r(-50, -20, 100, 60), '#e05a3a') + paint(p('M-80 -20 L0 -70 L80 -20Z'), '#7a6a5a') + paint(e(0, -74, 6, 8), '#e6b422') + '</g>').join('')),
  coin: (x, y, s) => g(x, y, s, paint(c(0, 0, 38), '#c8823e') + paint(c(0, 0, 30), '#d99a58') + txt(0, 10, '10', 26, '#fff', 0)),
  softserve: (x, y, s) => g(x, y, s, paint(p('M-28 0 L0 80 L28 0Z'), '#e8b06a') + `<g ${W} stroke-width="2">${p('M-18 10 L10 60 M18 10 L-10 60')}</g>` + merged([e(0, -8, 34, 14), e(0, -28, 28, 13), e(0, -48, 20, 12), c(0, -66, 9)], '#7cb342')),
  torii: () => [0.35, 0.5, 0.7, 0.95, 1.3].map((sc, i) => g(180, 380 + i * 30, sc, paint(r(-150, -230, 300, 30, 8), '#e53935') + paint(r(-140, -190, 280, 18), '#e53935') + paint(r(-120, -200, 24, 330), '#e53935') + paint(r(96, -200, 24, 330), '#e53935') + paint(r(-160, -240, 320, 14, 6), K))).join(''),
  lights: () => [80, 140].map((ly, i) => p(`M-10 ${ly} Q180 ${ly + 60} 370 ${ly}`).replace('/>', ` fill="none" stroke="${K}" stroke-width="3"/>`) + Array.from({ length: 12 }, (_, j) => { const t = j / 11, xx = -10 + 380 * t, yy = ly + 60 * 2 * t * (1 - t) + 6; return flat(c(xx, yy, 6), ['#ffe14d', '#ff8fc0', '#8fe0ff'][(i + j) % 3]); }).join('')).join('') + [60, 300].map(tx => g(tx, 450, 0.9, paint(r(-6, 0, 12, 70), '#5a4030') + merged([c(0, -20, 40), c(-26, 10, 30), c(26, 10, 30)], '#24345e') + Array.from({ length: 14 }, (_, j) => flat(c((j * 37) % 80 - 40, (j * 23) % 70 - 50, 4), '#ffe9a0')).join(''))).join(''),
  lion: (x, y, s) => g(x, y, s, merged([c(0, 0, 130), c(-110, -60, 50), c(110, -60, 50)], '#3e8e5a') + paint(e(0, 40, 90, 70), '#7a1f1f') + [-60, -30, 0, 30, 60].map(tx => paint(p(`M${tx - 12} -26 L${tx} 4 L${tx + 12} -26Z`), '#fff')).join('') + paint(c(-60, -70, 26), '#fff') + paint(c(60, -70, 26), '#fff') + flat(c(-56, -66, 12), K) + flat(c(64, -66, 12), K) + paint(e(0, -30, 30, 16), '#e6b422')),
  tsutenkaku: (x, y, s) => g(x, y, s, paint(p('M-60 180 L-24 -40 H24 L60 180Z'), '#b0b7bf') + paint(r(-40, -120, 80, 80, 6), '#d7dde3') + paint(r(-30, -180, 60, 60, 6), '#d7dde3') + paint(r(-8, -220, 16, 40), '#e53935') + txt(0, -70, '通天閣', 20, '#ffe14d', 0)),
  arcade: (x, y, s) => g(x, y, s, paint(r(-80, -120, 160, 240, 6), '#ffe9f3') + paint(r(-64, -100, 128, 40, 6), '#5aa9ff') + txt(0, -72, 'GAME', 22, '#fff', 0) + paint(r(-64, -46, 58, 80, 6), '#ffd23f') + paint(r(6, -46, 58, 80, 6), '#ff8fc0') + flat(c(-35, -10, 12), '#fff') + flat(c(-35, -10, 6), K) + paint(r(-30, 60, 60, 60), '#bfe6f7')),
  grill: (x, y, s) => g(x, y, s, paint(e(0, 20, 90, 26), '#555') + paint(e(0, 0, 80, 22), '#2f2f2f') + `<g stroke="#888" stroke-width="3">${p('M-70 0 H70 M-60 -10 H60 M-60 10 H60')}</g>` + [[-36, -2], [0, 4], [34, -4]].map(([mx, my]) => paint(e(mx, my, 18, 9), '#c0573e')).join('') + [-40, 0, 40].map(fx => paint(p(`M${fx - 8} 44 Q${fx} 20 ${fx + 8} 44Z`), '#ff9f1c')).join('')),
  clock: (x, y, s) => g(x, y, s, paint(c(-24, -40, 12), '#ffd23f') + paint(c(24, -40, 12), '#ffd23f') + paint(c(0, 0, 44), '#fff') + `<g ${W}>${p('M0 0 V-28 M0 0 L20 10')}</g>` + txt(0, 74, '!!', 26, '#ff4f8b', 0)),
  buns: (x, y, s) => g(x, y, s, paint(r(-60, -6, 120, 40, 8), '#d9b77e') + `<g ${W} stroke-width="2">${p('M-60 10 H60')}</g>` + merged([c(-30, -14, 22), c(0, -24, 24), c(30, -14, 22)], '#fffaf0') + `<g fill="none" ${W} stroke-width="2">${p('M-6 -40 q6 -6 12 0')}</g>`),
  cheesecake: (x, y, s) => g(x, y, s, paint(e(0, 20, 64, 18), '#fff') + paint(p('M-50 -10 Q0 -26 50 -10 V20 Q0 34 -50 20Z'), '#ffd27a') + paint(e(0, -12, 50, 14), '#f2a93b') + flat(c(-8, -14, 2.5), K) + flat(c(8, -14, 2.5), K) + p('M-6 -8 Q0 -4 6 -8').replace('/>', ` fill="none" ${W} stroke-width="2"/>`) + `<g fill="none" ${W} stroke-width="3">${p('M-66 -20 q-6 8 0 16 M66 -20 q6 8 0 16')}</g>`),
  suitcase: (x, y, s) => g(x, y, s, paint(p('M-80 -10 L-70 -90 H70 L80 -10Z'), '#4fa3d9') + paint(r(-90, -10, 180, 80, 12), '#5ab4ec') + paint(r(-80, -4, 160, 30, 6), '#2f6f99') + paint(r(-10, 60, 20, 14, 4), K)),
  qr: (x, y, s) => g(x, y, s, paint(r(-62, -62, 124, 150, 10), '#fff') + (window.QR_URI ? `<image href="${window.QR_URI}" x="-52" y="-52" width="104" height="104"/>` : '') + `<text x="0" y="76" text-anchor="middle" font-family="Mali, sans-serif" font-size="15" font-weight="700" fill="${K}">ดูโปรแกรมเต็ม</text>`)
};

// ---------- overlays ----------
const banner = t => g(180, 150, 1, paint(r(-170, -38, 340, 76, 6), '#c6f04a') + paint(r(-164, -32, 328, 64, 4), '#ffe14d') + txt(0, 16, t, Math.min(46, 380 / t.length), '#ff4f8b', 0), -6);
const stamp = n => g(300, 66, 1, paint(c(0, 0, 40), '#fff') + `<circle r="33" fill="none" stroke="#d62828" stroke-width="4"/>` + `<text y="-4" text-anchor="middle" font-family="Mali, sans-serif" font-size="13" font-weight="700" fill="#d62828">DAY</text><text y="22" text-anchor="middle" font-family="Mochiy Pop One, sans-serif" font-size="26" fill="#d62828">${n}</text>`, 12);
const stampbook = () => g(180, 120, 1, paint(r(-160, -48, 320, 96, 12), '#fff8ea') + Array.from({ length: 8 }, (_, i) => `<circle cx="${-126 + i * 36}" cy="0" r="14" fill="none" stroke="#d62828" stroke-width="3" stroke-dasharray="4 4"/>`).join('') + `<text y="36" text-anchor="middle" font-family="Mali, sans-serif" font-size="14" font-weight="700" fill="${K}">สมุดแสตมป์ 8 ช่อง</text>`);
const speed = () => Array.from({ length: 16 }, (_, i) => { const a = i / 16 * Math.PI * 2; return `<line x1="${180 + Math.cos(a) * 150}" y1="${400 + Math.sin(a) * 150}" x2="${180 + Math.cos(a) * 320}" y2="${400 + Math.sin(a) * 320}" stroke="${K}" stroke-width="${i % 2 ? 3 : 6}" stroke-linecap="round" opacity=".55"/>`; }).join('');

const esc = t => String(t).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
// Real-photo moment: the scene dims, a polaroid of the actual place pops up, Shika points at it.
window.drawPolaroid = function (a, id, ph, n) {
  const tilt = n % 2 ? 4 : -4;
  let s = sky(a.bg, id) + (a.ground ? ground(a.ground) : '') + `<rect width="360" height="640" fill="#1b1530" opacity=".45"/>`;
  s += [[40, 70], [320, 110], [30, 440], [330, 400]].map(([x, y]) => g(x, y, 1, paint(p('M0 -12 L3 -3 L12 0 L3 3 L0 12 L-3 3 L-12 0 L-3 -3Z'), '#ffe14d'))).join('');
  s += g(180, 270, 1, paint(r(-156, -130, 312, 272, 6), '#fffdf7') +
    `<clipPath id="pc${id}"><rect x="-144" y="-118" width="288" height="192"/></clipPath><image href="${esc(ph.src)}" x="-144" y="-118" width="288" height="192" preserveAspectRatio="xMidYMid slice" clip-path="url(#pc${id})"/>` +
    `<rect x="-144" y="-118" width="288" height="192" fill="none" stroke="${K}" stroke-width="2"/>` +
    `<text x="0" y="112" text-anchor="middle" font-family="Mali, sans-serif" font-size="${ph.place.length > 22 ? 15 : 19}" font-weight="700" fill="${K}">${esc(ph.place)}</text>` +
    paint(r(-40, -146, 80, 26, 3), '#ffe9a0', 'opacity=".9"'), tilt);
  s += txt(tilt < 0 ? 250 : 110, 118, 'ほんもの!', 26, '#fff', tilt < 0 ? 8 : -8);
  s += shika(tilt < 0 ? 90 : 270, 520, 0.95, 'wave');
  return `<svg viewBox="0 0 360 640" xmlns="http://www.w3.org/2000/svg" role="img">${s}</svg>`;
};
// Closing photo credits, as required by the CC BY / CC BY-SA licences.
const credits = () => {
  const list = Object.values(window.PHOTOS || {});
  return txt(180, 70, 'เครดิตรูปภาพ', 26, '#ffe14d', 0, 'Mali, sans-serif') +
    list.map((ph, i) => `<text x="22" y="${104 + i * 15.5}" font-family="Mali, sans-serif" font-size="9.5" fill="#f3efe6">${esc(ph.place.split(' ·')[0].slice(0, 24))}: ${esc(ph.credit.replace(' · Wikimedia Commons', '').slice(0, 52))}</text>`).join('') +
    `<text x="22" y="${110 + list.length * 15.5}" font-family="Mali, sans-serif" font-size="9.5" fill="#c4bfb4">ภาพทั้งหมดจาก Wikimedia Commons</text>`;
};

// Parts for the video, which layers and animates them separately.
window.ART = { sky, ground, P, person, CAST, shika, banner, stamp, stampbook, speed, txt, credits: () => credits(), esc, paint, flat, r, c, e, p, g, K, W };

window.drawScene = function (a, id) {
  let s = sky(a.bg, id);
  if (a.credits) s += credits();
  if (a.ground) s += ground(a.ground);
  if (a.speed) s += speed();
  (a.props || []).forEach(([n, x, y, sc]) => { s += P[n](x, y, sc); });
  (CAST[a.cast] || []).forEach(([x, y, sc, i]) => { s += person(x, y, sc, i, a.cast === 'run'); });
  if (a.shika) s += shika(...a.shika);
  if (a.stampbook !== undefined) s += stampbook();
  if (a.banner) s += banner(a.banner);
  if (a.sfx) { const left = a.shika && a.shika[0] > 180, [sx, sy] = a.sfxAt || [left ? 100 : 260, a.banner ? 262 : 210]; s += txt(sx, sy, a.sfx, 30, '#fff', left ? -10 : 8); }
  if (a.stamp) s += stamp(a.stamp);
  return `<svg viewBox="0 0 360 640" xmlns="http://www.w3.org/2000/svg" role="img">${s}</svg>`;
};
})();
