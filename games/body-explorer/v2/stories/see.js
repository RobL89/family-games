/* HOW YOU SEE. The left eye cut open (models/eye.js), light from an apple, the upside-down picture and the way of the signals to the brain. Facts and sources: notes/see.md */
(function () {
  'use strict';
  const { sqrt, sin, cos, PI, min, max, abs, floor } = Math;
  const LEAF = '#3f9a3a', RED = '#dd3a2e', LIGHT = '#f7b500', LEFT = '#ffb300', RIGHT = '#17a9c4';
  const E0 = [30, 1596, 60], AR = 11, FAR = 78, M = .26;        // middle of the eye (man), radius of the apple, its distance, size of the picture on the retina compared with the apple
  const her = [0, -54, 13], at = (A, p) => A.pick([p[0] + her[0], p[1] + her[1], p[2] + her[2]], p);   // the head is the same size in both bodies, only moved
  const cam = (p, tall, wide, from) => ({ m: { at: p, tall, wide, from }, f: { at: p.map((v, i) => v + her[i]), tall, wide, from } });
  const soft = (a, b, x) => { const t = max(0, min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  /* pupil size in mm (radius) during step 2: middling, wide in dim light, small in bright light */
  const pupil = s => 2.4 + 1.4 * soft(1.3, 2.1, s) - 2.2 * soft(2.8, 3.3, s) + .8 * soft(4.4, 4.9, s);
  /* one ray: apple > cornea > lens > retina. Two thirds of the bending is at the cornea, one third at the lens; all rays from one point meet again in one point */
  function ray(h, c) {
    const zc = 5.1 + sqrt(7.9 * 7.9 - c * c), zl = 6.4, yi = -M * h, zi = -sqrt(9.7 * 9.7 - yi * yi), d1 = zc - zl, d2 = zl - zi, s0 = (c - h) / (FAR - zc), s1 = (s0 + 2 * (yi - c) / d2) / (3 + 2 * d1 / d2);
    return [[h, FAR - 4], [c, zc], [c + s1 * d1, zl], [yi, zi]].map(([y, z]) => [E0[0], E0[1] + y, E0[2] + z]);
  }
  /* a flat apple, r = its radius on the canvas */
  function apple(c, x, y, r) {
    c.save(); c.translate(x, y); c.scale(r / 14, r / 14); c.lineWidth = 1.8; c.lineCap = 'round'; c.strokeStyle = '#6b4426'; c.beginPath(); c.moveTo(0, -9); c.quadraticCurveTo(0, -14, 2.5, -17); c.stroke();
    c.fillStyle = LEAF; c.beginPath(); c.moveTo(1.5, -13); c.quadraticCurveTo(5, -19.5, 12, -16.5); c.quadraticCurveTo(8, -10.5, 1.5, -13); c.fill();
    c.fillStyle = RED; c.beginPath(); c.moveTo(0, -9.5); c.bezierCurveTo(6, -14, 15, -11, 14, -1); c.bezierCurveTo(13, 8, 7, 14.5, 0, 12); c.bezierCurveTo(-7, 14.5, -13, 8, -14, -1); c.bezierCurveTo(-15, -11, -6, -14, 0, -9.5); c.fill();
    c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.ellipse(-7, -4, 2.2, 4.4, .35, 0, 7); c.fill(); c.restore();
  }

  let X; // everything made in start()
  function start(A) {
    const T = A.THREE, P = p => at(A, p), g = new T.Group(); X = { g }; A.add(g);
    const eye = P(E0), ap = P([E0[0], E0[1], E0[2] + FAR]);
    /* the apple: skin, stalk and leaf */
    const L = [], mm = v => v / 1000; for (let i = 0; i <= 36; i++) { const a = i / 36 * PI, r = AR * (1.02 + .06 * cos(2 * a)) * sin(a) * (1 - .1 * soft(1.6, 3, a)); L.push(new T.Vector2(mm(max(0, r)), mm(-AR * .92 * cos(a) - 2.9 * Math.exp(-((PI - a) ** 2) / .12) + 1.6 * Math.exp(-(a * a) / .08)))); }
    const fruit = X.apple = new T.Group(); fruit.add(new T.Mesh(new T.LatheGeometry(L, 40), A.mat('#cf2f27', { both: true, gloss: .6 }))); fruit.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([[0, 6.6, 0], [.3, 9.6, 0], [1.5, 12.4, .4]].map(A.v)), 10, mm(.75), 8), A.mat('#6b4426', { gloss: 0 })));
    const leaf = new T.Mesh(new T.SphereGeometry(mm(1), 18, 10), A.mat('#4aa344')); leaf.scale.set(2.5, .6, 4.6); leaf.position.copy(A.v([1, 11.2, -4.6])); leaf.rotation.x = .35; fruit.add(leaf); fruit.position.copy(A.v(ap)); fruit.rotation.y = 1.2; g.add(fruit);
    /* drawn before the faint outline of the head (5.5), which would hide them. A bundle of light rays in one piece: `N` slices along the way, so any stretch of it can be shown */
    const N = 90, bundle = (lines, r, colour) => {
      const pos = [], idx = [], S = 7, all = lines.map(l => { const w = A.way(l), q = l.slice(1).map((p, i) => Math.hypot(p[0] - l[i][0], p[1] - l[i][1], p[2] - l[i][2])); return { l, q }; });
      const place = ({ l, q }, u) => { const s = min(q.length - 1e-6, u * q.length), i = floor(s), f = s - i; return l[i].map((v, k) => v + (l[i + 1][k] - v) * f); };
      all.forEach(o => { for (let i = 0; i <= N; i++) { const a = A.v(place(o, max(0, i - .5) / N)), b = A.v(place(o, min(N, i + .5) / N)), d = b.sub(a).normalize(), s = new T.Vector3(1, 0, 0).cross(d).normalize(), v = s.clone().cross(d), c = A.v(place(o, i / N)); for (let j = 0; j < S; j++) { const t = j / S * 2 * PI; pos.push(...c.clone().addScaledVector(s, mm(r) * cos(t)).addScaledVector(v, mm(r) * sin(t)).toArray()); } } });
      for (let i = 0; i < N; i++) for (let m = 0; m < lines.length; m++) { const o = (m * (N + 1) + i) * S; for (let j = 0; j < S; j++) { const a = o + j, b = o + (j + 1) % S; idx.push(a, b, a + S, b, b + S, a + S); } }
      const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); G.setIndex(idx); const m = new T.Mesh(G, new T.MeshBasicMaterial({ color: new T.Color(colour).convertSRGBToLinear(), transparent: true, depthWrite: false, toneMapped: false, side: T.DoubleSide })); m.renderOrder = 5.3; m.frustumCulled = false; g.add(m);
      const slice = lines.length * S * 6; m.userData.show = (a, b, op) => { const i = floor(A.clamp(a, 0, 1) * N), j = floor(A.clamp(b, 0, 1) * N); m.visible = op > .01 && j > i; G.setDrawRange(i * slice, (j - i) * slice); m.material.opacity = op; }; return m;
    };
    const rays = h => [-1.3, 0, 1.3].map(c => ray(h, c).map(P)), up = rays(8.3), lo = rays(-8.3);
    X.thin = [bundle(up, .1, LEAF), bundle(lo, .1, RED)]; X.wide = [bundle(up.map(l => l.slice(0, 2)), .32, LEAF), bundle(lo.map(l => l.slice(0, 2)), .32, RED)];
    X.sun = bundle([0, 1, 2, 3].map(j => { const e = [ap[0] - 5 + j * 3.2, ap[1] + 9 - abs(j - 1.5) * 1.4, ap[2] + 3]; return [[e[0] + 8, e[1] + 42, e[2] + 20], e]; }), .4, LIGHT);
    /* the picture on the retina: what was up is down, what was left is right */
    const cv = document.createElement('canvas'); cv.width = cv.height = 256; apple(cv.getContext('2d'), 128, 142, 96); const tx = new T.CanvasTexture(cv); tx.encoding = T.sRGBEncoding; const n = 16, pos = [], uv = [], ix = [], S = AR * M * 128 / 96, off = 14 / 96 * AR * M;
    for (let i = 0; i <= n; i++) for (let j = 0; j <= n; j++) { const x = (j / n * 2 - 1) * S, y = -(i / n * 2 - 1) * S - off; pos.push(mm(x), mm(y), mm(-sqrt(9.62 ** 2 - x * x - y * y))); uv.push(j / n, i / n); if (i < n && j < n) { const q = i * (n + 1) + j; ix.push(q, q + 1, q + n + 1, q + 1, q + n + 2, q + n + 1); } }
    const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); G.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); G.setIndex(ix); X.pic = new T.Mesh(G, new T.MeshBasicMaterial({ map: tx, transparent: true, side: T.DoubleSide, depthWrite: false, toneMapped: false })); X.pic.position.copy(A.v(eye)); X.pic.renderOrder = 5.2; g.add(X.pic);
    /* a copy of the coloured ring whose hole can grow and shrink (the ring of the model itself stays as it is) */
    const src = A.get('eye/colourring')[0], q = src.geometry, o = q.attributes.position, col = q.attributes.aCA, C = new Float32Array(o.count * 3), H = new T.BufferGeometry(), lin = v => v < .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; for (let i = 0; i < o.count; i++) { C[i * 3] = lin(col.array[i * 4] / 255); C[i * 3 + 1] = lin(col.array[i * 4 + 1] / 255); C[i * 3 + 2] = lin(col.array[i * 4 + 2] / 255); }
    X.rest = Float32Array.from(o.array.subarray(0, o.count * 3)); H.setAttribute('position', new T.BufferAttribute(X.rest.slice(), 3)); H.setAttribute('normal', new T.BufferAttribute(q.attributes.normal.array.slice(), q.attributes.normal.itemSize, true)); H.setAttribute('color', new T.BufferAttribute(C, 3)); H.setIndex(new T.BufferAttribute(q.index.array.slice(), 1)); const im = A.mat('#ffffff', { gloss: .4 }); im.vertexColors = true; X.iris = A.name(new T.Mesh(H, im), 'colourring'); g.add(X.iris);
    X.open = r1 => { const a = X.iris.geometry.attributes.position, R = .0068, r0 = .0024, cx = mm(eye[0]), cy = mm(eye[1]); for (let i = 0; i < a.count; i++) { const x = X.rest[i * 3] - cx, y = X.rest[i * 3 + 1] - cy, r = Math.hypot(x, y) || 1e-6, w = mm(r1) + (r - r0) / (R - r0) * (R - mm(r1)); a.array[i * 3] = cx + x * w / r; a.array[i * 3 + 1] = cy + y * w / r; } a.needsUpdate = true; };
    /* light-catching cells under the picture, and the way of their signals over the retina to the pale disc and into the nerve */
    const wall = (x, y, r) => P([E0[0] + x, E0[1] + y, E0[2] - sqrt((r || 9.7) ** 2 - x * x - y * y)]);
    X.cells = Array.from({ length: 22 }, (_, i) => { const a = i * 2.4, r = 2.7 * sqrt((i + .5) / 22); return [r * cos(a), r * sin(a) - .3]; });
    X.out = [0, 4, 8, 11, 15, 18, 21].map(i => { const [x, y] = X.cells[i]; return A.way([wall(x, y), wall((x - 2.65) / 2, (y + .27) / 2 + (y > 0 ? 1 : -1), 9.6), wall(-2.6, .27, 9.5), P([27, 1596.3, 48.4]), P([26.6, 1596.5, 45.5]), P([25.6, 1597, 40]), P([22, 1598.8, 32.5])]); }); X.cells = X.cells.map(([x, y]) => wall(x, y));
    /* s = side of the eye (1 left, -1 right), t = side of the brain. Fibres from the nose half of each retina cross over, the others stay on their own side */
    X.ways = [[1, 1], [-1, 1], [1, -1], [-1, -1]].map(([s, t]) => { const o = s === t ? .7 : -.7; return { t, w: A.way([[30 * s, 1596, 50.4], [(27.6 + o) * s, 1596.3, 46], [(25.6 + o) * s, 1597, 40], [(22 + o) * s, 1598.8, 32.5], [(17.4 + o) * s, 1602, 25.5], [(12 + o) * s, 1606, 19.5], [(6.6 + o) * s, 1609.6, 15], s === t ? [4.4 * s, 1611, 11.5] : [0, 1611.2, 11.6], [5.6 * t, 1611.8, 7.6], [9.4 * t, 1613, 3.6], [14.6 * t, 1615.4, -3], [19.4 * t, 1617.8, -10.4], [22.4 * t, 1620.6, -24], [32 * t, 1625, -40], [30 * t, 1630, -60], [19 * t, 1632, -77], [8 * t, 1631, -89]].map(P)) }; });
    X.home = [1, -1].map(t => [[9 * t, 1631, -88], [13 * t, 1637, -80], [12 * t, 1623, -82]].map(P));
  }

  const WHOLE = /^brain\/(eye_white|iris|pupil|cornea|optic)$/, CUT = /^eye\/(sclera|choroid|retina|retinaarteries|retinaveins|ciliary|lensthreads|opticcut)$/, BRAIN = /^brain\/(brainL|brainR|cerebellum|stem)$/;
  function tick(A, k, u, t) {
    const S = A.smooth, s = t - [0, 4.5, 9.7, 14.2, 18.2, 23][k], last = k === 5, open = k === 0 ? 0 : k === 1 ? S(.1, .8, s) : last ? 1 - S(.1, .9, s) : 1;
    /* the opened eye waits inside the whole one, which then fades away, and come back for the way to the brain */
    const cut = open > .015 ? 1 : 0; A.see(WHOLE, 1 - open); A.see(CUT, cut); A.see('eye/colourring', 0); A.see('eye/clearwindow', .3 * cut); A.see('eye/lens', .42 * cut); A.see(BRAIN, last ? .13 * S(.3, 1.6, s) : 0); A.outline(1 - open); X.iris.visible = !!cut; X.open(k === 1 ? pupil(s) : 2.4);
    if (k === 0 || last) A.glow('brain/optic', '#ffc93a', .35);
    /* light */
    X.apple.visible = !last || s < .8; X.sun.userData.show(S(2, 3, s), S(.3, 1.3, s), k === 0 ? .95 : 0); X.wide.forEach(m => m.userData.show(0, S(1.6, 3.2, s), k === 0 ? .9 : k === 1 ? .9 * (1 - S(.5, 1, s)) : 0)); if (k === 1) X.wide.forEach(m => m.userData.show(0, 1, .9 * (1 - S(.5, 1, s))));
    const far = k < 1 ? 1 / 3 : k === 1 ? 1 / 3 + S(.6, 1.7, s) / 3 : k === 2 ? 2 / 3 + S(1.3, 2.9, s) / 3 : 1; X.thin.forEach(m => m.userData.show(0, far, k === 0 ? 0 : k === 1 ? .9 * S(.5, 1, s) : k === 4 ? .4 : last ? 0 : .9));
    if (k === 2) { A.glow('eye/clearwindow', '#4aa9dd', .8 * S(.7, 1.2, s) * S(2.4, 1.8, s)); A.glow('eye/lens', '#4aa9dd', .8 * S(1.6, 2.1, s) * S(4, 3, s)); }
    X.pic.visible = k === 3 || k === 4; X.pic.material.opacity = k === 3 ? S(.1, 1.2, s) : .6;
    /* signals start in the cells and leave through the nerve */
    if (k === 4) { X.cells.forEach((p, i) => { const b = max(0, sin(s * 5 + i * 1.9)); A.spark(p, '#fff3b0', .5 + .8 * b * S(.1, .6, s)); });
      X.out.forEach((w, i) => { for (let n = 0; n < 5; n++) { const q = (s - .8) * .5 - (i % 4) * .05 - n * .2; if (q > 0) A.spark(w(q % 1), LEFT, 1.15 * S(0, .06, q % 1) * S(1, .9, q % 1) + .01); } }); }
    /* four streams: to each side of the brain come signals from both eyes */
    if (last) { X.ways.forEach(({ t: side, w }) => { for (let n = 0; n < 8; n++) { const q = (s - .7) * .42 - n / 8; if (q > 0) A.spark(w(q % 1), side > 0 ? LEFT : RIGHT, 9 * S(0, .04, q % 1) * S(1, .95, q % 1) + .01); } });
      X.home.forEach((h, j) => h.forEach((p, n) => { const b = S(2.9, 3.7, s) * (.9 + .12 * sin(s * 5)); if (b > .01) A.spark(p, j ? RIGHT : LEFT, [30, 22, 22][n] * b); })); }
  }

  /* ---------- the small pictures: drawn on 264 x 150 ---------- */
  const line = (c, p, col, w = 1.6) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); p.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); };
  const part = (p, q) => { const L = p.slice(1).map((v, i) => Math.hypot(v[0] - p[i][0], v[1] - p[i][1])); let l = L.reduce((a, b) => a + b, 0) * q; const o = [p[0]]; for (let i = 0; i < L.length && l > 0; i++) { const f = min(1, l / L[i]); o.push([p[i][0] + (p[i + 1][0] - p[i][0]) * f, p[i][1] + (p[i + 1][1] - p[i][1]) * f]); l -= L[i]; } return o; };
  const pic = (title, text, fn) => ({ title, text, draw(g, w, h, u, t, A) { g.scale(w / 264, w / 264); fn(g, A, t); } });
  const lid = (c, x, y) => { c.beginPath(); c.moveTo(x - 82, y); c.bezierCurveTo(x - 45, y - 72, x + 45, y - 72, x + 82, y); c.bezierCurveTo(x + 45, y + 63, x - 45, y + 63, x - 82, y); };
  /* the eye from the side, front to the left */
  function side(c, x, y, r) {
    c.fillStyle = '#fffaf5'; c.strokeStyle = '#c9b8a8'; c.lineWidth = 3; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.stroke(); c.strokeStyle = '#ea9470'; c.beginPath(); c.arc(x, y, r - 3, -1.9, 1.9); c.stroke(); line(c, [[x + r * .98, y + r * .28], [x + r * 1.35, y + r * .25]], '#f2cb57', 7);
    c.fillStyle = '#d8edf6'; c.strokeStyle = '#7fb4cc'; c.lineWidth = 2; c.beginPath(); c.arc(x - r * .43, y, r * .66, 2.24, 4.04); c.closePath(); c.fill(); c.stroke(); line(c, [[x - r * .74, y - r * .52], [x - r * .74, y - r * .2]], '#8a5a34', 4); line(c, [[x - r * .74, y + r * .52], [x - r * .74, y + r * .2]], '#8a5a34', 4); c.fillStyle = '#cfe4ee'; c.strokeStyle = '#7fb4cc'; c.lineWidth = 2; c.beginPath(); c.ellipse(x - r * .53, y, r * .15, r * .37, 0, 0, 7); c.fill(); c.stroke();
  }
  function path(c, q, shown) {
    const x = 184, y = 62, r = 52, ax = 30, h = 19, f = x + r - 5; apple(c, ax, y + 4, 22); side(c, x, y, r); if (shown) { c.save(); c.translate(f - 4, y); c.rotate(PI); c.globalAlpha = shown; apple(c, 0, 0, 14); c.restore(); }
    for (const [d, col] of [[-1, LEAF], [1, RED]]) for (const e of [-7, 7]) line(c, part([[ax + 8, y + d * h], [x - r * 1.08, y + e], [x - r * .53, y + e * .82 - d * 1.5], [f - 2, y - d * 11]], q), col, 1.8);
  }
  function light(c, A, t) {
    const Q = '#ffd23e'; A.dot(Q, 36, 28, 13); for (let a = 0; a < 8; a++) line(c, [[36 + 17 * cos(a * PI / 4), 28 + 17 * sin(a * PI / 4)], [36 + 22 * cos(a * PI / 4), 28 + 22 * sin(a * PI / 4)]], Q, 2.5); apple(c, 114, 90, 25); side(c, 212, 66, 36); A.word('light', 36, 66, 13, 0, 'center'); A.word('apple', 114, 133, 13, 0, 'center'); A.word('your eye', 212, 118, 13, 0, 'center');
    for (const e of [-1, 0, 1]) { line(c, part([[56, 41 + e * 6], [100, 74 + e * 7]], soft(.2, 1.2, t)), LIGHT, 2.2); line(c, part([[139, 83 + e * 6], [171, 68 + e * 4]], soft(1.6, 3, t)), LIGHT, 2.2); }
  }
  function hole(c, A, t) {
    const s = t - 4.5, p = pupil(s) / 5.9 * 42, x = 92, y = 76, dim = soft(1.3, 2, s) * soft(3.1, 2.8, s), sunny = soft(2.9, 3.3, s) * soft(4.8, 4.4, s); c.save(); lid(c, x, y); c.fillStyle = '#fffaf5'; c.fill(); c.clip(); A.dot('#4a2f1d', x, y, 45); const g = c.createRadialGradient(x, y, 4, x, y, 42); g.addColorStop(0, '#b98a55'); g.addColorStop(1, '#7a4c28'); A.dot(g, x, y, 42); for (let a = 0; a < 40; a++) line(c, [[x + (p + 2) * cos(a * PI / 20), y + (p + 2) * sin(a * PI / 20)], [x + 40 * cos(a * PI / 20), y + 40 * sin(a * PI / 20)]], 'rgba(60,34,14,.28)', 1); A.dot('#0d0b0b', x, y, p); A.dot('rgba(255,255,255,.85)', x - 14, y - 15, 5); c.restore(); lid(c, x, y); c.strokeStyle = '#d9b09a'; c.lineWidth = 3; c.stroke();
    const words = dim > .5 ? ['dim light', 'big pupil'] : sunny > .5 ? ['bright light', 'small pupil'] : ['', 'pupil']; A.dot(`rgb(${255 - 125 * dim | 0},${205 - 75 * dim | 0},${62 + 80 * dim | 0})`, 220, 38, 9 + 3 * sunny); if (sunny > .02) for (let a = 0; a < 8; a++) line(c, [[220 + 16 * cos(a * PI / 4), 38 + 16 * sin(a * PI / 4)], [220 + 21 * cos(a * PI / 4), 38 + 21 * sin(a * PI / 4)]], `rgba(255,205,62,${sunny})`, 2.4); A.word(words[0], 220, 76, 13, 0, 'center'); A.word(words[1], 220, 96, 13, 0, 'center');
  }
  function bends(c, A, t) { path(c, soft(.4, 3.2, t - 9.7)); line(c, [[113, 121], [130, 86]], '#8fa3b0', 1.4); line(c, [[168, 123], [159, 83]], '#8fa3b0', 1.4); A.word('cornea', 104, 133, 13.5, 0, 'center'); A.word('lens', 170, 135, 13.5, 0, 'center'); }
  function upside(c, A, t) { path(c, 1, soft(.1, 1.1, t - 14.2)); A.word('upside down', 184, 134, 13.5, 0, 'center'); }
  /* light goes through the see-through nerve cells first and is caught by the far ends of the rods and cones; the signal comes back the other way */
  function cells(c, A, t) {
    const s = t - 18.2, a = 96, e = 206; c.fillStyle = '#fbeee6'; c.fillRect(52, 24, 170, 90); c.fillStyle = '#7d3a35'; c.fillRect(222, 24, 13, 90); line(c, [[64, 111], [64, 27]], '#e9b93f', 5);
    [0, 1, 0, 1, 0].forEach((cone, n) => { const y = 33 + n * 18, hit = (((s * .6 - n * .37) % 1) + 1) % 1, on = s > .5 && hit > .3 && hit < .75, col = cone ? (n === 1 ? '#e2574c' : '#3f9a3a') : '#7f8ac6';
      line(c, [[66, y], [a + 34, y]], '#e2c273', 2); A.dot('#e6c67a', 88, y, 4.4); A.dot(col, a + 32, y, 5); line(c, [[a + 36, y], [a + 58, y]], col, 2); c.fillStyle = col; c.beginPath(); if (cone) { c.moveTo(a + 58, y - 6.5); c.lineTo(e + 6, y - 1.6); c.lineTo(e + 6, y + 1.6); c.lineTo(a + 58, y + 6.5); } else c.rect(a + 58, y - 3.2, e - a - 48, 6.4); c.fill(); if (on) { c.save(); c.shadowColor = '#ffb800'; c.shadowBlur = 16; c.fillStyle = '#ffe37a'; c.fill(); c.restore(); }
      if (s > .3 && hit < .3) { const x = 6 + hit / .3 * 188; line(c, [[max(4, x - 18), y], [x, y]], LIGHT, 3.4); } const b = (hit - .4) / .5; if (hit > .4 && b < 1 && s > .8) A.dot('#ff7a00', a + 54 - b * (a - 10), y, 4); });
    for (let n = 0; n < 4; n++) if (s > 1.5) A.dot('#ff7a00', 64, 111 - ((s * .6 + n / 4) % 1) * 84, 4);
    A.word('light', 4, 12, 13); A.word('signals', 52, 12, 13, '#e07000'); A.word('back of eye', 260, 12, 13, 0, 'right'); c.fillStyle = '#7f8ac6'; c.fillRect(40, 128, 17, 7); A.word('rods', 63, 133, 13.5); c.fillStyle = '#e2574c'; c.beginPath(); c.moveTo(136, 125); c.lineTo(156, 130); c.lineTo(156, 133); c.lineTo(136, 138); c.fill(); A.word('cones', 162, 133, 13.5);
  }
  function brain(c, A, t) {
    const s = t - 23, q = soft(2.9, 3.8, s); c.save(); c.translate(32, 58); c.rotate(PI); apple(c, 0, 0, 19); c.restore(); A.word('your eye', 34, 118, 13, 0, 'center');
    c.fillStyle = '#e6b3ad'; c.strokeStyle = '#c98d86'; c.lineWidth = 2; c.beginPath(); c.moveTo(82, 74); c.bezierCurveTo(78, 32, 114, 12, 144, 16); c.bezierCurveTo(178, 18, 190, 52, 180, 74); c.bezierCurveTo(172, 92, 150, 90, 138, 85); c.bezierCurveTo(118, 98, 86, 94, 82, 74); c.fill(); c.stroke(); for (const p of [[[95, 57], [108, 48], [117, 57], [128, 48]], [[121, 30], [132, 39], [145, 32]], [[140, 65], [151, 56], [160, 63]], [[104, 76], [117, 72], [126, 79]]]) line(c, p, '#c98d86', 1.8);
    if (s > 2) { c.globalAlpha = soft(2, 2.9, s) * (.8 + .15 * sin(s * 5)); A.dot('#ffcf3a', 171, 66, 12); c.globalAlpha = 1; } A.word('your brain', 132, 118, 13, 0, 'center');
    for (let n = 0; n < 4; n++) { const w = (s * .5 + n / 4) % 1; if (s > .4) A.dot('#ff7a00', 54 + w * 112, 62 + 5 * sin(w * PI), 4 * soft(0, .1, w) * soft(1, .9, w)); } if (q > 0) { c.globalAlpha = q; apple(c, 227, 60, 23); A.word('you see', 227, 118, 13, 0, 'center'); c.globalAlpha = 1; }
  }

  BX.story({
    id: 'see', layer: 'senses', name: 'How you see', files: ['brain', 'eye'], show: /^brain\/(eye_white|iris|pupil|cornea|optic)$/, faint: /^$/,
    parts: {
      sclera: ['White of the eye', 'This tough white coat keeps your eyeball in shape and protects it.', 'Your eyeball is about two and a half centimetres across.'],
      choroid: ['Blood tube layer', 'This thin dark layer is full of tiny blood tubes. They bring food and oxygen to the back of your eye.', 'Its dark colour soaks up light, so the light does not bounce around inside your eye.'],
      retina: ['Retina', 'The retina lines the back of your eye. Its tiny cells turn light into signals.', 'It has about 100 million rods for dim light and about 5 million cones for colour.'],
      retinavessels: ['Eye blood tubes', 'These tiny tubes carry blood to the retina and back again.', 'An optician can see them by shining a light into your pupil.'],
      clearwindow: ['Cornea', 'The cornea is the clear window at the front of your eye. It bends light to help make a sharp picture.', 'It does about two thirds of the bending. The lens does the rest.'],
      colourring: ['Iris', 'The iris is the coloured ring. It makes your pupil bigger or smaller.', 'The pupil is not a thing. It is a hole that lets the light in!'],
      ciliary: ['Lens muscle', 'This ring of muscle changes the shape of your lens, so you can look at things near and far.', 'Its name is the ciliary muscle.'],
      lens: ['Lens', 'The lens is clear and bendy. It helps to make a sharp picture at the back of your eye.', 'It gets fatter when you look at something close, like a book.'],
      lensthreads: ['Lens threads', 'These very fine threads hold the lens in its place, right behind the pupil.', 'They join the lens to the ring of muscle around it.'],
      opticcut: ['Optic nerve', 'This nerve carries signals from your eye to your brain.', 'There are no rods or cones where it leaves your eye. That is your blind spot.']
    },
    same: [[/^retina(arteries|veins)$/, 'retinavessels']],
    steps: [
      { s: 4.5, say: 'Light bounces off an apple and into your eye.', cam: cam([22, 1604, 82], 165, 120, [.79, .18, .62]), pic: pic('Light makes you see', 'You see things when light from them gets into your eyes.', light) },
      { s: 5.2, say: 'It goes in through your pupil, the black hole in the middle.', cam: cam([29, 1596, 62], 34, 28, [.62, .14, .79]), pic: pic('Big pupil, small pupil', 'The coloured ring is the iris. It opens wide in dim light and closes up in bright light.', hole) },
      { s: 4.5, say: 'Clear parts at the front bend the light to make a sharp picture.', cam: cam([29, 1596, 60], 35, 33, [.91, .1, .41]), pic: pic('Bending the light', 'The cornea is a clear window. The lens behind it changes shape, so you can see near and far.', bends) },
      { s: 4, say: 'The picture lands on the back of your eye, upside down!', cam: cam([28, 1596, 57], 32, 30, [.77, .12, .64]), pic: pic('A tiny picture', 'It lands on the retina, a thin layer that lines the back of your eye.', upside) },
      { s: 4.8, say: 'Tiny cells there turn the light into signals.', cam: cam([27, 1596, 54], 30, 28, [.73, .1, .68]), pic: pic('Zoom in: rods and cones', 'Rods help you see in dim light. Cones help you see colours. You have millions of them!', cells) },
      { s: 5, say: 'A nerve takes the signals to the back of your brain. Now you see the apple!', cam: cam([0, 1615, -20], 225, 170, [.25, .85, .5]), pic: pic('Your brain works it out', 'Some signals cross over on the way. Each side of your brain gets some from both eyes.', brain) }
    ], start, tick
  });
})();
