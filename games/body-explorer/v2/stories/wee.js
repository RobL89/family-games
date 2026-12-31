/* HOW WEE IS MADE. Facts and sources: notes/wee.md */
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
/* a) one tiny filter in the kidney. Water, sugar and salts are saved; waste and spare water become wee. */
const TUB = curve([[74, 58], [92, 80], [112, 62], [128, 42], [142, 62], [146, 96], [152, 122], [162, 96], [168, 62], [188, 50], [206, 66], [208, 96], [208, 144]]);
const CAP = curve([[60, 22], [100, 20], [128, 22], [158, 32], [180, 32], [222, 34], [264, 34]]);
const onT = follower(TUB), onC = follower(CAP);
function drawFilter(c, t) {
  tube(c, CAP, 11, '#e2686c', '#b8393f'); tube(c, [[0, 40], [34, 44]], 11, C.red, '#a4262b'); tube(c, [[46, 34], [60, 22]], 8, C.red, '#a4262b');
  tube(c, TUB, 11, '#fdf3cf', '#d3ab45');
  c.beginPath(); c.arc(52, 50, 27, 0, TAU); c.fillStyle = '#fdf3cf'; c.fill(); c.lineWidth = 2; c.strokeStyle = '#d3ab45'; c.stroke();
  const knot = []; for (let i = 0; i <= 120; i++) { const a = i / 120 * TAU; knot.push([50 + 15 * Math.sin(3 * a + .4) * Math.cos(a), 49 + 16 * Math.sin(3 * a + .4) * Math.sin(a)]); }
  tube(c, knot, 4, C.red, '#a4262b');
  for (let i = 0; i < 6; i++) { const f = (t * .3 + i / 6) % 1; dot(c, lerp(0, 40, f), lerp(40, 45, f), 2.4, i % 2 ? C.water : C.grey); }
  for (let i = 0; i < 14; i++) { const f = (t * .13 + i / 14) % 1, waste = i % 7 === 0 || i % 7 === 3, spare = i % 7 === 5;
    const p = onT(f); const col = waste ? C.grey : C.water;
    if (waste || spare) dot(c, p[0], p[1], 3, col);
    else { const out = .24 + (i % 5) * .1; if (f < out) dot(c, p[0], p[1], 3, col); else { const k = ramp(f, out, out + .13), q = onT(out), g = clamp((q[0] - 60) / 205) , e = onC(clamp(g + (f - out) * .55)); dot(c, lerp(q[0], e[0], k), lerp(q[1], e[1], k), 3, col); } } }
  text(c, 'blood', 4, 22, { color: night ? '#ff9a94' : C.red }); text(c, 'tiny filter', 48, 88, { align: 'center' });
  text(c, 'clean blood', 262, 12, { align: 'right', color: night ? '#ff9a94' : C.red }); text(c, 'wee', 222, 132, { color: night ? C.wee : '#8a6300', size: 14 });
  dot(c, 12, 116, 4, C.water); text(c, 'water', 20, 116); dot(c, 12, 133, 4, C.grey); text(c, 'waste', 20, 135);
}
/* b) the bladder. fill 0..1, open 0..1 (ring of muscle), signal 0..1 (message to the brain) */
function drawBladder(c, t, s) {
  const cx = 134, bot = 118, f = s.fill, rx = lerp(27, 47, f), h = lerp(26, 84, f), wall = lerp(9, 3.5, f), top = bot - h;
  const shape = (ix) => { const a = rx - ix, tp = top + ix, b = bot - ix * .6; c.beginPath(); c.moveTo(cx, b); c.bezierCurveTo(cx - a * .7, b, cx - a * 1.15, lerp(b, tp, .35), cx - a * .95, lerp(b, tp, .62));
    c.bezierCurveTo(cx - a * .75, tp - h * .02, cx - a * .3, tp, cx, tp + lerp(7, 0, f)); c.bezierCurveTo(cx + a * .3, tp, cx + a * .75, tp - h * .02, cx + a * .95, lerp(b, tp, .62)); c.bezierCurveTo(cx + a * 1.15, lerp(b, tp, .35), cx + a * .7, b, cx, b); c.closePath(); };
  /* ureters enter low at the back */
  const ey = lerp(bot, top, .32); [-1, 1].forEach(k => tube(c, curve([[cx + k * 80, 0], [cx + k * 80, 36], [cx + k * (rx + 12), ey - 8], [cx + k * (rx - 6), ey]]), 5, '#fbe3a0', '#d3ab45'));
  /* way out */
  const gap = lerp(1.2, 9, s.open); c.fillStyle = '#f3b6a8'; c.fillRect(cx - 9, bot - 4, 18, 40); if (s.open > .05) { c.fillStyle = C.wee; c.fillRect(cx - gap / 2, bot - 6, gap, 44); }
  shape(0); c.fillStyle = '#e79a8c'; c.fill(); c.lineWidth = 1.5; c.strokeStyle = '#b8604f'; c.stroke();
  shape(wall); c.fillStyle = '#fdeae4'; c.fill(); c.save(); shape(wall); c.clip(); const lvl = top + wall + h * .13;   /* a bladder has no air in it: it is always as big as the wee inside, so all of it is yellow. A paler wave shows that it is liquid */ c.fillStyle = '#f7d566'; c.fillRect(cx - 70, 0, 140, H); c.fillStyle = C.wee; c.beginPath(); c.moveTo(cx - 70, H); for (let x = -70; x <= 70; x += 4) c.lineTo(cx + x, lvl + 1.4 * Math.sin(x * .16 + t * 3)); c.lineTo(cx + 70, H); c.fill(); c.restore();
  if (s.open > .05) { c.fillStyle = C.wee; c.fillRect(cx - gap / 2, bot - wall - 1, gap, wall + 4); }
  [-1, 1].forEach(k => { c.beginPath(); c.roundRect(k < 0 ? cx - gap / 2 - 13 : cx + gap / 2, bot + 6, 13, 12, 5); c.fillStyle = C.muscle; c.fill(); });
  if (s.open < .5) [-1, 1].forEach(k => { for (let i = 0; i < 3; i++) { const g = (t * .35 + i / 3 + (k > 0 ? .16 : 0)) % 1; const p = follower([[cx + k * 80, 0], [cx + k * 80, 36], [cx + k * (rx + 8), ey - 8], [cx + k * (rx - 8), ey]])(g); dot(c, p[0], p[1], 2.4, C.weeDark); } });
  /* the wall squeezes from all sides: three arrows */
  if (s.open > .5) { c.globalAlpha = ramp(f, .2, .35); const j = 2 * Math.sin(t * 7), y = lerp(bot, top, .66); [[cx - rx - 5 - j, y, -1, 0], [cx + rx + 5 + j, y, 1, 0], [cx, top - 5 - j, 0, -1]].forEach(([x, z, a, b]) => { c.strokeStyle = night ? ink : C.ink; c.lineWidth = 2.8; c.lineCap = c.lineJoin = 'round'; path(c, [[x + a * 15, z + b * 15], [x, z]]); c.stroke(); path(c, [[x + a * 6 + b * 5, z + b * 6 + a * 5], [x, z], [x + a * 6 - b * 5, z + b * 6 - a * 5]]); c.stroke(); }); c.globalAlpha = 1; }
  if (s.signal > 0) { c.globalAlpha = s.signal; /* the message has its own nerve and its own colour */
    const col = night ? '#c0a8ff' : '#7a4fc6', N = curve([[cx - rx * .5, top + 6], [cx - rx * .72, top - 6], [cx - 47, 14], [cx - 47, 0]]), on = follower(N); c.lineCap = c.lineJoin = 'round'; c.strokeStyle = col; c.lineWidth = 2.2; path(c, N); c.stroke(); [[cx - rx * .86, top + 20], [cx - rx * .1, top + 3]].forEach(p => { path(c, curve([p, [(p[0] + N[0][0]) / 2, (p[1] + N[0][1]) / 2 - 2], N[0]])); c.stroke(); });
    for (let i = 0; i < 3; i++) { const p = on((t * .8 + i / 3) % 1); dot(c, p[0], p[1], 4, col); } text(c, 'to the brain', cx - 38, 11, { color: col }); c.globalAlpha = 1; }
  if (s.open < 1) { c.globalAlpha = 1 - s.open; text(c, 'from the', 4, 64, {}); text(c, 'kidneys', 4, 80, {}); c.globalAlpha = 1; }
  text(c, s.open > .5 ? 'ring opens' : 'ring shut', cx + 24, bot + 13); text(c, 'bladder', cx + rx + 24, bot - 11);
}
let blood, tubes, twigs;
/* the pieces of a mesh that lie inside a box, as a mesh of their own */
function piece(A, what, inside, mat) {
  const g = A.get(what)[0].geometry, P = g.attributes.position, I = g.index.array, keep = [], ok = i => inside(P.getX(i) * 1000, P.getY(i) * 1000, P.getZ(i) * 1000);
  for (let i = 0; i < I.length; i += 3) if (ok(I[i]) && ok(I[i + 1]) && ok(I[i + 2])) keep.push(I[i], I[i + 1], I[i + 2]);
  const n = g.clone(); n.setIndex(keep); const o = new A.THREE.Mesh(n, mat); A.add(o); return o;
}
/* the ends where branches were cut off are dark in the model. Here the branches are not shown, so each end gets a round lid */
function lids(A, what, mat) {
  const T = A.THREE, g = A.get(what)[0].geometry, P = g.attributes.position, C = g.attributes.aCA, ends = [], ball = new T.IcosahedronGeometry(1, 2).attributes, pos = [], nor = [];
  for (let i = 0; i < P.count; i++) if (C.getW(i) < 75) { const p = new T.Vector3().fromBufferAttribute(P, i), e = ends.find(q => q[0].distanceTo(p) < .006); if (e) e.push(p); else ends.push([p]); }
  for (const e of ends) { if (e.length < 4) continue; const m = e.reduce((a, p) => a.add(p), new T.Vector3()).divideScalar(e.length), r = Math.max(...e.map(p => p.distanceTo(m))) * 1.12;
    for (let i = 0; i < ball.position.count; i++) { const n = new T.Vector3().fromBufferAttribute(ball.position, i).normalize(); nor.push(n.x, n.y, n.z); n.multiplyScalar(r).add(m); pos.push(n.x, n.y, n.z); } }
  const o = new T.BufferGeometry(); o.setAttribute('position', new T.BufferAttribute(new Float32Array(pos), 3)); o.setAttribute('normal', new T.BufferAttribute(new Float32Array(nor), 3)); const m = new T.Mesh(o, mat); A.add(m); return m;
}
const both = { f: { at: [0, 932, 0], tall: 440, wide: 230, from: [.1, .03, 1] }, m: { at: [0, 990, 0], tall: 420, wide: 240, from: [.1, .03, 1] } };
const kid = { f: { at: [0, 1072, -30], tall: 190, wide: 200, from: [.1, .03, 1] }, m: { at: [0, 1108, -15], tall: 195, wide: 210, from: [.1, .03, 1] } };
const bl = { f: { at: [0, 800, 10], tall: 175, wide: 150, from: [.35, .06, 1] }, m: { at: [0, 882, 5], tall: 195, wide: 160, from: [.35, .06, 1] } };
const filter = pic('Zoom in: one tiny filter', 'Each kidney has about a million of these.', (c, u, t) => drawFilter(c, t));
const FILL = [14, 23.4], GO = [24.4, 27.6];                  // seconds: filling, emptying
const full = t => t < FILL[1] + .5 ? .06 + .94 * clamp((t - FILL[0]) / (FILL[1] - FILL[0])) : 1 - .94 * ease((t - GO[0]) / (GO[1] - GO[0]));
const bladder = (title, words) => pic(title, words, (c, u, t) => drawBladder(c, t, { fill: full(t), open: ramp(t, 23.7, 24.3), signal: ramp(t, 19.1, 19.6) * (1 - ramp(t, 23.6, 24.1)), t }));
BX.story({
  id: 'wee', layer: 'organs', name: 'How wee is made', files: ['blood'],
  show: /^organs\/(kidneys|ureters|bladder)$|^blood\/(aorta|venacava)$/,   // the small tubes of the kidneys are cut out of the trunk's tubes in start()
  steps: [
    { s: 4.5, say: 'Blood flows into your two kidneys to be cleaned.', cam: kid },
    { s: 5, say: 'Tiny filters clean it. Most of the water goes back into your blood.', pic: filter },
    { s: 4.5, say: 'Waste and spare water are left over. That is wee! It moves down two tubes.', cam: both, pic: filter },
    { s: 5, say: 'Your bladder holds the wee. It stretches as it fills up.', cam: bl, pic: bladder('Zoom in: your bladder', 'A ring of muscle keeps the wee in.') },
    { s: 4.5, say: 'It sends a message to your brain. Time to find a toilet!', pic: bladder('Zoom in: a full bladder', 'The stretchy wall sends the message.') },
    { s: 4.5, say: 'On the toilet, the ring opens and your bladder squeezes the wee out.', pic: bladder('Zoom in: having a wee', 'The ring opens and the wall squeezes.') }
  ],
  start(A) {
    const near = up => (x, y, z) => { const q = Math.abs(x), c = x > 0 ? A.pick(1088, 1119) : A.pick(1068, 1105); return q > (up ? 0 : 3) && q < 64 && Math.abs(y - c) < (q < 26 ? 17 : 24) && z < (up ? A.pick(24 - 1.35 * Math.max(0, q - 18), 64 - 1.65 * Math.max(0, q - 12)) : A.pick(5, 32) - A.pick(.65, .9) * Math.max(0, q - 20)); };
    twigs = [piece(A, 'blood/arteries_trunk', near(false), A.mat('#c9303a', { gloss: .5 })), piece(A, 'blood/veins_trunk', near(true), A.mat('#3567c8', { gloss: .5 })), lids(A, 'blood/aorta', A.mat('#c9303a', { gloss: .5 })), lids(A, 'blood/venacava', A.mat('#3567c8', { gloss: .5 }))];
    blood = [A.pick([[2, 1190, -28], [2, 1130, -20], [6, 1096, -16], [28, 1090, -20], [44, 1088, -31], [54, 1087, -46]], [[2, 1230, -8], [2, 1165, 2], [8, 1126, 4], [30, 1121, 2], [44, 1119, -6], [58, 1119, -24]]),
      A.pick([[2, 1190, -28], [2, 1125, -20], [-6, 1080, -15], [-28, 1072, -18], [-44, 1065, -28], [-56, 1065, -44]], [[2, 1230, -8], [2, 1155, 2], [-8, 1112, 4], [-31, 1108, 2], [-44, 1106, -5], [-60, 1104, -24]])].map(p => A.way(p));
    tubes = [A.pick([[42, 1094, -38], [33, 1070, -24], [34, 1046, -16], [37, 1022, -10], [40, 997, -3], [41, 973, 2], [41, 948, 9], [41, 924, 15], [41, 899, 20], [43, 875, 3], [53, 850, -15], [47, 826, -17], [28, 808, -8]], [[47, 1126, -16], [39, 1108, -5], [36, 1089, 2], [37, 1068, 5], [38, 1049, 7], [38, 1029, 8], [37, 1009, 9], [38, 990, 13], [38, 969, 9], [42, 950, -6], [50, 930, -18], [43, 910, -18], [26, 897, -12]]),
      A.pick([[-43, 1072, -36], [-35, 1050, -22], [-35, 1026, -13], [-38, 1005, -6], [-41, 982, 1], [-41, 960, 6], [-42, 937, 11], [-45, 914, 16], [-46, 892, 17], [-45, 870, -1], [-54, 847, -17], [-45, 824, -17], [-28, 808, -8]], [[-47, 1111, -16], [-41, 1094, -9], [-36, 1075, 2], [-38, 1057, 6], [-38, 1038, 7], [-38, 1020, 8], [-39, 1002, 9], [-44, 983, 12], [-40, 965, 6], [-44, 946, -8], [-50, 928, -19], [-42, 909, -18], [-26, 897, -12]])].map(p => A.way(p));
  },
  tick(A, k, u, t) {
    twigs.forEach(q => { q.visible = k < 3; });
    const away = 1 - .8 * ramp(t, 14, 15); if (k > 2) A.see(/^blood\/(aorta|venacava)$/, away);
    if (k === 0) for (const w of blood) for (let i = 0; i < 3; i++) for (let j = 0; j < 6; j++) { const q = (u * 2.4 + i / 3) % 1 - j * .02; if (q > .001) { const p = w(q), shown = 1 - ramp(p[0], -40, -34) * (1 - ramp(p[0], -15, -9)); if (shown > .05) A.spark(p, '#ffd0c4', 13 * (1 - j / 8) * shown); } }   // the red tube to the right kidney runs behind the big blue one
    if (k <= 1) A.glow('organs/kidneys', '#ffb52e', (k ? .45 : .45 * ramp(u, .4, 1)) * (.8 + .2 * Math.sin(t * 3)));
    if (k >= 2 && k <= 4) tubes.forEach((w, j) => { for (let i = 0; i < 3; i++) A.trail(w, (t * .32 + i / 3 + j * .17) % 1, '#ffd23f', 13); });
    const f = full(t), big = lerp(1, A.pick(1.45, 1.22), f); A.move('organs/bladder', { size: [big, big, big], about: A.pick([0, 743, 21], [0, 823, -1]) });
    A.glow('organs/bladder', '#ffd23f', .75 * f + (k === 4 ? .2 * Math.sin(t * 6) : 0));
  }
});
})();
