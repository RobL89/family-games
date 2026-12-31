/* WHY YOUR TUMMY RUMBLES. Facts and sources: notes/rumble.md */
(function () {
'use strict';
  /* small drawing helpers. All drawings below are made for a canvas of 268 x 150 */
const W = 268, H = 150, TAU = Math.PI * 2;
const C = { ink:'#1c2b33', soft:'#5a6b75', teal:'#0d7d85', pink:'#fbdde0', pinkLine:'#d9838d', red:'#d0343a', blue:'#4a63c8',
  wee:'#f2c230', weeDark:'#c9950c', water:'#3b8ee0', grey:'#8a9299', skin:'#f6cfb4', skinDeep:'#f2b79a', skinLine:'#c98a6b', fat:'#fbe6a8', muscle:'#c9504e' };
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ease = x => { x = clamp(x); return x * x * (3 - 2 * x); };
const ramp = (t, a, b) => ease((t - a) / (b - a));
const lerp = (a, b, k) => a + (b - a) * k;
const mix = (h1, h2, k) => { const p = h => h[0] === '#' ? [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)) : h.match(/\d+/g).map(Number); const a = p(h1), b = p(h2);
  return 'rgb(' + a.map((v, i) => Math.round(lerp(v, b[i], clamp(k)))).join(',') + ')'; };
function dot(c, x, y, r, col) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = col; c.fill(); }
function path(c, pts, close) { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); if (close) c.closePath(); }
/* points along a polyline by fraction, so dots can follow a tube */
function follower(pts) { const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  return f => { const d = clamp(f) * L[L.length - 1]; let i = 1; while (i < L.length - 1 && L[i] < d) i++; const k = (d - L[i - 1]) / (L[i] - L[i - 1] || 1);
    return [lerp(pts[i - 1][0], pts[i][0], k), lerp(pts[i - 1][1], pts[i][1], k)]; }; }
function curve(p, n = 14) { const out = []; for (let i = 0; i < p.length - 1; i++) { const a = p[i - 1] || p[i], b = p[i], d = p[i + 1], e = p[i + 2] || d;
  for (let j = 0; j < n; j++) { const s = j / n, s2 = s * s, s3 = s2 * s; out.push([0, 1].map(k => .5 * (2 * b[k] + (d[k] - a[k]) * s + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * s2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * s3))); } }
  out.push(p[p.length - 1]); return out; }
function tube(c, pts, w, fill, line) { path(c, pts); c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = line; c.lineWidth = w + 3; c.stroke(); c.strokeStyle = fill; c.lineWidth = w; c.stroke(); }
let ink = '#1c2b33', night = false;
/* o.lit: the words stand on a light shape, so they stay dark in dark mode too */
function text(c, s, x, y, o = {}) { const lit = o.lit || !night; c.font = `${o.w || 700} ${o.size || 14}px ${getComputedStyle(document.body).fontFamily}`; c.textAlign = o.align || 'left'; c.textBaseline = 'middle';
  if (o.halo !== false) { c.lineWidth = 3; c.lineJoin = 'round'; c.strokeStyle = lit ? 'rgba(255,255,255,.9)' : 'rgba(18,28,34,.9)'; c.strokeText(s, x, y); }
  c.fillStyle = o.color || (lit ? '#1c2b33' : ink); c.fillText(s, x, y); }
