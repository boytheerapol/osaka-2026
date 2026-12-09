// One-off: writes each scene's own gag (scenes 5-23) into its compositions/sNN.html. Re-running is harmless once patched.
import fs from 'node:fs';
const PRE = `const a = S.s.art, T = S.T, d = S.s.d, sh = S.$("shika"), cs = a.shika || [0, 0, 1], F = cs[0] + " " + (cs[1] + 46 * cs[2]);
    const cf = j => { const [x, y, k] = ART.CAST[a.cast][j]; return x + " " + (y + 30 * k); };
    const hop = (el, t, h, n) => tl.to(el, { y: -h, duration: 0.14, yoyo: true, repeat: 2 * n - 1, ease: "power2.out" }, t);
    const pf = j => { const [n, x, y, k] = a.props[j]; return x + " " + (y + 40 * k); };`;
const G = {
5: `// The Buddha starts huge in frame and the camera eases out until Shika is a tiny bean.
    tl.fromTo(S.$("prop0"), { scale: 1.45, svgOrigin: "180 300" }, { scale: 1, svgOrigin: "180 300", duration: d - 1.6, ease: "power1.out" }, 0.6);
    tl.to(sh, { rotation: 6, svgOrigin: F, duration: 0.5, yoyo: true, repeat: 3, ease: "sine.inOut" }, T.sfx || 3);`,
6: `// Snack Heist #2: Shika grabs the katsu and dashes behind the game shop.
    const t = Math.max(T.enter + 1.2, d - 4);
    tl.to(S.$("prop0"), { x: 20, y: -40, duration: 0.3, ease: "power2.out" }, t)
      .to(S.$("prop0"), { x: 190, y: -40, opacity: 0, duration: 0.9, ease: "power1.in" }, t + 0.5)
      .to(sh, { x: 190, opacity: 0, duration: 0.9, ease: "power1.in" }, t + 0.5);
    [0, 1, 2].forEach(j => hop(S.$("p" + j), 1.2 + j * 0.12, 14, 2));`,
7: `// The Santa hat is too heavy: Shika sways under it while the crowd claps along.
    tl.to(sh, { rotation: 9, svgOrigin: F, duration: 0.6, yoyo: true, repeat: 7, ease: "sine.inOut" }, T.enter + 0.8);
    tl.fromTo(S.$("prop1"), { scale: 1 }, { scale: 1.06, svgOrigin: pf(1), duration: 0.5, yoyo: true, repeat: 9, ease: "sine.inOut" }, 1);
    [0, 1, 2, 3].forEach(j => hop(S.$("p" + j), 2 + j * 0.2, 10, 2));`,
8: `// The samurai helmet is bigger than Shika's head: stagger left and right.
    tl.to(sh, { x: -26, rotation: -10, svgOrigin: F, duration: 0.55, ease: "sine.inOut" }, T.enter + 0.6)
      .to(sh, { x: 26, rotation: 10, svgOrigin: F, duration: 1.1, yoyo: true, repeat: 5, ease: "sine.inOut" });
    tl.to(S.$("prop0"), { scale: 1.04, svgOrigin: pf(0), duration: 1.2, yoyo: true, repeat: 7, ease: "sine.inOut" }, 1);`,
9: `// The neon signs flicker; Shika sinks a little each beat, lonely.
    [0, 1].forEach(j => { for (let k = 0; k < 7; k++) tl.set(S.$("prop" + j), { opacity: k % 2 ? 1 : 0.45 }, 1 + j * 0.3 + k * 0.17 + (k > 3 ? 1.6 : 0)); });
    tl.to(sh, { y: 14, duration: 1.4, ease: "sine.inOut" }, T.cards.length ? T.cards[T.cards.length - 1] + T.CARD : d - 4);`,
10: `// Split screen: Shika sprints across the middle line, sweating, trying to be in both places.
    const x0 = Math.max(T.enter + 0.7, 1.2);
    tl.to(sh, { x: -80, duration: 0.5, ease: "power2.inOut" }, x0)
      .to(sh, { x: 80, duration: 1.1, yoyo: true, repeat: 5, ease: "power1.inOut" });
    tl.to(sh, { y: -10, duration: 0.14, yoyo: true, repeat: 40, ease: "sine.inOut" }, x0);
    tl.to(S.$("prop0"), { rotation: -4, svgOrigin: pf(0), duration: 0.35, yoyo: true, repeat: 15, ease: "sine.inOut" }, 1);`,
11: `// Snack Heist #3: Shika sneaks toward the steak, a fork catches her, she freezes and shivers.
    const t = Math.max(T.enter + 0.8, 2);
    tl.to(sh, { x: 76, duration: 0.9, ease: "power2.inOut" }, t)
      .to(S.$("prop0"), { y: -12, duration: 0.2, yoyo: true, repeat: 1 }, t + 0.9)
      .to(sh, { rotation: 5, svgOrigin: F, duration: 0.08, yoyo: true, repeat: 9, ease: "none" }, t + 1.1);
    tl.to(S.$("prop1"), { rotation: 2, svgOrigin: pf(1), duration: 0.9, yoyo: true, repeat: 9, ease: "sine.inOut" }, 1);`,
12: `// Three waterfalls: the streams pulse, and Shika bounces a ladle under each in turn.
    tl.fromTo(S.$("prop1"), { scaleY: 1 }, { scaleY: 1.04, svgOrigin: "180 470", duration: 0.4, yoyo: true, repeat: 25, ease: "sine.inOut" }, 0.8);
    [-34, 0, 34].forEach((dx, j) => tl.to(sh, { x: dx, duration: 0.3, ease: "power2.out" }, 2 + j * 1.3).to(sh, { y: -14, duration: 0.15, yoyo: true, repeat: 3 }, 2.3 + j * 1.3));
    tl.to(sh, { rotation: -8, svgOrigin: F, duration: 0.15, yoyo: true, repeat: 5 }, d - 3);`,
13: `// Shika strolls along the lane with both hands full of skewers; the lanterns sway.
    tl.to(sh, { x: -70, duration: 0.6, ease: "power2.out" }, T.enter + 0.6)
      .to(sh, { x: 70, duration: d - 3, ease: "sine.inOut" });
    tl.to(sh, { y: -6, duration: 0.25, yoyo: true, repeat: 40, ease: "sine.inOut" }, T.enter + 0.6);
    [0, 1].forEach(j => { const [n, x, y, k] = a.props[1 + j]; tl.to(S.$("prop" + (1 + j)), { rotation: j ? -6 : 6, svgOrigin: x + " " + (y - 30), duration: 0.8, yoyo: true, repeat: 13, ease: "sine.inOut" }, 1); });`,
14: `// The coin spins like it is flipping, then Shika holds it up next to the real hall; the phoenix hall bobs gently.
    tl.to(S.$("prop1"), { scaleX: -1, svgOrigin: pf(1), duration: 0.35, yoyo: true, repeat: 5, ease: "sine.inOut" }, 1.2);
    tl.to(sh, { y: -12, duration: 0.3, yoyo: true, repeat: 3, ease: "sine.inOut" }, T.sfx || 3);
    tl.to(S.$("prop0"), { y: -6, duration: 1, yoyo: true, repeat: 7, ease: "sine.inOut" }, 1);`,
15: `// Snack Heist #4: Shika chomps the whole cone in one bite; the softserve shrinks to a stub.
    const t = T.sfx || 2.6;
    tl.to(sh, { scaleX: 1.15, scaleY: 0.9, svgOrigin: F, duration: 0.1, yoyo: true, repeat: 5 }, t)
      .to(S.$("prop0"), { scaleY: 0.3, scaleX: 0.8, svgOrigin: pf(0), duration: 0.5, ease: "power2.in" }, t);
    hop(S.$("p0"), 1.4, 12, 2);`,
16: `// Marathon: Shika dashes from the back of the pack to the front, past every runner.
    tl.fromTo(sh, { x: -95 }, { x: 100, duration: d - 3, ease: "power1.inOut" }, 1.0);
    tl.to(sh, { y: -10, duration: 0.12, yoyo: true, repeat: 40, ease: "sine.inOut" }, 1.0);
    for (let j = 0; j < 7; j++) tl.to(S.$("p" + j), { y: -8, duration: 0.14 + j * 0.01, yoyo: true, repeat: 45, ease: "sine.inOut" }, 0.6 + j * 0.05);`,
17: `// Snow falls all scene long; Shika tilts her head back to catch flakes on her tongue.
    const cam = S.$("cam");
    let snow = "";
    for (let i = 0; i < 26; i++) snow += '<circle id="s17-f' + i + '" cx="' + Math.round(S.rnd() * 360) + '" cy="0" r="' + (2 + S.rnd() * 2).toFixed(1) + '" fill="#fff" stroke="#2a2622" stroke-width="1"/>';
    cam.insertAdjacentHTML("beforeend", '<g id="s17-snow">' + snow + "</g>");
    for (let i = 0; i < 26; i++) { const t = S.rnd() * 3; tl.fromTo(document.getElementById("s17-f" + i), { y: -20 }, { y: 660, duration: Math.max(2.5, d - t), ease: "none" }, t); }
    tl.to(sh, { rotation: -14, svgOrigin: F, duration: 0.5, yoyo: true, repeat: 5, ease: "sine.inOut" }, T.enter + 1);
    tl.to(S.$("prop0"), { opacity: 0.6, duration: 0.5, yoyo: true, repeat: 15, ease: "sine.inOut" }, 1);`,
18: `// Shika leans toward the lion's mouth, then is startled and bounces back as it roars.
    const t = T.sfx || 3;
    tl.to(sh, { x: -70, duration: 1.1, ease: "power1.inOut" }, Math.max(T.enter + 0.6, t - 1.5))
      .to(sh, { x: 0, y: -40, duration: 0.25, ease: "power2.out" }, t)
      .to(sh, { y: 0, duration: 0.3, ease: "bounce.out" });
    tl.to(S.$("prop0"), { scale: 1.1, svgOrigin: pf(0), duration: 0.2, yoyo: true, repeat: 1 }, t);`,
19: `// Two signposts, one confused deer: Shika turns on the spot, then spins until she is dizzy.
    tl.to(sh, { rotation: 720, svgOrigin: F, duration: 1.4, ease: "power2.inOut" }, T.sfx || 3);
    [0, 1].forEach(j => tl.to(S.$("prop" + j), { scale: 1.08, svgOrigin: pf(j), duration: 0.4, yoyo: true, repeat: 7, ease: "sine.inOut" }, 1 + j * 0.4));
    for (let j = 0; j < 7; j++) hop(S.$("p" + j), 1.4 + (j % 4) * 0.15, 8, 2);`,
20: `// Snack Heist #5: the stopwatch shakes and ticks while Shika flips meat at top speed.
    tl.to(S.$("prop1"), { rotation: 8, svgOrigin: pf(1), duration: 0.1, yoyo: true, repeat: 60, ease: "none" }, 1);
    tl.to(sh, { rotation: 5, svgOrigin: F, duration: 0.12, yoyo: true, repeat: 40, ease: "sine.inOut" }, T.enter + 0.8);
    tl.to(S.$("prop0"), { scale: 1.05, svgOrigin: pf(0), duration: 0.2, yoyo: true, repeat: 30 }, 1);`,
21: `// The cheesecake wobbles like jelly and Shika bounces in the same beat.
    tl.to(S.$("prop1"), { scaleY: 0.88, scaleX: 1.08, svgOrigin: pf(1), duration: 0.25, yoyo: true, repeat: 40, ease: "sine.inOut" }, 1.2);
    tl.to(sh, { y: -14, duration: 0.25, yoyo: true, repeat: 40, ease: "sine.inOut" }, T.enter + 0.8);
    tl.to(S.$("prop0"), { y: -10, duration: 0.5, yoyo: true, repeat: 18, ease: "sine.inOut" }, 1);`,
22: `// The suitcase rattles, then Shika pops out of it with an armful of souvenirs; the QR code pulses.
    tl.to(S.$("prop0"), { rotation: 5, svgOrigin: pf(0), duration: 0.08, yoyo: true, repeat: 9, ease: "none" }, 0.1);
    tl.to(sh, { y: -50, duration: 0.2, yoyo: true, repeat: 1, ease: "power2.out" }, T.enter + 0.4);
    tl.fromTo(S.$("prop1"), { scale: 1 }, { scale: 1.12, svgOrigin: pf(1), duration: 0.5, yoyo: true, repeat: 15, ease: "sine.inOut" }, 3);`,
23: `// Credits: Shika munches her bun in the corner.
    tl.to(sh, { y: -5, duration: 0.3, yoyo: true, repeat: 8, ease: "sine.inOut" }, 0.5);`
};
for (const [n, code] of Object.entries(G)) {
  const f = 'compositions/s' + String(n).padStart(2, '0') + '.html';
  let s = fs.readFileSync(f, 'utf8');
  if (!/\/\/ This scene's own gag goes here.*\n/.test(s)) { console.log('skip', f); continue; }
  s = s.replace(/    \/\/ This scene's own gag goes here.*\n/, () => `    ${PRE}\n    ${code}\n`);
  fs.writeFileSync(f, s);
}
