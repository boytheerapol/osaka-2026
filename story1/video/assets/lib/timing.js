// When things happen inside one scene, in seconds from the scene's start.
// Shared by the scene animations (browser) and build.mjs (sound cue times), so picture and sound agree.
window.sceneTimes = function (s, vo) {
  const d = s.d, VO = 0.5, CARD = 2.5, k = (s.photos || []).length;
  const stamp = s.art.stamp ? d - 1.3 : null;
  const limit = (stamp ?? d) - 0.2;
  // Real-photo cards sit in the middle of the narration.
  let c0 = Math.max(1.4, VO + vo / 2 - (k * CARD) / 2);
  c0 = Math.max(1.2, Math.min(c0, limit - k * CARD));
  const cards = Array.from({ length: k }, (_, i) => +(c0 + i * CARD).toFixed(2));
  const cardsEnd = c0 + k * CARD;
  // The sound word pops on the gag beat: before the cards if there is room, else after them.
  let sfx = null;
  if (s.art.sfx) {
    if (!k) sfx = Math.min(limit - 0.6, Math.max(1.0, VO + vo * 0.55));
    else if (c0 - 0.9 >= 0.9) sfx = c0 - 0.9;
    else if (cardsEnd + 0.15 <= limit - 0.5) sfx = cardsEnd + 0.15;
  }
  const banner = s.art.banner ? (stamp ? stamp - 1.1 : 0) : null;
  return { d, VO, CARD, cards, sfx: sfx && +sfx.toFixed(2), stamp, banner, enter: 0.6 };
};
