/* HOT AND COLD. Facts and sources: notes/hotcold.md */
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
/* hot, cold 0..1 ; sweat 0..1 how much sweating ; t drives small motion */
function drawSkin(c, t, s) {
  const top = 56, hairs = [62, 206], surf = x => { let y = top; hairs.forEach(h => { y -= 11 * s.pull * Math.exp(-((x - h - 2) ** 2) / 130); }); return y; };
  c.fillStyle = mix(mix('#f4f8fa', '#ffe9cf', s.hot), '#dcecfb', s.cold); c.fillRect(0, 0, W, 90);
  const edge = []; for (let x = 0; x <= W; x += 3) edge.push([x, surf(x)]); edge.push([W, surf(W)]);
  const body = (d, col) => { path(c, [...edge.map(p => [p[0], p[1] + d]), [W, H], [0, H]], true); c.fillStyle = col; c.fill(); };
  body(0, mix(mix(C.skin, '#f7b79c', s.hot), '#ecd3c8', s.cold)); body(15, mix(mix('#f9ddca', '#f8c9b2', s.hot), '#efe0da', s.cold)); c.fillStyle = C.fat; c.fillRect(0, 134, W, 16);
  path(c, edge); c.strokeStyle = C.skinLine; c.lineWidth = 2; c.stroke();
  /* blood tube: wide when hot, narrow when cold. It sits under the outer skin, never in it */
  const w = lerp(lerp(6, 12, s.hot), 2.6, s.cold), v = curve([[-4, 126], [30, 120], [66, 122], [98, 100], [134, 84], [168, 100], [204, 122], [238, 120], [272, 126]]); tube(c, v, w, C.red, '#a4262b');
  const on = follower(v); for (const [many, fast, k] of [[12, .12, 1 - s.cold], [8, .045, s.cold]]) { c.globalAlpha = k; if (k > .02) for (let i = 0; i < many; i++) { const p = on((t * fast + i / many) % 1); dot(c, p[0], p[1], Math.max(1.05, w * .22), '#f7a3a0'); } } c.globalAlpha = 1;   // in the cold less blood, and slower, but never none
  /* hairs, their roots and pulling muscles */
  hairs.forEach(h => { const a = lerp(.62, .06, s.pull), rx = h - 9 * lerp(1, .15, s.pull) - 1, ry = 110 - 6 * s.pull, sx = h + 2, sy = surf(h + 2);
    c.lineCap = 'round'; path(c, [[sx, sy], [rx, ry]]); c.strokeStyle = '#e0a98c'; c.lineWidth = 9; c.stroke(); dot(c, rx, ry, 7, '#e0a98c');
    path(c, [[rx, ry - 1], [sx, sy], [sx + 40 * Math.sin(a), sy - 40 * Math.cos(a)]]); c.strokeStyle = '#6b4a35'; c.lineWidth = 2.6; c.lineJoin = 'round'; c.stroke();
    const m = [[rx + 5, ry - 6], [h + 30, surf(h + 30) + 17]]; path(c, m); c.strokeStyle = s.pull > .2 ? '#c2393a' : C.muscle; c.lineWidth = lerp(4, 6.5, s.pull); c.stroke(); });
  /* heat leaves through all of the warm skin, later mostly with the sweat */
  const wave = (x, g, k) => { c.strokeStyle = `rgba(230,120,60,${.85 * k * Math.sin(Math.PI * g)})`; c.lineWidth = 2; const y = 44 - g * 26; path(c, curve([[x, y], [x + 3, y - 4], [x - 1, y - 8], [x + 2, y - 12]], 6)); c.stroke(); };
  if (s.hot > .02) [20, 44, 104, 134, 164, 250].forEach((x, i) => wave(x, (t * .4 + i * .37) % 1, s.hot * (1 - .8 * s.sweat)));
  /* sweat gland: a coil deep down and a tube to a pore */
  const gx = 134, coil = []; for (let i = 0; i <= 90; i++) { const a = i / 90 * TAU * 3.2; coil.push([gx + (3 + i * .1) * Math.cos(a), 119 + (2 + i * .07) * Math.sin(a)]); }
  c.lineCap = 'round'; const duct = curve([[gx, 110], [gx + 4, 98], [gx - 3, 86], [gx + 3, 74], [gx, surf(gx)]]); [['#4f7fae', 6], [mix('#d9ebfb', '#7fc0f5', s.sweat), 3.6]].forEach(([col, lw]) => { c.strokeStyle = col; c.lineWidth = lw; path(c, coil); c.stroke(); path(c, duct); c.stroke(); });
  if (s.sweat > .02) { const od = follower(duct); c.globalAlpha = s.sweat; for (let i = 0; i < 4; i++) { const p = od((t * .5 + i / 4) % 1); dot(c, p[0], p[1], 2, '#1f78cf'); }
    const sz = 7 + 1.5 * Math.sin(t * 1.3); c.beginPath(); c.ellipse(gx, surf(gx), sz * 1.5, sz, 0, Math.PI, TAU); c.fillStyle = 'rgba(70,150,230,.85)'; c.fill();
    for (let i = 0; i < 4; i++) { const g = (t * .45 + i / 4) % 1; wave(gx - 14 + i * 9 + 3 * Math.sin(g * 7 + i), g, 1); } c.globalAlpha = 1; }
  const L = (s1, x, y, k, al) => { if (k > .05) { c.globalAlpha = clamp(k); text(c, s1, x, y, { align: al || 'center', lit: true }); c.globalAlpha = 1; } };
  L('heat leaves', 192, 14, Math.max(s.sweat, s.hot), 'center'); L('sweat', 100, 45, s.sweat, 'center'); L('hot', 6, 12, s.hot, 'left'); L('cold', 6, 12, s.cold, 'left');
  L('goosebump', hairs[1] - 48, 34, s.pull, 'center'); if (s.pull > .05) { c.globalAlpha = s.pull; path(c, [[hairs[1] - 12, 38], [hairs[1] - 3, 44]]); c.strokeStyle = C.ink; c.lineWidth = 1.6; c.stroke(); c.globalAlpha = 1; } L('tiny', 240, 93, s.pull, 'center'); L('muscle', 240, 107, s.pull, 'center'); L('blood', 5, 101, 1, 'left'); L('fat', 262, 142, 1, 'right'); L('sweat gland', gx, 142, 1 - s.pull, 'center');
}
let drops, bumps, hairs;
/* points spread over a piece of the skin: [place, direction, colour and shade of the skin there]. The same ones every time */
function spread(A, what, inside, gap) {
  const m = A.get(what)[0], g = m.geometry, P = g.attributes.position, N = g.attributes.normal, I = g.index.array, S = 1000, out = [], v = i => [P.getX(i) * S, P.getY(i) * S, P.getZ(i) * S];
  let no = 0; for (let i = 0; i < I.length; i += 3) { const a = v(I[i]); if (!inside(a)) continue; const b = v(I[i + 1]), d = v(I[i + 2]), e = b.map((q, j) => q - a[j]), f = d.map((q, j) => q - a[j]);
    const area = Math.hypot(e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]) / 2, tries = area * 3 / (gap * gap);
    for (let j = 0; j < tries; j++) { if (A.rnd(no++) > tries - j) continue; let r = A.rnd(no++), s = A.rnd(no++); if (r + s > 1) { r = 1 - r; s = 1 - s; }
      const p = a.map((q, h) => q + e[h] * r + f[h] * s); if (out.some(o => Math.hypot(o[0][0] - p[0], o[0][1] - p[1], o[0][2] - p[2]) < gap)) continue;
      const w = [1 - r - s, r, s], here = B => [0, 1, 2, 3].map(h => w.reduce((sum, x, q) => sum + x * B.array[I[i + q] * B.itemSize + h], 0)), n = here(N).slice(0, 3), l = Math.hypot(...n) || 1; out.push([p, n.map(q => q / l), here(g.attributes.aCA)]); } }
  return out;
}
/* many little domes in one object: round drops, or low bumps that run out into the skin. set(i => [width, height, slide down]) in mm */
function domes(A, list, mat, round) {
  const T = A.THREE, seg = round ? 9 : 14, ring = round ? [[1, 0], [.95, .35], [.7, .75], [.35, .95], [0, 1]] : [1, .82, .64, .46, .28, .12, 0].map(r => [r, .5 + .5 * Math.cos(Math.PI * r) - (r === 1 ? .05 : 0)]), per = seg * ring.length, pos = new Float32Array(list.length * per * 3), nor = new Float32Array(pos.length), idx = [];
  const side = list.map(([, n]) => { const a = new T.Vector3(...n), b = new T.Vector3(0, 1, 0).cross(a); if (b.length() < .1) b.set(1, 0, 0); b.normalize(); return [b, a.clone().cross(b), a]; });
  list.forEach((_, i) => { for (let r = 0; r < ring.length - 1; r++) for (let s = 0; s < seg; s++) { const a = i * per + r * seg + s, b = i * per + r * seg + (s + 1) % seg; idx.push(a, b, a + seg, b, b + seg, a + seg); } });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('normal', new T.BufferAttribute(nor, 3)); g.setIndex(idx); if (!round) { const c = new Uint8Array(list.length * per * 4); list.forEach((e, i) => { for (let j = 0; j < per; j++) c.set([e[2][0], e[2][1], e[2][2], e[2][3] * (j < seg * 2 ? .9 : 1)], (i * per + j) * 4); }); g.setAttribute('aCA', new T.BufferAttribute(c, 4, true)); } const o = new T.Mesh(g, mat); o.frustumCulled = false;
  o.set = f => { let q = 0; list.forEach(([p], i) => { const [w, h, down] = f(i), [b, c, n] = side[i]; for (let r = 0; r < ring.length; r++) for (let s = 0; s < seg; s++) { const a = s / seg * TAU, x = Math.cos(a) * ring[r][0] * w, y = Math.sin(a) * ring[r][0] * w - 0, z = ring[r][1] * h; const e = round ? ring[r][0] * 1.4 : h / w * Math.PI / 2 * Math.sin(Math.PI * ring[r][0]), nx = Math.cos(a) * e, ny = Math.sin(a) * e, nz = round ? .25 + ring[r][1] : 1;
    const l = Math.hypot(nx, ny, nz); ['x', 'y', 'z'].forEach((k, j) => { pos[q + j] = (p[j] + b[k] * x + c[k] * (y - down) + n[k] * z) / 1000; nor[q + j] = (b[k] * nx + c[k] * ny + n[k] * nz) / l; }); q += 3; } }); g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true; };
  return o;
}
const body = { f: { at: [0, 1400, 0], tall: 560, wide: 470, from: [.15, .03, 1] }, m: { at: [0, 1455, 0], tall: 560, wide: 470, from: [.15, .03, 1] } };
const face = { f: { at: [0, 1575, 60], tall: 195, wide: 180, from: [.35, .05, 1] }, m: { at: [0, 1628, 48], tall: 195, wide: 180, from: [.35, .05, 1] } };
const arm = { f: { at: [292, 990, 8], tall: 118, wide: 108, from: [.6, .05, 1] }, m: { at: [236, 1010, 0], tall: 118, wide: 108, from: [.6, .05, 1] } };
/* one state for the drawing and the 3D body. Steps start at 0, 5, 9, 13, 18 and 22 seconds */
const now = t => ({ hot: ramp(t, .3, 2) * (1 - ramp(t, 11, 13.4)), cold: ramp(t, 13.4, 15), sweat: ramp(t, 5.2, 6.4) * (1 - ramp(t, 11.2, 12.8)), pull: ramp(t, 18.8, 21.4), t });
const skin = (title, words) => pic(title, words, (c, u, t) => drawSkin(c, t, now(t)));
BX.story({
  id: 'hotcold', layer: 'skin', name: 'Hot and cold',
  steps: [
    { s: 5, say: 'Phew, you are hot! Blood tubes in your skin get wider and let heat out.', cam: body, pic: skin('Zoom in: inside hot skin', 'More warm blood flows near the top. A tiny spot in your brain is in charge of this.') },
    { s: 4, say: 'Sweat comes out of tiny holes in your skin.', cam: face, pic: skin('Zoom in: a sweat gland', 'It pushes sweat up a tiny tube.') },
    { s: 4, say: 'As the sweat dries, it takes heat away. You cool down.', pic: skin('Zoom in: sweat drying', 'The sweat turns into vapour in the air.') },
    { s: 5, say: 'Brr, now you are cold! The blood tubes get narrow to keep heat in.', cam: body, pic: skin('Zoom in: inside cold skin', 'Less warm blood flows near the top. Shivering helps too: shaking muscles make heat.') },
    { s: 4, say: 'Tiny muscles pull the hairs on your arm up straight.', cam: arm, pic: skin('Zoom in: tiny hair muscles', 'Each little hair has its own muscle.') },
    { s: 4, say: 'The skin rises round each hair. Goosebumps!', pic: skin('Zoom in: a goosebump', 'This keeps furry animals warm. Our hairs are too thin to help much.') }
  ],
  start(A) {
    const y = A.pick(1584, 1638), z = A.pick(45, 33);
    drops = spread(A, 'skin/head', p => p[1] > y && p[1] < y + 44 && Math.abs(p[0]) < 62 && p[2] > z, 10); this.drops = A.add(domes(A, drops, A.mat('#5fb2ee', { see: .75, gloss: 1 }), true)) || this.drops;
    const c = A.pick(arm.f, arm.m).at; bumps = spread(A, 'skin/skin', p => p[0] > c[0] - 60 && p[0] < c[0] + 70 && Math.abs(p[1] - c[1]) < 85, 6.5);
    this.bumps = A.add(domes(A, bumps, A.get('skin/skin')[0].material)); this.up = -1;
    const T = A.THREE, g = new T.BufferGeometry(), root = BX.lin('#8d6448'), tip = BX.lin('#cfa588'), tint = new Float32Array(bumps.length * 6); for (let i = 0; i < tint.length; i += 6) { root.toArray(tint, i); tip.toArray(tint, i + 3); }   // paler towards the tip, so the hairs look fine
    g.setAttribute('position', new T.BufferAttribute(new Float32Array(tint.length), 3)); g.setAttribute('color', new T.BufferAttribute(tint, 3)); hairs = new T.LineSegments(g, new T.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: .55 })); hairs.frustumCulled = false; A.add(hairs);
  },
  stop() { this.bumps.material = null; },   // it is the skin's own and stays
  tick(A, k, u, t) {
    const s = now(t), all = /^skin\/(skin|head|hands|feet)$/; if (s.hot > .01) { A.tint(all, '#ffb3a0', .55 * s.hot); A.tint('skin/head', '#ffa898', .7 * s.hot, A.pick([44, 1511, 88], [44, 1563, 75]), 38); } else if (s.cold > .01) A.tint(all, '#e6ecf7', .5 * s.cold);   // pink when hot, a little pale when cold
    if (k === 3) { const q = ramp(t, 14.2, 15) * (1 - ramp(t, 17.4, 18)); A.body.position.x = .0013 * q * Math.sin(t * 50); A.body.rotation.z = .0009 * q * Math.sin(t * 50 + 1); }   // shivering
    this.drops.visible = s.sweat > .01; if (this.drops.visible) this.drops.set(i => { const w = (1.4 + 1.9 * A.rnd(i + 900)) * ramp(t, 5.2 + 1.8 * A.rnd(i + 500), 7 + 1.8 * A.rnd(i + 500)) * (1 - ramp(t, 9.4 + 2 * A.rnd(i + 700), 10.8 + 2 * A.rnd(i + 700))); return [w, w * .7, 5 * A.rnd(i + 300) * ramp(t, 7, 10)]; });
    const close = k > 3; this.bumps.visible = close && s.pull > .01; hairs.visible = close;
    if (this.bumps.visible && this.up !== s.pull) { this.up = s.pull; this.bumps.set(() => [2.3, .55 * s.pull, 0]); }
    if (close) { const P = hairs.geometry.attributes.position, a = lerp(1.15, .12, s.pull); bumps.forEach(([p, n], i) => { const base = p.map((q, j) => q + n[j] * .5 * s.pull), d = [n[0] * Math.cos(a), n[1] * Math.cos(a) - Math.sin(a), n[2] * Math.cos(a)], L = 4 + 2 * A.rnd(i + 40); P.setXYZ(i * 2, ...base.map(q => q / 1000)); P.setXYZ(i * 2 + 1, ...base.map((q, j) => (q + d[j] * L) / 1000)); }); P.needsUpdate = true; }
  }
});
})();
