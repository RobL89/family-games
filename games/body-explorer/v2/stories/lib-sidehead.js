/* MOUTH AND THROAT, CUT OPEN DOWN THE MIDDLE. Used by swallow.js and talk.js, so load it before them. Facts: notes/swallow.md
   Every part is a soft outline (z, y in millimetres, the man's frame) made into a thick slab. The outlines are worked out anew from the pose,
   so tongue, soft palate and lid can really bend. The model stands in its true place in the head: the body's right half, looked at from the left. */
(function () {
  'use strict';
  const N = 72, lerp = (a, b, x) => a + (b - a) * x, sm = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  /* a smooth closed line through points, always N points long */
  function loop(P) {
    const n = P.length, Q = []; for (let i = 0; i < n; i++) { const a = P[(i + n - 1) % n], b = P[i], c = P[(i + 1) % n], d = P[(i + 2) % n]; for (let j = 0; j < 8; j++) { const t = j / 8, f = k => .5 * (2 * b[k] + t * (c[k] - a[k] + t * (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k] + t * (3 * (b[k] - c[k]) + d[k] - a[k])))); Q.push([f(0), f(1)]); } }
    const m = Q.length, L = [0]; for (let i = 0; i < m; i++) { const q = Q[(i + 1) % m]; L.push(L[i] + Math.hypot(q[0] - Q[i][0], q[1] - Q[i][1])); } const R = []; let k = 0;
    for (let i = 0; i < N; i++) { const s = L[m] * i / N; while (L[k + 1] < s) k++; const f = (s - L[k]) / (L[k + 1] - L[k] || 1), b = Q[k], c = Q[(k + 1) % m]; R.push([lerp(b[0], c[0], f), lerp(b[1], c[1], f)]); } return R;
  }
  /* a strip with rounded ends round a middle line. w: half thickness at each point */
  function strip(C, w) {
    const n = C.length, a = [], b = []; for (let i = 0; i < n; i++) { const p = C[Math.max(0, i - 1)], q = C[Math.min(n - 1, i + 1)], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, x = -(q[1] - p[1]) / l * w[i], y = (q[0] - p[0]) / l * w[i]; a.push([C[i][0] + x, C[i][1] + y]); b.unshift([C[i][0] - x, C[i][1] - y]); }
    const e = C[n - 1], d = C[n - 2], l = Math.hypot(e[0] - d[0], e[1] - d[1]) || 1, tip = [e[0] + (e[0] - d[0]) / l * w[n - 1] * .9, e[1] + (e[1] - d[1]) / l * w[n - 1] * .9]; return a.concat([tip], b);
  }
  /* bend a line: every piece keeps its length and turns from its angle at rest to its angle when bent */
  function bendLine(P, to, x, longer = 1) { const R = [P[0]]; for (let i = 1; i < P.length; i++) { const dx = P[i][0] - P[i - 1][0], dy = P[i][1] - P[i - 1][1], l = Math.hypot(dx, dy) * longer, a = lerp(Math.atan2(-dx, dy), to[i - 1], x), q = R[i - 1]; R.push([q[0] - Math.sin(a) * l, q[1] + Math.cos(a) * l]); } return R; }

  const REST = [[84, 1535], [79, 1539.5], [70, 1543.5], [58, 1547.5], [45, 1548.5], [33, 1545], [25, 1536], [21.5, 1525], [22.5, 1513], [30, 1509], [44, 1510], [60, 1511], [74, 1517], [80, 1527]];
  /* tongue shapes, point by point as in REST: tip, top from front to back, root, underside */
  const TONGUE = {
    rest: REST,
    hold: [[86, 1543], [80, 1546], [70, 1545.5], [58, 1540.5], [46, 1540], [34, 1546], [26, 1539], [22, 1527], [22.5, 1513], [30, 1509], [44, 1510], [60, 1511], [74, 1518], [81, 1530]],   // the food lies in a dip on top
    mid: [[86, 1544], [80, 1547], [70, 1549], [58, 1547.5], [47, 1540], [36, 1536.5], [27, 1533], [22, 1525], [22.5, 1513], [30, 1509], [44, 1510], [60, 1511], [74, 1518], [81, 1531]],
    push: [[86, 1544], [80, 1547], [70, 1549], [58, 1549.7], [46, 1548.6], [34, 1541], [25, 1531.5], [20, 1522], [21, 1512], [30, 1509], [44, 1510], [60, 1511], [74, 1518], [81, 1531]],
    back: [[86, 1543], [80, 1546], [70, 1548.5], [58, 1549.7], [44, 1549.7], [30, 1546], [18, 1538], [13, 1525], [18, 1513], [30, 1509], [44, 1510], [60, 1511], [74, 1518], [81, 1530]],     // the root squeezes the food down
    ah: [[83, 1531], [77, 1534], [68, 1535], [57, 1535], [45, 1535.5], [32, 1536], [21, 1530], [15.5, 1521], [20, 1511], [30, 1508], [44, 1509], [60, 1510], [73, 1515], [79, 1524]],
    oo: [[76, 1532], [71, 1536], [63, 1539.5], [53, 1542.6], [42, 1545.2], [30, 1544.4], [22, 1539], [20, 1526], [22, 1513], [30, 1509], [44, 1510], [58, 1511], [69, 1516], [73, 1525]]
  };
  BX.tongues = TONGUE;

  BX.sideHead = function (A) {
    const T = A.THREE, g = new T.Group(), parts = {}, dy = A.pick(-54, 0), dz = y => A.sex === 'm' ? 0 : 13 - .62 * (y > 1516 ? 0 : y > 1500 ? (1516 - y) * (1516 - y) / 32 : 1508 - y), col = h => BX.lin(h).multiplyScalar(.68);   // dz: her neck leans further back than his
    /* one slab. face: colour of the cut, wall: colour of its sides, x0: how far the cut lies behind the middle, deep: thickness */
    function slab(name, face, wall, x0, deep, gloss) {
      const G = new T.BufferGeometry(), V = N * 5, pos = new Float32Array(V * 3), nor = new Float32Array(V * 3), c = new Float32Array(V * 3), idx = []; const f = col(face), w = col(wall);
      for (let i = 0; i < V; i++) { const q = i < N * 3 ? f : w; c[i * 3] = q.r; c[i * 3 + 1] = q.g; c[i * 3 + 2] = q.b; }
      for (let r = 0; r < 4; r++) if (r !== 2) for (let i = 0; i < N; i++) { const j = (i + 1) % N, a = r * N + i, b = r * N + j; idx.push(a, a + N, b, b, a + N, b + N); }
      const walls = idx.length; for (let i = 0; i < N - 2; i++) idx.push(0, 0, 0); G.setIndex(idx); G.setAttribute('position', new T.BufferAttribute(pos, 3)); G.setAttribute('normal', new T.BufferAttribute(nor, 3)); G.setAttribute('color', new T.BufferAttribute(c, 3));
      const m = A.mat('#ffffff', { gloss: gloss === undefined ? .06 : gloss, rough: .62, both: true }); m.vertexColors = true; const mesh = new T.Mesh(G, m); mesh.frustumCulled = false; mesh.name = name; g.add(mesh); parts[name] = { mesh, G, walls, x0, deep };
    }
    function put(name, P, round = 1.1) {
      const q = parts[name]; let L = loop(P), s = 0; for (let i = 0; i < N; i++) { const a = L[i], b = L[(i + 1) % N]; s += a[0] * b[1] - b[0] * a[1]; } if (s < 0) L = L.reverse();   // always the same way round
      const pos = q.G.attributes.position.array, nor = q.G.attributes.normal.array, flat = [], set = (r, i, x, z, y, nx, nz, ny) => { const o = (r * N + i) * 3; pos[o] = x / 1000; pos[o + 1] = (y + dy) / 1000; pos[o + 2] = (z + dz(y)) / 1000; nor[o] = nx; nor[o + 1] = ny; nor[o + 2] = nz; };
      for (let i = 0; i < N; i++) { const a = L[(i + N - 1) % N], b = L[(i + 1) % N], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nz = (b[1] - a[1]) / l, ny = -(b[0] - a[0]) / l, z = L[i][0], y = L[i][1];
        set(0, i, q.x0, z - nz * round, y - ny * round, 1, 0, 0); set(1, i, q.x0 - round * .3, z - nz * round * .3, y - ny * round * .3, .7, nz * .7, ny * .7); set(2, i, q.x0 - round, z, y, 0, nz, ny); set(3, i, q.x0 - round, z, y, 0, nz, ny); set(4, i, q.x0 - q.deep, z, y, 0, nz, ny); flat.push(new T.Vector2(z - nz * round, y - ny * round)); }
      const tri = T.ShapeUtils.triangulateShape(flat, []), ix = q.G.index.array; for (let i = 0; i < N - 2; i++) for (let k = 0; k < 3; k++) ix[q.walls + i * 3 + k] = tri[i] ? tri[i][k] : 0;
      q.G.index.needsUpdate = q.G.attributes.position.needsUpdate = q.G.attributes.normal.needsUpdate = true;
    }
    slab('room', '#9d4f56', '#9d4f56', -15, 1, .15);
    slab('flesh', '#e39d90', '#c97573', -.6, 14.5); slab('wall', '#c9696a', '#b9595d', 0, 15);
    slab('roof', '#ecd6b0', '#d98f8b', 0, 15); slab('veil', '#d9666c', '#bf5259', .2, 12); slab('toothU', '#fdfaf0', '#f3ecd9', .4, 9, .7); slab('lipU', '#df8d80', '#cf7a72', .2, 14);
    slab('chin', '#ecd9b0', '#dccbab', 0, 14); slab('lipL', '#df8d80', '#cf7a72', .2, 14); slab('toothL', '#fdfaf0', '#f3ecd9', .4, 9, .7); slab('tongue', '#cd5c62', '#bd4d55', .4, 14);
    slab('hyoid', '#efe3cb', '#dccbab', .3, 5); slab('shield', '#a9cdd8', '#93b9c6', .3, 9); slab('ring', '#a9cdd8', '#93b9c6', .3, 9); slab('back', '#b5d0d6', '#c97573', .3, 10);
    slab('fold2', '#d9777a', '#c9686c', -5, 7); slab('fold', '#fffaf0', '#f0dfcf', -2.5, 9, .6); slab('lid', '#f2c24e', '#dba93c', .8, 9);
    A.add(g); for (const [id, list] of Object.entries({ lips: ['lipU', 'lipL'], teeth: ['toothU', 'toothL'], tongue: ['tongue'], roof: ['roof'], softpalate: ['veil'], jawbone: ['chin'], hyoid: ['hyoid'], throat: ['wall'], throatlid: ['lid'], larynx: ['shield', 'ring', 'back', 'fold2'], cords: ['fold'] })) for (const k of list) A.name(parts[k].mesh, id);

    /* pose: tongue (14 points), jaw (radians), veil 0 hangs .. 1 lifted, lift 0..1 voice box up, lid 0 open .. 1 folded, gate 0 shut .. 1 food pipe open,
       lips: { out: mm forward, gap: mm between them }, squeeze: [height, mm] a bulge of the back wall */
    function pose(p) {
      const j = p.jaw || 0, cj = Math.cos(j), sj = Math.sin(j), J = q => { const z = q[0] - 5, y = q[1] - 1578; return [5 + z * cj + y * sj, 1578 + y * cj - z * sj]; }, L = p.lift || 0, up = (q, w = 1) => [q[0] + 7 * L * w, q[1] + 19 * L * w], all = (P, w) => P.map(q => up(q, w)), out = (p.lips || {}).out || 0, gap = (p.lips || {}).gap || 0, gate = p.gate || 0, S = p.squeeze || [0, 0];
      const U = (q, w) => [q[0] + out * w, q[1] + gap * .5 * w], D = (q, w) => { const r = J(q); return [r[0] + out * w, r[1] - gap * .5 * w]; };
      put('roof', [[40, 1554.5], [60, 1555], [80, 1555], [90, 1554.5], [95, 1551], [94, 1545], [90, 1542], [85, 1543.5], [78, 1547.5], [66, 1550.5], [52, 1551], [40, 1549.5]]);
      put('toothU', [[93.6, 1546], [95.4, 1539], [94.6, 1532.5], [93, 1532.3], [90.8, 1539], [89.8, 1545]], .7);
      put('lipU', [[95, 1554], [99, 1557], [103.5, 1553], U([105, 1546], .4), U([105.5, 1540.5], .9), U([103, 1536.2], 1), U([99, 1537], 1), U([97, 1542], .5), [95.6, 1549]]);
      put('veil', strip(bendLine([[43, 1552], [32, 1551], [24.5, 1546.5], [20, 1539], [18, 1531]], [1.5, 1.36, 1.5, 2.3], p.veil || 0, 1 + .24 * (p.veil || 0)), [2.4, 2.9, 3, 2.5, 1.7]), .9);
      const wz = y => 1.4 + 5.4 * sm(1486, 1474, y) * (1 - gate) - 1.5 * gate * sm(1500, 1480, y) + S[1] * Math.exp(-Math.pow((y - S[0]) / 11, 2)) + 3 * (p.veil || 0) * Math.exp(-Math.pow((y - 1552) / 8, 2)), F = [1462, 1467, 1473, 1480, 1488, 1498, 1508, 1518, 1528, 1538, 1548, 1558].map(y => [wz(y), y]);
      put('wall', F.concat([[2.4, 1570], [7, 1581], [15, 1587.5], [30, 1590], [31, 1594.5], [12, 1593.5], [1, 1585], [-4, 1572], [-5.4, 1550], [-5.6, 1510], [-5.4, 1480], [-5, 1462]]), .8);
      put('chin', [[90, 1524.5], [94.6, 1522], [95.6, 1512], [92.5, 1503], [85, 1498.5], [80, 1501.5], [82, 1511], [86, 1519]].map(J)); put('toothL', [[88.4, 1523], [88.8, 1530.5], [90.2, 1536], [91.6, 1536], [93.3, 1530], [93, 1522.5]].map(J), .7);
      put('lipL', [D([96, 1524], .3), D([97, 1531], .7), D([99.5, 1535.4], 1), D([103.2, 1535], 1), D([104.4, 1530], .8), J([102, 1524.5]), J([99.6, 1519]), J([101, 1510]), J([98.5, 1500]), J([92, 1494.5]), J([84, 1493.5]), J([84, 1496.5]), J([93.6, 1502.5]), J([96.8, 1512])]);
      const tg = (p.tongue || REST).map((q, i) => { const f = [1, 1, .95, .8, .6, .35, .15, .05, 0, 0, .2, .5, .85, 1][i], a = J(q), b = up(q, i > 6 && i < 11 ? .45 : 0); return [lerp(b[0], a[0], f), lerp(b[1], a[1], f)]; }); put('tongue', tg, 1.4);
      put('flesh', [J([83, 1516]), J([85, 1496]), J([64, 1496]), up([48, 1495], .5), up([42.5, 1488], .8), up([39, 1474], .9), up([35, 1465], .95), up([32.4, 1461.5]), up([29.5, 1461.5]), up([30.4, 1472]), up([31.6, 1483]), up([30.5, 1492]), up([27, 1500], .9), up([25, 1507], .7), up([33, 1519], .5), J([62, 1520])]);
      put('hyoid', all([[34.6, 1512], [37, 1515.6], [40.4, 1514], [41, 1509], [38.6, 1505.6], [35.4, 1507]], .85), .8); put('shield', all([[35.4, 1498], [38.6, 1496.5], [40.8, 1490], [39, 1480], [36.4, 1475.4], [34, 1477], [35.8, 1486], [35, 1493]]), .8); put('ring', all([[31.4, 1468], [34.6, 1467], [34.6, 1462], [31.4, 1461.4]]), .7);
      put('back', all([[9.4, 1499], [12.6, 1494], [13.4, 1485], [14.2, 1477], [14, 1462.5], [9, 1461.5], [7.8, 1470], [7.2, 1482], [6.8, 1493], [7.6, 1498]]), .9);
      const sh = p.wobble || 0; put('fold2', all([[32, 1495], [33, 1491], [16, 1490.6], [12, 1492], [15, 1494.8]]), .8); put('fold', all([[33.4, 1487], [34, 1484], [24, 1483.4 + sh], [12, 1483.6 + sh * .15], [11, 1486], [14, 1487.4 + sh * .15], [24, 1487.2 + sh]]), .8);
      put('lid', strip(bendLine([[30, 1489.5], [27.5, 1498], [22.6, 1507], [18.6, 1516], [17, 1524.5]], [.45, 1.35, 1.95, 2.55], p.lid || 0).map(q => up(q)), [1.5, 1.9, 2.2, 2.2, 1.7]), .8);
      put('room', [[98, 1538.5], [88, 1548], [60, 1553], [36, 1553], [34, 1588], [16, 1590], [4, 1583], [-1, 1565], [-2, 1510], [-2, 1462], up([31, 1462]), up([33, 1476]), up([33, 1494]), up([27, 1508], .6), [40, 1522], J([80, 1522]), J([88, 1528]), J([97, 1533.5])]);
      return { mouth: [[lerp(U([103, 1536], 1)[0], D([103, 1535.4], 1)[0], .5) + dz(1536), (U([103, 1536], 1)[1] + D([103, 1535.4], 1)[1]) / 2 + dy]], up: q => { const r = up(q); return [0, r[1] + dy, r[0] + dz(r[1])]; } };
    }
    const at = (z, y, x = 0) => [x, y + dy, z + dz(y)];
    return { group: g, parts, pose, at, tongue: (a, b, x) => TONGUE[a].map((q, i) => [lerp(q[0], TONGUE[b][i][0], x), lerp(q[1], TONGUE[b][i][1], x)]) };
  };

  /* THE VOICE BOX FROM ABOVE, for the small picture: front at the top. o: open 0..1 (the two bands), wobble in px, lid 0..1, pipe 0..1 (food pipe open), food 0..1 on its way, down / up: air 0..1, labels: [[text, x, y, align]] */
  BX.voiceTop = function (g, A, o) {
    const cx = o.x || 290, cy = 150, open = o.open || 0, wob = o.wobble || 0, pipe = o.pipe, soft = (x, y, w, h, c, line) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, w, h, 0, 0, 6.2832); g.fill(); if (line) { g.strokeStyle = line; g.lineWidth = 4; g.stroke(); } };
    soft(cx, pipe === undefined ? cy + 10 : cy + 26, 168, pipe === undefined ? 142 : 150, '#e9a29b', '#cf7a74'); soft(cx, cy, 112, 108, '#c9686b', '#b9595d');
    g.save(); g.beginPath(); g.ellipse(cx, cy, 108, 104, 0, 0, 6.2832); g.clip(); g.fillStyle = '#6e2f38'; g.fillRect(cx - 120, cy - 110, 240, 220);
    for (let i = 0; i < 3; i++) { g.strokeStyle = 'rgba(236,205,190,.35)'; g.lineWidth = 5; g.beginPath(); g.ellipse(cx, cy + 10, 60 - i * 13, 66 - i * 14, 0, 0, 6.2832); g.stroke(); }  // the rings of the windpipe further down
    const dots = (k, dir, c) => { for (let i = 0; i < 9; i++) { const q = (k + i / 9) % 1, d = dir > 0 ? q : 1 - q, y = cy + 34 + (A.rnd(i + 3) - .5) * 70, x = cx + (A.rnd(i) - .5) * Math.max(10, open * 90) * (y - cy + 80) / 130; g.globalAlpha = Math.sin(Math.PI * q) * .95; A.dot(c, x, y, 5 + 9 * (1 - d)); } g.globalAlpha = 1; };   // nearer dots are bigger
    if (o.down !== undefined) dots(o.down, 1, '#5fb8ff');
    for (const s of [-1, 1]) {
      const e = 62 * open, w = s * wob, f = [cx + s * 3, cy - 84], b = [cx + s * (4 + e), cy + 74], bow = s * 4 * open + w;
      g.fillStyle = '#d9777a'; g.beginPath(); g.moveTo(cx + s * 16, cy - 110); g.quadraticCurveTo(cx + s * (24 + e * .55), cy, cx + s * (22 + e), cy + 110); g.lineTo(cx + s * 140, cy + 110); g.lineTo(cx + s * 140, cy - 110); g.fill();
      g.fillStyle = '#fff8ea'; g.strokeStyle = '#d8b9a4'; g.lineWidth = 3; g.beginPath(); g.moveTo(f[0], f[1]); g.quadraticCurveTo((f[0] + b[0]) / 2 + bow, cy, b[0], b[1]); g.lineTo(b[0] + s * 26, b[1] + 6); g.quadraticCurveTo((f[0] + b[0]) / 2 + s * 30, cy, f[0] + s * 24, f[1] - 4); g.closePath(); g.fill(); g.stroke(); soft(b[0] + s * 13, b[1] + 10, 19, 15, '#eec3b6', '#cf9a8e');
    }
    if (o.up !== undefined) dots(o.up, -1, '#5fb8ff'); g.restore();
    if (pipe !== undefined) { soft(cx, cy + 142, 34 + 26 * pipe, 4 + 20 * pipe, '#7d333b', '#b9595d'); }
    const L = o.lid === undefined ? 0 : o.lid, ly = cy - 104, lh = A.mix(16, 226, L); g.fillStyle = '#f2c24e'; g.strokeStyle = '#c9952b'; g.lineWidth = 4; g.beginPath(); g.moveTo(cx - A.mix(66, 60, L), ly); g.bezierCurveTo(cx - A.mix(60, 122, L), ly + lh * .62, cx - A.mix(40, 78, L), ly + lh, cx, ly + lh); g.bezierCurveTo(cx + A.mix(40, 78, L), ly + lh, cx + A.mix(60, 122, L), ly + lh * .62, cx + A.mix(66, 60, L), ly); g.bezierCurveTo(cx + 44, ly - 26, cx - 44, ly - 26, cx - A.mix(66, 60, L), ly); g.fill(); g.stroke();
    if (o.food > 0 && o.food < 1) { const q = o.food, y = cy - 120 + 262 * Math.min(1, q / .75), r = q < .75 ? 1 : 1 - (q - .75) / .25; soft(cx, y, 40 * r + 4, 26 * r + 3, '#c98a3c', '#9c6524'); }
    for (const l of o.labels || []) A.word(l[0], l[1], l[2], 32, A.ink, l[3]);
  };
})();
