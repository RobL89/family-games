/* HOW YOU SMELL AND TASTE. The head is cut down the middle and seen from its left side. Facts and sources: notes/smelltaste.md */
(function () {
  'use strict';
  const SMELL = '#8d55dc', SIGNAL = '#ff9a1f', JUICE = '#ee4b66', SPIT = '#55aede', BUD = '#ffeaa0', TAU = Math.PI * 2;
  const both = c => ({ m: c, f: Object.assign({}, c, { at: [c.at[0], c.at[1] - 54, c.at[2] + 13] }) });       // her head has the same size, only its place differs
  const from = (turn, tilt) => { const a = turn * Math.PI / 180, b = tilt * Math.PI / 180; return [Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b)]; };
  let at, ways, food, wires, spots, seat;

  /* ---------- the strawberry: tip towards the mouth (-z). bitten: a round piece is missing at the tip ---------- */
  function berry(A, bitten) {
    const T = A.THREE, R = 13.5, L = 32, nu = 56, nv = 40, pos = [], col = [], idx = [], c = new T.Color();
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
      const v = j / nv, a = (i % nu) / nu * TAU, r = R * Math.pow(Math.sin(Math.PI * Math.pow(v, .74)), .72) * (1 - .1 * v), x = r * Math.cos(a), y = r * Math.sin(a); let z = L * (.4 - v), inside = false;
      if (bitten) { const h = 210 - x * x - (y - 4) * (y - 4); if (h > 0 && z < -L * .66 + Math.sqrt(h)) { z = -L * .66 + Math.sqrt(h); inside = true; } }
      const row = Math.round(v * 11), da = ((i / nu * 11 + (row % 2) * .5) % 1) - .5, dv = v * 11 - row, seed = r > 4 && Math.hypot(da * r * .57, dv * 2.9) < .7;
      pos.push(x / 1000, y / 1000, z / 1000); c.set(inside ? (Math.hypot(x, y) < 5 ? '#fbe3dc' : '#f08a86') : seed ? '#f3cf6a' : v < .1 ? '#e8786a' : '#d62f3a').convertSRGBToLinear(); col.push(c.r, c.g, c.b);
      if (i < nu && j < nv) { const p = j * (nu + 1) + i, n = p + nu + 1; idx.push(p, p + 1, n, p + 1, n + 1, n); }
    }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
    const N = g.attributes.normal, v = new T.Vector3(); for (let j = 0; j <= nv; j++) { const p = j * (nu + 1), q = p + nu; v.set(N.getX(p) + N.getX(q), N.getY(p) + N.getY(q), N.getZ(p) + N.getZ(q)).normalize(); N.setXYZ(p, v.x, v.y, v.z); N.setXYZ(q, v.x, v.y, v.z); }
    const m = A.mat('#ffffff', { both: true }); m.vertexColors = true; return new T.Mesh(g, m);
  }
  /* eight green leaves and a stalk in one piece */
  function leaves(A) {
    const T = A.THREE, pos = [], nor = [], idx = [], put = (g, M) => { g.applyMatrix4(M); const o = pos.length / 3; pos.push(...g.attributes.position.array); nor.push(...g.attributes.normal.array); g.index.array.forEach(k => idx.push(k + o)); g.dispose(); };
    for (let i = 0; i < 8; i++) { const g = new T.SphereGeometry(1, 10, 6); g.scale(.0026, .0068, .0007); g.translate(0, .0062, 0); put(g, new T.Matrix4().makeTranslation(0, 0, .0128).multiply(new T.Matrix4().makeRotationZ(i * TAU / 8)).multiply(new T.Matrix4().makeRotationX(.45))); }
    put(new T.CylinderGeometry(.0009, .0011, .009, 10), new T.Matrix4().makeTranslation(0, 0, .0172).multiply(new T.Matrix4().makeRotationX(Math.PI / 2)));
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setIndex(idx); return new T.Mesh(g, A.mat('#4d9a3f', { both: true, gloss: .1 }));
  }
  /* the piece in the mouth: red outside, pale where it was bitten off */
  function piece(A) {
    const T = A.THREE, g = new T.SphereGeometry(1, 28, 20), p = g.attributes.position, col = [], c = new T.Color();
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), r = Math.hypot(x, z); c.set(y > -.2 && r < .82 ? (r < .45 ? '#fbe6de' : '#f29a92') : '#d62f3a').convertSRGBToLinear(); col.push(c.r, c.g, c.b); p.setXYZ(i, x * .0065, Math.max(-1, Math.min(.35, y * 1.4)) * .0026, z * .008); }
    g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); const m = A.mat('#ffffff'); m.vertexColors = true; return new T.Mesh(g, m);
  }

  /* ---------- the small pictures, drawn for 264 x 150 ---------- */
  const oval = (g, x, y, a, b, c) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, a, b, 0, 0, TAU); g.fill(); };
  const line = (g, c, w, ...p) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.stroke(); };
  const pop = p => Math.min(1, p * 7, (1 - p) * 7);                    // dots grow at the start of their way and shrink at its end
  const mixHex = (a, b, t) => { const h = q => [1, 3, 5].map(i => parseInt(q.slice(i, i + 2), 16)), x = h(a), y = h(b); return 'rgb(' + x.map((v, i) => Math.round(v + (y[i] - v) * t)).join(',') + ')'; };
  function drawBits(g, w, h, u, t, A) {
    g.scale(w / 264, w / 264); g.save(); g.translate(62, 92); g.rotate(.12); g.fillStyle = '#d62f3a'; g.beginPath(); g.moveTo(0, 46); g.bezierCurveTo(-46, 22, -48, -30, -14, -30); g.quadraticCurveTo(0, -26, 14, -30); g.bezierCurveTo(48, -30, 46, 22, 0, 46); g.fill();
    [[-22, -10], [0, -12], [22, -10], [-14, 6], [12, 6], [-1, 20], [-26, 6], [26, 4]].forEach(([x, y]) => oval(g, x, y, 1.9, 3, '#f7d46e')); g.fillStyle = '#4d9a3f'; for (let i = -2; i <= 2; i++) { g.save(); g.translate(0, -28); g.rotate(i * .62); g.beginPath(); g.ellipse(0, -9, 4.5, 12, 0, 0, TAU); g.fill(); g.restore(); } g.restore();
    for (let i = 0; i < 16; i++) { const p = (t * .22 + A.rnd(i)) % 1, x = 96 + p * 156, y = 84 + (A.rnd(i + 20) - .5) * 76 * (.4 + p) - 14 * p + Math.sin(t * 1.6 + i) * 3; A.dot(SMELL, x, y, (3.2 + 2.2 * A.rnd(i + 40)) * pop(p)); }
    A.word('smell bits', 142, 136, 14, SMELL);
  }
  function drawCells(send) {
    return (g, w, h, u, t, A) => {
      g.scale(w / 264, w / 264); oval(g, 82, 14, 80, 15, '#f2c65a'); g.fillStyle = '#d9cba9'; g.fillRect(2, 36, 160, 11); g.fillStyle = '#eeb1a9'; g.fillRect(2, 47, 160, 52); g.fillStyle = '#a9d8ea'; g.fillRect(2, 99, 160, 15);
      [26, 64, 102, 140].forEach((x, n) => {
        const ph = (t * .42 + n * .27) % 1, lit = send && ph > .5 ? 1 - (ph - .5) / .5 : 0, c = mixHex('#c98a22', '#ffe36a', lit); g.fillStyle = '#f7ead0'; g.fillRect(x - 5, 35, 10, 13);
        line(g, c, 3, x, 70, x, 22); line(g, c, 4.5, x, 74, x, 98); oval(g, x, 73, 8, 12, c); oval(g, x, 72, 3.2, 3.2, '#8a5a12'); for (let k = -2; k <= 2; k++) line(g, c, 1.8, x, 98, x + k * 3.4, 105, x + k * 6 + Math.sin(t * 2 + k + n) * 1.2, 112);
        if (ph < .56) A.dot(SMELL, x + 3 + Math.sin(ph * 9 + n) * 5 * (1 - ph), 146 - Math.min(1, ph / .48) * 36, 4.4 * Math.min(1, ph * 9, (.56 - ph) * 12)); if (lit > 0) A.dot(SIGNAL, x, 96 - (ph - .5) / .5 * 80, 4.4);
      });
      A.word('brain', 172, 14, 14); A.word('thin bone', 172, 42, 14); A.word('smell cells', 172, 73, 14); A.word('tiny hairs', 172, 106, 14); A.word('smell bits', 172, 134, 14, SMELL);
    };
  }
  function drawBud(send) {
    return (g, w, h, u, t, A) => {
      g.scale(w / 264, w / 264); const X = 78; g.fillStyle = '#e59a97'; g.beginPath(); g.moveTo(2, 46); g.quadraticCurveTo(X - 40, 30, X - 8, 35); g.lineTo(X - 5, 43); g.lineTo(X + 5, 43); g.lineTo(X + 8, 35); g.quadraticCurveTo(X + 40, 30, 162, 46); g.lineTo(162, 150); g.lineTo(2, 150); g.fill();
      oval(g, X, 82, 36, 40, '#f9d8cd'); g.strokeStyle = '#f0bb3c'; g.lineWidth = 6; g.beginPath(); g.moveTo(X, 120); g.quadraticCurveTo(X, 140, X + 26, 141); g.lineTo(159, 141); g.stroke();
      for (let n = -2; n <= 2; n++) {
        const ph = (t * .5 + (n + 2) * .37) % 1, lit = u > .3 || send ? Math.max(0, 1 - Math.abs(ph - .6) * 3) : 0, q = n * 13; g.fillStyle = mixHex('#d67d74', '#ffd84d', lit); g.beginPath(); g.moveTo(X + n * 1.6, 43); g.bezierCurveTo(X + q - 8, 62, X + q - 8, 98, X + n * 5, 118); g.bezierCurveTo(X + q + 8, 98, X + q + 8, 62, X + n * 1.6, 43); g.fill(); g.strokeStyle = '#fff1ea'; g.lineWidth = 1.4; g.stroke();
        oval(g, X + n * 12.4, 84, 3, 3, '#a24f49'); line(g, '#b8655d', 1.6, X + n * 1.6, 43, X + n * 2.4, 33); if (send) { const p = (t * .5 + (n + 2) * .2) % 1; if (p < .3) A.dot(SIGNAL, X, 118 + p / .3 * 12, 4.2); else A.dot(SIGNAL, X + 8 + (p - .3) / .7 * 70, 134 + Math.min(1, (p - .3) * 6) * 7, 4.2); }
      }
      for (let i = 0; i < 10; i++) { const p = (t * .22 + A.rnd(i + 3)) % 1, x = 12 + A.rnd(i) * 142, y = 7 + A.rnd(i + 5) * 16, go = i < 6 ? Math.max(0, p - .5) * 2 : 0; A.dot(i > 7 ? SPIT : JUICE, x + (X - x) * go, y + (38 - y) * go, 4 * pop(p)); }
      A.word('food juice', 170, 16, 14, JUICE); A.word('taste bud', 170, 80, 14); A.word('nerve', 170, 140, 14);
    };
  }
  function drawMix(g, w, h, u, t, A) {
    g.scale(w / 264, w / 264); const X = 132, Y = 72; [[-26, 4, 21], [-11, -14, 21], [13, -15, 22], [29, 2, 20], [4, 8, 23], [-15, 15, 16], [21, 15, 16]].forEach(b => oval(g, X + b[0], Y + b[1], b[2], b[2], '#e9aea7'));
    g.strokeStyle = '#bd746c'; g.lineWidth = 2; [[-34, -4, -20, -12, -13, 0], [-7, -26, 0, -12, -9, -4], [11, -28, 15, -12, 28, -13], [24, 0, 32, 4, 37, -2], [-26, 17, -15, 11, -4, 17], [9, 19, 17, 13, 26, 19]].forEach(q => { g.beginPath(); g.moveTo(X + q[0], Y + q[1]); g.quadraticCurveTo(X + q[2], Y + q[3], X + q[4], Y + q[5]); g.stroke(); });
    const s = g.createRadialGradient(X, Y, 2, X, Y, 30); s.addColorStop(0, 'rgba(255,214,64,' + (.75 + .2 * Math.sin(t * 3)) + ')'); s.addColorStop(1, 'rgba(255,214,64,0)'); g.fillStyle = s; g.fillRect(X - 30, Y - 30, 60, 60);
    for (let i = 0; i < 5; i++) { const p = (t * .42 + i / 5) % 1, y = 44 + p * 26 + Math.sin(p * 6) * 3; A.dot(SIGNAL, 20 + p * 106, y, 5 * pop(p)); A.dot(SIGNAL, 244 - p * 106, y, 5 * pop(p)); }
    A.word('smell', 8, 20, 16, SMELL); A.word('taste', 256, 20, 16, JUICE, 'right'); A.word('Yum, strawberry!', X, 134, 17, A.ink, 'center');
  }

  BX.story({
    id: 'smelltaste', layer: 'senses', name: 'How you smell and taste', files: ['nose'], show: /^nose\//, sound: true,
    same: [[/^headskin$/, 'skin'], [/^skullcut$/, 'skull'], [/^teethcut$/, 'teeth'], [/^brain(cut|bridge|middle)$/, 'brain'], [/^stemcut$/, 'stem'], [/^cerebellumcut$/, 'cerebellum'], [/^smellthreads$/, 'smellbulb']],
    parts: {
      smellpatch: ['Smell patch', 'This little patch high up inside your nose catches smells from the air. It has millions of smell cells.', 'Your smell cells wear out, and your nose keeps making new ones.'],
      smellbulb: ['Smell bulb', 'This part of your brain sits just above your nose. It gets the signals from your smell patch and passes them on.', 'Thin nerve threads reach it through tiny holes in the bone.'],
      nosewall: ['Inside the nose and throat', 'Air flows past three curly shelves on each side of your nose. They warm the air and make it damp.', 'Your nose and your mouth join up at the back. That is how food smells get into your nose.'],
      softpalate: ['Soft palate', 'This is the soft part at the back of the roof of your mouth. When you swallow, it lifts up so that food stays out of your nose.', 'You can feel it with your tongue: the front of the roof is hard, the back is soft.'],
      throatlid: ['Epiglottis', 'This small flap folds over your windpipe when you swallow. It helps keep food and drink out of your lungs.', 'You even have a few taste buds here!']
    },
    steps: [
      { s: 4.5, say: 'Smells are tiny bits floating in the air. Sniff!', cam: both({ at: [0, 1592, 32], tall: 262, wide: 272, from: from(84, 4) }), pic: { title: 'Zoom in: smell bits', text: 'They are far too small to see.', draw: drawBits } },
      { s: 4.5, say: 'They float up to a little patch at the very top, inside your nose.', cam: both({ at: [0, 1580, 68], tall: 112, wide: 112, from: from(82, 5) }), pic: { title: 'Zoom in: the smell patch', text: 'Smell cells have tiny hairs that catch the smell bits.', draw: drawCells(false) } },
      { s: 4.5, say: 'The patch sends a signal to your brain. Now you can smell the strawberry!', cam: both({ at: [0, 1609, 40], tall: 104, wide: 112, from: from(80, 8) }), pic: { title: 'Zoom in: the smell patch', text: 'You have millions of smell cells.', draw: drawCells(true) } },
      { s: 5.5, say: 'Take a bite! Taste buds on your tongue pick up the taste.', cam: both({ at: [0, 1545, 66], tall: 92, wide: 144, from: from(72, 15) }), pic: { title: 'Zoom in: a taste bud', text: 'Spit helps the juice soak in. The five tastes are sweet, sour, salty, bitter and savoury.', draw: drawBud(false) } },
      { s: 4, say: 'Your taste buds send signals to your brain too.', cam: both({ at: [0, 1590, 28], tall: 172, wide: 140, from: from(86, 4) }), pic: { title: 'Zoom in: a taste bud', text: 'The front and the back of your tongue use different nerves.', draw: drawBud(true) } },
      { s: 5, say: 'Food smells drift from your mouth up to your nose. Smell and taste together make flavour!', cam: both({ at: [0, 1590, 34], tall: 172, wide: 140, from: from(84, 5) }), pic: { title: 'Zoom in: your brain', text: 'With a blocked nose, food does not taste of much.', draw: drawMix } }
    ],
    start(A) {
      const T = A.THREE, way = P => A.way(P.map(at)); at = p => A.sex === 'f' ? [p[0], p[1] - 54, p[2] + 13] : p;
      ways = {
        air: way([[-3, 1549, 126], [-6, 1546, 110], [-6.3, 1554, 101], [-6.4, 1564, 97], [-5.6, 1577, 88], [-3.4, 1590, 77], [-2.6, 1599, 66], [-3, 1604, 56]]),
        low: way([[-3, 1549, 126], [-6, 1546, 110], [-6.3, 1554, 101], [-6.4, 1564, 95], [-4, 1576, 78], [-3, 1577, 55], [-3, 1575, 34], [-3, 1564, 14], [-3, 1545, 6], [-3, 1520, 6], [-3, 1498, 11], [-3, 1478, 19]]),
        smell: [60, 57, 54, 51, 48].map(z => way([[-3, 1603.5, z], [-4.4, 1610, z], [-8.6, 1615.6, z - .4], [-9.2, 1615.8, 46], [-9.4, 1616, 34], [-11, 1618, 23], [-16, 1621.4, 11], [-22, 1622, 4]])),
        behind: way([[4, 1551, 52], [2, 1552.4, 40], [0, 1549, 26], [-1, 1541, 16.6], [-2, 1534, 9.6], [-2.6, 1541, 5.6], [-3, 1554, 6.6], [-3, 1569, 13], [-3, 1580, 28], [-3, 1590, 44], [-3, 1600, 54]]),
        front: way([[-9, 1541, 70], [-16, 1537, 56], [-21, 1534, 38], [-24, 1542, 22], [-30, 1560, 10], [-40, 1580, -4], [-38, 1590, -13], [-22, 1587, -14], [-8, 1578, -16]]),
        back: way([[-9, 1535, 22], [-17, 1531, 15], [-24, 1541, 4], [-24, 1562, -7], [-17, 1573, -14], [-8, 1578, -16]]),
        up: way([[-8, 1578, -16], [-6, 1594, -9], [-6, 1614, -2], [-6, 1632, -4], [-10, 1642, -1], [-24, 1644, 5], [-36, 1640, 10]]),
        mixA: way([[-22, 1622, 4], [-20, 1624, 20], [-15, 1628, 38], [-13, 1631, 48]]), mixB: way([[-36, 1640, 10], [-30, 1636, 26], [-20, 1632, 40], [-13, 1631, 48]])
      };
      food = { all: A.add(new T.Group()), whole: berry(A, false), bitten: berry(A, true), leaf: leaves(A), piece: A.add(piece(A)) }; food.all.add(food.whole, food.bitten, food.leaf);
      wires = [ways.front, ways.back, ways.up].map(w => { const P = []; for (let i = 0; i <= 40; i++) P.push(A.v(w(i / 40))); const m = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(P), 60, .0008, 7), new T.MeshBasicMaterial({ color: new T.Color('#f0b92c').convertSRGBToLinear(), transparent: true, depthTest: false, depthWrite: false })); m.renderOrder = 8; return A.add(m); });
      /* places on the top of the tongue */
      const skin = new T.Mesh(A.get('nose/tongue')[0].geometry), ray = new T.Raycaster(), top = (x, z) => { ray.set(A.v(at([x, 1575, z])), new T.Vector3(0, -1, 0)); const h = ray.intersectObject(skin)[0]; return h ? [h.point.x * 1000, h.point.y * 1000, h.point.z * 1000] : at([x, 1546, z]); };
      spots = []; for (let i = 0; i < 28; i++) { const z = 27 + 51 * ((i * .618) % 1); spots.push(top((i / 27 * 2 - 1) * (z > 66 ? 9 : 16), z)); } seat = top(6, 55);
    },
    tick(A, k, u, t) {
      const S = A.smooth, beat = .5 + .5 * Math.sin(t * 5), mid = (a, b, x) => a.map((v, j) => A.mix(v, b[j], x));
      A.outline(k === 0 ? 1 - S(.8, 1, u) : k === 5 ? S(.9, 1, u) : 0);

      /* the strawberry waits, gets bitten and goes away; the piece lies on the tongue */
      const bite = k < 3 ? 0 : k > 3 ? 1 : S(.08, .24, u), gone = k === 3 ? S(.32, .52, u) : k > 3 ? 1 : 0, back = k === 1 ? 1 - S(.02, .22, u) : k === 2 || k === 5 ? 0 : k === 3 ? S(0, .07, u) : 1;     // out of the way while the camera is close to the nose
      food.all.visible = gone < 1 && back > .01; food.whole.visible = bite < .92; food.bitten.visible = !food.whole.visible; food.all.scale.setScalar(Math.max(.01, back * (1 - S(.5, 1, gone))));
      food.all.position.copy(A.v(at([2, 1541 - 2 * bite - 8 * gone + Math.sin(t * 1.4) * .6, 137 - 20 * bite + 34 * gone]))); food.all.rotation.set(.12, .1, .3);
      const chew = k === 3 ? S(.21, .25, u) : k === 4 ? 1 : k === 5 ? 1 - S(.86, .98, u) : 0, slide = k === 3 ? S(.24, .42, u) : 1; food.piece.visible = chew > .02; food.piece.scale.setScalar(Math.max(.01, chew * .95));
      food.piece.position.copy(A.v(mid(at([8, 1540, 102]), [seat[0], seat[1] + 1.6, seat[2]], slide))); food.piece.rotation.set(-.08 + .05 * Math.sin(t * 6), .3, -.22);

      /* smell bits on their way in: most of these go to the patch, some go on with the air to the lungs */
      if (k <= 2) for (let i = 0; i < 26; i++) {
        const hi = i % 3 !== 2, w = hi ? ways.air : ways.low, p = (t * .21 + A.rnd(i)) % 1, r = [A.rnd(i + 40) - .5, A.rnd(i + 60) - .5, A.rnd(i + 80) - .5], big = k === 0 ? 8 : 4.6; let q, s = big;
        if (p < .22) { const e = p / .22, f = 1 - e; q = w(0); q = [q[0] + r[0] * 24 * f, q[1] + (r[1] * 30 + 10) * f, q[2] + (6 + r[2] * 12) * f]; s *= S(0, .3, e); }
        else { const e = (p - .22) / .78, v = (hi ? 3.6 : 4) * S(0, .35, e); q = w(hi ? Math.min(1, e * 1.1) : e); q = [q[0], q[1] + r[1] * v, q[2] + r[2] * v * (hi ? 2.4 : 1.2)]; s *= 1 - S(.9, 1, e); }
        if (k === 0) s *= S(0, .12, u); if (s > .3) A.spark(q, SMELL, s);
      }
      const smellGoes = (n, speed, on) => { A.glow('nose/smellpatch', '#ffd23f', (.2 + .35 * beat) * on); A.glow('nose/smellbulb', '#ffb52e', (.2 + .4 * beat) * on); for (let i = 0; i < n; i++) { const p = (t * speed + i / n) % 1; A.spark(ways.smell[i % 5](p), SIGNAL, 6.4 * on * Math.min(1, p * 14, (1 - p) * 14)); } A.spark(at([-22, 1622, 4]), '#ffd24a', (22 + 10 * beat) * on); };
      if (k === 1) A.glow('nose/smellpatch', '#ffd23f', .12 + .25 * beat * S(.3, .6, u));
      if (k === 2) smellGoes(14, .4, S(0, .2, u));

      /* juice and spit spread over the whole tongue, taste buds light up everywhere */
      if (k === 3) {
        const j = S(.38, .5, u), on = S(.5, .66, u); A.glow('nose/tongue', '#ffb03a', (.08 + .1 * beat) * on);
        for (let i = 0; i < 20; i++) { const p = (t * .38 + A.rnd(i)) % 1, q = mid(seat, spots[(i * 7 + 3) % 28], S(0, .9, p)); q[1] += 1.2 + 2 * Math.sin(p * Math.PI); A.spark(q, JUICE, 4.6 * j * pop(p)); }
        for (let i = 0; i < 8; i++) { const p = (t * .4 + A.rnd(i + 7)) % 1, q = mid(at(i % 2 ? [12, 1522, 68] : [-14, 1553, 46]), seat, p); q[2] += (A.rnd(i + 3) - .5) * 14; A.spark(q, SPIT, 5 * S(.26, .36, u) * pop(p)); }
        for (let i = 0; i < 28; i++) { const b = .5 + .5 * Math.sin(t * 4.4 + i * 2.4); A.spark([spots[i][0], spots[i][1] + .6, spots[i][2]], BUD, (4 + 4.5 * b) * on); }
      }
      /* from the front and from the back of the tongue to the brain stem, then up to the taste area deep in the side of the brain */
      const wire = k === 4 ? S(0, .12, u) : k === 5 ? 1 : 0; wires.forEach(m => { m.visible = wire > .01; m.material.opacity = .6 * wire; });
      if (k >= 4) {
        A.glow('nose/tongue', '#ffb03a', .08 + .08 * beat); for (let i = 0; i < 14; i++) { const p = (t * .26 + i / 14) % 1, first = p < .55, q = first ? (i % 2 ? ways.back : ways.front)(p / .55) : ways.up((p - .55) / .45), on = k === 4 ? S(0, .1, u - p * .45) : 1; A.spark(q, SIGNAL, 7 * on * Math.min(1, p * 14, (1 - p) * 14)); }
        A.spark(at([-36, 1640, 10]), '#ffd24a', (26 + 12 * beat) * (k === 4 ? S(.45, .65, u) : 1));
      }
      if (k === 5) {
        for (let i = 0; i < 22; i++) { const p = (t * .27 + A.rnd(i)) % 1, q = ways.behind(p), v = 3 * S(0, .1, p); A.spark([q[0], q[1] + (A.rnd(i + 50) - .5) * v, q[2] + (A.rnd(i + 70) - .5) * v * 1.6], SMELL, 6 * pop(p)); }
        smellGoes(10, .36, S(.12, .3, u)); const m = S(.35, .5, u); for (let i = 0; i < 8; i++) { const p = (t * .5 + i / 8) % 1; A.spark((i % 2 ? ways.mixB : ways.mixA)(p), SIGNAL, 7.5 * m * pop(p)); }
        A.spark(at([-13, 1631, 48]), '#ffd24a', (34 + 14 * beat) * S(.45, .6, u));
      }
      if (A.hit(.7)) A.hiss({ hz: 1500, to: 2600, q: .7, s: .9, vol: .2, rise: .35 }); if (A.hit(1.9)) A.hiss({ hz: 1500, to: 2600, q: .7, s: .7, vol: .17, rise: .3 });                       // two soft sniffs
      if (A.hit(14.6)) { A.hiss({ hz: 900, q: 1.4, s: .16, vol: .32, rise: .03 }); A.hiss({ hz: 700, q: 1.4, s: .2, vol: .24, rise: .04, at: .2 }); }                                            // the bite
      if (A.hit(25.6)) [523, 659, 784].forEach((hz, i) => A.tone({ hz, s: .7, vol: .09, rise: .05, at: i * .14 }));
    }
  });
})();