/* fits a drawing into the app's canvas, and reads from the colour of the words whether it is dark mode */
const pic = (title, words, f) => ({ title, text: words, draw(g, w, h, u, t, A) { ink = A.ink; const m = String(ink).match(/^#(..)(..)(..)$/) , v = m ? parseInt(m[2], 16) : +((String(ink).match(/\d+/g) || [0, 0])[1]); night = v > 128; g.save(); g.scale(w / 268, w / 268); f(g, u, t, A); g.restore(); } });
/* a wave of squeezing runs along the tube every GUT.every seconds; air and liquid are pushed through the narrow bit */
const GUT = { every: 4, travel: 3.2 };
function gutState(t) { const k = (t % GUT.every) / GUT.travel; return { x: lerp(-40, W + 40, k), active: k < 1, loud: k > .16 && k < .86 ? Math.sin(Math.PI * (k - .16) / .7) : 0 }; }
function drawGut(c, t, s = gutState(t), food, quiet) {
  const cy = 74, R = 33, r = x => R - 25 * Math.exp(-((x - s.x) ** 2) / 480) + 5 * Math.exp(-((x - s.x - 52) ** 2) / 900) + .8 * Math.sin(x * .13);
  const up = [], dn = []; for (let x = -6; x <= W + 6; x += 3) { up.push([x, cy - r(x)]); dn.push([x, cy + r(x)]); }
  const outer = (d, col) => { path(c, [...up.map(p => [p[0], p[1] - d]), ...dn.slice().reverse().map(p => [p[0], p[1] + d])], true); c.fillStyle = col; c.fill(); };
  outer(11, '#b8604f'); outer(9.5, '#e08a7b'); outer(0, '#fdeae4');
  c.save(); path(c, [...up, ...dn.slice().reverse()], true); c.clip();
  c.beginPath(); c.moveTo(-6, H); for (let x = -6; x <= W + 6; x += 3) c.lineTo(x, cy + (food ? -19 : 6) + 2.2 * Math.sin(x * .12 - t * 5) * (.4 + s.loud) - 8 * Math.exp(-((x - s.x - 40) ** 2) / 700)); c.lineTo(W + 6, H); c.fillStyle = '#e3c26a'; c.fill();
  if (food) for (let i = 0; i < 24; i++) { const home = (i * 47 + 9) % 276, near = Math.exp(-((home - s.x - 34) ** 2) / 1500); dot(c, home + 22 * near * s.active, cy - 12 + (i * 7 % 5) * 9 - near * 3, 5.5 + i % 3 * 1.5, ['#f0a35a', '#f6e3b0', '#a9c46c', '#ee8d76'][i % 4]); }
  for (let i = 0; i < (food ? 4 : 11); i++) { const home = food ? (i * 61 + 17) % 270 : 56 + (i * 61 + 17) % 214, d = home - s.x, near = Math.exp(-((d - 34) ** 2) / 1500), x = home + 26 * near * s.active, y = cy + 12 + (i % 4) * 4 - near * 14 + 2 * Math.sin(t * 6 + i * 2) * near, rr = 3 + (i % 3) * 1.5 + near * 2; c.beginPath(); c.arc(x, y, rr, 0, TAU); c.fillStyle = 'rgba(255,255,255,.88)'; c.fill(); c.lineWidth = 1.2; c.strokeStyle = '#a8833a'; c.stroke(); }
  c.restore();
  if (s.active && s.x > 14 && s.x < W - 14) { c.strokeStyle = night ? ink : C.ink; c.lineWidth = 2.6; c.lineCap = 'round'; c.lineJoin = 'round'; [-1, 1].forEach(k => { const y = cy + k * (r(s.x) + 14); path(c, [[s.x, y + k * 15], [s.x, y]]); c.stroke(); path(c, [[s.x - 4, y + k * 5], [s.x, y], [s.x + 4, y + k * 5]]); c.stroke(); }); }
  if (s.loud > .05 && !quiet) { c.globalAlpha = clamp(s.loud * 1.6); const j = 1.5 * Math.sin(t * 38) * s.loud; text(c, food ? 'rumble' : 'rrrumble!', 134 + j, 14, { align: 'center', size: food ? 14 : 20, color: night ? '#5fd0d8' : C.teal }); c.globalAlpha = 1; }
  if (food) text(c, 'food', 8, 74, { lit: true }); else { text(c, 'air', 10, 58, { lit: true }); text(c, 'liquid', 10, 95, { lit: true }); } text(c, 'squeezing wall', 262, 130, { align: 'right' });
}
function noise(ac, sec) { const b = ac.createBuffer(1, Math.ceil(ac.sampleRate * sec), ac.sampleRate), d = b.getChannelData(0); let v = 0; for (let i = 0; i < d.length; i++) { v = .985 * v + .17 * (Math.random() * 2 - 1); d[i] = v; } return b; }
/* rumble: a low growl plus a string of bubble blips that slide up in pitch, as bubbles do. sec = length */
function rumble(ac, out, at, sec = 2.2) {
  const env = ac.createGain(); env.connect(out); env.gain.setValueAtTime(.0001, at); env.gain.linearRampToValueAtTime(.5, at + sec * .35); env.gain.linearRampToValueAtTime(.32, at + sec * .7); env.gain.linearRampToValueAtTime(.0001, at + sec);
  const n = ac.createBufferSource(), f = ac.createBiquadFilter(), am = ac.createGain(), lfo = ac.createOscillator(), ld = ac.createGain(); n.buffer = noise(ac, sec + .1); f.type = 'bandpass'; f.Q.value = 2.2; f.frequency.setValueAtTime(110, at); f.frequency.linearRampToValueAtTime(230, at + sec * .5); f.frequency.linearRampToValueAtTime(140, at + sec);
  am.gain.value = .6; ld.gain.value = .55; lfo.frequency.setValueAtTime(17, at); lfo.frequency.linearRampToValueAtTime(27, at + sec * .5); lfo.frequency.linearRampToValueAtTime(12, at + sec); lfo.connect(ld).connect(am.gain); n.connect(f).connect(am).connect(env); n.start(at); lfo.start(at); lfo.stop(at + sec); n.stop(at + sec);
  for (let u = .12; u < sec - .15; u += .05 + Math.random() * .13) { const q = ac.createOscillator(), g = ac.createGain(), a = at + u, fr = 130 + Math.random() * 230, L = .04 + Math.random() * .06; q.frequency.setValueAtTime(fr, a); q.frequency.exponentialRampToValueAtTime(fr * 1.7, a + L); g.gain.setValueAtTime(.0001, a); g.gain.exponentialRampToValueAtTime(.16 + Math.random() * .2, a + .01); g.gain.exponentialRampToValueAtTime(.0001, a + L); q.connect(g).connect(env); q.start(a); q.stop(a + L + .02); }
}
/* one squeezing wave in each 4 second step, and the sound goes with it. Step 5 has food in the tube: quieter */
const S = 4, inside = (title, words, food, quiet) => pic(title, words, (c, u) => drawGut(c, u * S, undefined, food, quiet));
const mid = { f: { at: [5, 1012, 20], tall: 390, wide: 260, from: [.12, .04, 1] }, m: { at: [5, 1062, 35], tall: 390, wide: 260, from: [.12, .04, 1] } };
BX.story({
  id: 'rumble', layer: 'digestion', name: 'Why your tummy rumbles', sound: true,
  show: /^digestion\/(esophagus|stomach|smallint|largeint|appendix|rectum)$/,
  steps: [
    { s: S, say: 'Your stomach squeezes in waves, even when it is empty.', cam: { f: { at: [20, 1130, 15], tall: 235, wide: 200, from: [.12, .04, 1] }, m: { at: [25, 1165, 40], tall: 235, wide: 200, from: [.12, .04, 1] } } },
    { s: S, say: 'The waves run on into your gut. They push air and liquid along.', cam: mid, pic: inside('Zoom in: inside your gut', 'The wall squeezes, and the wave moves on. Real waves are much slower.', false, true) },
    { s: S, say: 'Air bubbles and liquid gurgle through the tube. Rrrumble!', pic: inside('Zoom in: air and liquid', 'Squeezed bubbles make the sound.') },
    { s: S, say: 'It sounds loud when you are hungry, because your tummy is empty.', pic: inside('Zoom in: an empty gut', 'No food is there to soften the noise.') },
    { s: S, say: 'It can rumble with food inside too, but the food makes the noise quieter.', pic: inside('Zoom in: a gut with food', 'Soft food muffles the sound.', true) }
  ],
  tick(A, k, u, t) {
    A.tummy(k === 0 ? 5 : 3, t * 4);
    if (k > 0) { const g = gutState(u * S); A.flow(/^digestion\/smallint$/, { front: A.mix(16, 44, (k - 1 + u) / 4), width: 1.6, colour: k === 4 ? '#e08a3c' : '#ffb000', strong: .7 + .3 * g.loud, lump: 3 }); }
    if (A.hit(2 * S + .5)) A.sound((ac, out, at) => rumble(ac, out, at, 2.4)); if (A.hit(3 * S + .5)) A.sound((ac, out, at) => rumble(ac, out, at, 2.4));
    if (A.hit(4 * S + .5)) A.sound((ac, out, at) => { const f = ac.createBiquadFilter(), g = ac.createGain(); f.type = 'lowpass'; f.frequency.value = 320; g.gain.value = .45; f.connect(g).connect(out); rumble(ac, f, at, 2.2); });
  }
});
})();
