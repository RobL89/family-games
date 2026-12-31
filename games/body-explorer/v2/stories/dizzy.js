/* WHY YOU GET DIZZY. Facts and sources: notes/dizzy.md. Same 3D ear as hear.js (models/ear.js), its texts are in senses.js.
   The spin is to the body's own left. The liquid first lags (runs the other way round the loop), later it runs on. */
(function () {
  'use strict';
  const both = c => ({ m: c, f: Object.assign({}, c, { at: [c.at[0], c.at[1] - 54, c.at[2] + 13] }) }), cam = (at, tall, wide, from) => both({ at, tall, wide, from });
  const LOOP = [[38.43, 1584.72, -8.12], [39.13, 1584.79, -7.96], [39.85, 1584.78, -7.98], [40.54, 1584.69, -8.18], [41.14, 1584.52, -8.55], [41.6, 1584.28, -9.05], [41.9, 1584, -9.65], [42, 1583.7, -10.3], [41.9, 1583.4, -10.95], [41.6, 1583.12, -11.55], [41.14, 1582.88, -12.05], [40.54, 1582.71, -12.42], [39.85, 1582.62, -12.62], [39.13, 1582.61, -12.64], [38.43, 1582.68, -12.48], [37.75, 1582.9, -11.6], [37.4, 1583.4, -10.2], [37.7, 1584.2, -8.9], [38.43, 1584.72, -8.12]],
    FOOT = [39.13, 1583.99, -7.96], NERVE = [[38.5, 1584.4, -8.4], [35.7, 1582.8, -8.8], [33.3, 1583.2, -11], [30.3, 1583.4, -14.4], [26.9, 1583.5, -18.8], [15, 1581.8, -17.6], [8, 1585, -20]], HUB = [4, 1588, -20],
    SEE = s => [[s * 30, 1597, 47], [s * 20, 1604, 28], [s * 7, 1610, 10], [s * 4, 1604, -6], HUB];
  /* what the liquid and the flap do. t: seconds in the round. Spin starts at 4.5, stops at 18.3 */
  const T0 = 4.7, T1 = 18.3, sm = (a, b, x) => { const q = Math.min(1, Math.max(0, (x - a) / (b - a))); return q * q * (3 - 2 * q); };
  const lean = t => -sm(T0, T0 + 1.1, t) * (1 - sm(14, 16.8, t)) + sm(T1, T1 + 1, t) * (1 - sm(25.6, 27.8, t));
  const ran = t => t < T0 ? 0 : t < T1 ? -1.1 * (1 - Math.exp(-(t - T0) / 3.6)) : -1.1 * (1 - Math.exp(-(T1 - T0) / 3.6)) + 1.1 * (1 - Math.exp(-(t - T1) / 3.2));   // turns of the liquid round the loop, seen from inside the ear
  const turned = t => { const w = 2.6; if (t < T0) return 0; const a = Math.min(t, T1) - T0, up = Math.min(a, .8); let r = w * (up * up / 1.6 + Math.max(0, a - .8)); if (t > T1) { const d = Math.min(t - T1, .35); r += w * (d - d * d / .7); } return r; };   // how far the child has turned
  let loop, nerve, seeL, seeR, hers, twins = [];
  const SKIN = '#f0c9ad', HAIR = '#6b4326', BLUE = '#3d8fe0', FLAP = '#f0912e', SPARK = '#ff9d1c';

  function arrow(g, x, y, r, a0, a1, c, wd) { const s = a1 > a0 ? 1 : -1; g.strokeStyle = g.fillStyle = c; g.lineWidth = wd; g.beginPath(); g.arc(x, y, r, a0, a1, s < 0); g.stroke(); const p = [x + r * Math.cos(a1), y + r * Math.sin(a1)], d = [-Math.sin(a1) * s, Math.cos(a1) * s], n = [Math.cos(a1), Math.sin(a1)], L = wd * 2.3; g.beginPath(); g.moveTo(p[0] + d[0] * L, p[1] + d[1] * L); g.lineTo(p[0] + n[0] * L * .85, p[1] + n[1] * L * .85); g.lineTo(p[0] - n[0] * L * .85, p[1] - n[1] * L * .85); g.fill(); }
  /* child seen from above, nose down at rest. On this canvas a turn to the own left is anticlockwise */
  function child(g, x, y, s, a) { g.save(); g.translate(x, y); g.scale(s, s); g.rotate(-a); g.strokeStyle = '#2f7f8f'; g.lineWidth = 30; g.beginPath(); g.moveTo(-58, 0); g.lineTo(58, 0); g.stroke(); g.strokeStyle = SKIN; g.lineWidth = 17; g.beginPath(); g.moveTo(-64, 2); g.lineTo(-104, 14); g.moveTo(64, 2); g.lineTo(104, 14); g.stroke();
    g.fillStyle = SKIN; g.beginPath(); g.ellipse(0, 40, 8, 9, 0, 0, 7); g.fill(); for (const q of [-1, 1]) { g.beginPath(); g.ellipse(q * 37, 4, 7, 11, 0, 0, 7); g.fill(); } g.fillStyle = SKIN; g.beginPath(); g.arc(0, 4, 36, 0, 7); g.fill(); g.fillStyle = HAIR; g.beginPath(); g.arc(0, -2, 36, 0, 7); g.fill(); g.strokeStyle = 'rgba(255,255,255,.25)'; g.lineWidth = 5; g.beginPath(); g.arc(-4, -6, 21, 3.4, 5); g.stroke(); g.restore(); }
  /* the level loop from above: liquid and flap */
  function ringPic(g, x, y, R, t, A) { const L = lean(t), f = ran(t); g.strokeStyle = '#8fbfe2'; g.lineWidth = 50; g.beginPath(); g.arc(x, y, R, 0, 7); g.stroke(); g.strokeStyle = 'rgba(214,236,250,1)'; g.lineWidth = 38; g.beginPath(); g.arc(x, y, R, 0, 7); g.stroke();
    for (let i = 0; i < 16; i++) { const a = Math.PI / 2 - (i / 16 + f) * 2 * Math.PI, r = R + (A.rnd(i) - .5) * 22, d = Math.abs(Math.atan2(Math.sin(a - Math.PI / 2), Math.cos(a - Math.PI / 2))); if (d > .2) A.dot(BLUE, x + r * Math.cos(a), y + r * Math.sin(a), 6); }
    g.strokeStyle = FLAP; g.lineWidth = 13; g.beginPath(); g.moveTo(x, y + R + 19); g.quadraticCurveTo(x, y + R + 2, x + 30 * L, y + R - 13); g.stroke(); }
  const spinPic = word => (g, w, h, u, t, A) => { const a = turned(t), going = t > T0 && t < T1; child(g, 140, 146, 1.12, a); if (going) for (const s of [0, Math.PI]) arrow(g, 140, 146, 128, .75 - 0 + s, -.35 + s, '#7b8b97', 8); ringPic(g, 432, 142, 88, t, A);
    A.word(typeof word === 'function' ? word(t) : word, 140, h - 24, 30, A.ink, 'center'); A.word('inside a loop', 432, h - 24, 30, A.ink, 'center'); };
  function headsPic(g, w, h, u, t, A) { // one loop for each way to move your head
    const S = Math.sin(t * 2.6), face = (x, y, f) => { g.save(); g.translate(x, y); f(); g.restore(); }, ink = '#5a3a26';
    const front = (dx, dy) => { g.fillStyle = SKIN; for (const q of [-1, 1]) { g.beginPath(); g.ellipse(q * 54 - dx * .4, 6, 10, 15, 0, 0, 7); g.fill(); } g.beginPath(); g.ellipse(0, 0, 54, 63, 0, 0, 7); g.fill(); g.fillStyle = HAIR; g.beginPath(); g.ellipse(0, -8, 56, 60, 0, Math.PI, 0); g.quadraticCurveTo(38, -34 + dy * .5, 0, -32 + dy * .5); g.quadraticCurveTo(-38, -34 + dy * .5, -56, -8); g.fill(); for (const q of [-1, 1]) A.dot(ink, q * 19 + dx, 2 + dy, 5.5); g.strokeStyle = ink; g.lineWidth = 5; g.beginPath(); g.arc(dx, 20 + dy, 14, .4, 2.74); g.stroke(); };
    face(98, 128, () => front(0, 13 * S)); face(290, 128, () => { g.translate(0, 60); g.rotate(.26 * S); g.translate(0, -60); front(0, 0); }); face(482, 128, () => front(20 * S, 0));
    ['nod', 'tilt', 'turn'].forEach((s, i) => A.word(s, 98 + 192 * i, 250, 34, '#1f78c8', 'center')); A.word('together they feel every move', w / 2, h - 28, 28, A.ink, 'center'); }
  function mixPic(g, w, h, u, t, A) { // ears say one thing, eyes another
    const bx = w / 2, by = 116; g.fillStyle = '#e9b4ae'; g.strokeStyle = '#b9776f'; g.lineWidth = 6; g.beginPath(); g.moveTo(bx - 74, by + 24); g.bezierCurveTo(bx - 104, by - 40, bx - 40, by - 88, bx, by - 66); g.bezierCurveTo(bx + 40, by - 88, bx + 104, by - 40, bx + 74, by + 24); g.quadraticCurveTo(bx, by + 62, bx - 74, by + 24); g.fill(); g.stroke(); g.lineWidth = 5; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(bx + s * 40, by - 44); g.quadraticCurveTo(bx + s * 66, by - 40, bx + s * 62, by - 14); g.moveTo(bx + s * 70, by + 14); g.quadraticCurveTo(bx + s * 44, by + 4, bx + s * 40, by + 24); g.stroke(); } A.word('?', bx, by - 6, 62 + 6 * Math.sin(t * 4), '#a3473c', 'center');
    g.save(); g.translate(82, 116); g.scale(.72, .72); ringPic(g, 0, 0, 72, t, A); g.restore();
    g.save(); g.translate(w - 82, 116); g.fillStyle = '#fff'; g.strokeStyle = '#b98f78'; g.lineWidth = 6; g.beginPath(); g.moveTo(-62, 0); g.quadraticCurveTo(0, -62, 62, 0); g.quadraticCurveTo(0, 62, -62, 0); g.fill(); g.stroke(); A.dot('#7a4b28', 0, 0, 27); A.dot('#14110f', 0, 0, 13); A.dot('#fff', -9, -9, 5); g.restore();
    for (let i = 0; i < 3; i++) { const q = (t * .7 + i / 3) % 1; A.dot(SPARK, 154 + 44 * q, 116, 8); A.dot('#3fa66a', w - 150 - 44 * q, 116, 8); }
    A.word('ears:', 82, 226, 30, '#d97a00', 'center'); A.word('spinning!', 82, 262, 30, '#d97a00', 'center'); A.word('eyes:', w - 82, 226, 30, '#2e8a55', 'center'); A.word('standing still', w - 98, 262, 30, '#2e8a55', 'center'); }
  const pic = (title, text, draw) => ({ title, text, draw }), CLOSE = cam([39.7, 1584, -10], 7.2, 9, [-.1, .75, .9]);

  BX.story({
    id: 'dizzy', layer: 'senses', name: 'Why you get dizzy', files: ['ear', 'brain'],
    show: /^ear\/(cochlea|canals|levelloop|flap|earnerve)$/, faint: /^brain\/(brainL|brainR|stem|cerebellum|eye_white|iris|pupil|optic)$/,
    steps: [
      { s: 4.5, say: 'Deep in each ear are three tiny loops full of liquid.', cam: cam([0, 1586, -4], 88, 100, [.12, .2, 1]), pic: pic('Three loops, three ways to move', 'They tell your brain how your head is moving.', headsPic) },
      { s: 4.5, say: 'Start to spin! The liquid gets left behind and pushes a soft flap over.', cam: CLOSE, pic: pic('Start to spin', 'You turn, but the liquid is slow to start.', spinPic('you, from above')) },
      { s: 4.2, say: 'The bent flap tells your brain: we are turning!', cam: cam([22, 1590, -14], 62, 66, [.25, .3, 1]), pic: pic('The flap is bent', 'Tiny hairs in the flap bend too. That makes the signal.', spinPic('spinning')) },
      { s: 4.8, say: 'Keep spinning, and the liquid catches up. The flap stands up again.', cam: CLOSE, pic: pic('The liquid catches up', 'Now it goes round as fast as you do.', spinPic('still spinning')) },
      { s: 4.5, say: 'Stop! The liquid keeps going and pushes the flap the other way.', cam: CLOSE, pic: pic('You stop, the liquid does not', 'It is like water in a bucket that swirls on after you stop.', spinPic(t => t < T1 ? 'still spinning' : 'stopped')) },
      { s: 5.5, say: 'Your ears say you are spinning. Your eyes say you are not. You feel dizzy!', cam: cam([0, 1602, 4], 190, 170, [.35, .2, 1]), pic: pic('A mixed up brain', 'Soon the liquid stops too, and the dizzy feeling goes away.', mixPic) }
    ],
    start(A) {
      hers = p => A.pick([p[0], p[1] - 54, p[2] + 13], p); const way = L => A.way(L.map(hers)); loop = way(LOOP); nerve = way(NERVE); seeL = way(SEE(1)); seeR = way(SEE(-1));
      /* the same loops in the other ear: a mirrored copy, only for the views of the whole head */
      twins = []; for (const [n, c] of [['canals', '#8fc4ec'], ['levelloop', '#8fc4ec'], ['cochlea', '#dcb0dd']]) for (const m of A.get('ear/' + n)) { const o = new A.THREE.Mesh(m.geometry.clone(), A.mat(c)); o.scale.x = -1; twins.push(A.name(A.add(o), n === 'cochlea' ? n : 'canals')); }
    },
    tick(A, k, u, t) {
      const wide = k === 0 || k === 5, L = lean(t), f = ran(t); A.outline(wide ? 1 : 0); twins.forEach(o => { o.visible = wide; }); if (!wide && k !== 2) A.see(/^brain\//, 0); if (k === 2 || k === 0) A.see(/^brain\/(eye_white|iris|pupil|optic)$/, 0); if (k === 0 || k === 2) { A.see(/^brain\/brain[LR]$/, 0); A.see(/^brain\/(stem|cerebellum)$/, k ? .4 : .22); }   // so close, the folds of the big brain would only be in the way
      A.move('ear/flap', { turn: [0, 0, -1, .62 * L], about: hers(FOOT) });
      if (k === 0) { const b = .35 + .25 * Math.sin(t * 4); A.glow(/^ear\/(canals|levelloop)$/, '#4aa8ff', b); }
      twins.forEach((o, i) => { if (i < 2) o.material.emissive.copy(A.mat('#4aa8ff').color).multiplyScalar(k === 0 ? .2 + .12 * Math.sin(t * 4) : 0); });
      if (!wide) { A.see('ear/canals', k === 2 ? 1 : .2); A.see('ear/levelloop', k === 2 ? .6 : .34); A.see('ear/cochlea', .2); if (k !== 2) A.see('ear/earnerve', .3); A.glow('ear/flap', '#ffb52e', .12 + .3 * Math.abs(L));
        for (let i = 0; i < 18; i++) { const q = ((i / 18 + f) % 1 + 1) % 1; const p = loop(q), c = hers(FOOT); if (k !== 2 && Math.hypot(p[0] - c[0], p[1] - c[1] - .8, p[2] - c[2]) > .95) A.spark(p, '#2478dc', .55); } }
      if (k === 2) for (let j = 0; j < 3; j++) A.trail(nerve, (u * 2 + j / 3) % 1.12, '#ff9d1c', 3, 6, .035);
      if (k === 5) { const fade = A.smooth(1, .8, u); for (let j = 0; j < 2; j++) { if (fade > .3) A.trail(nerve, (u * 2.6 + j / 2) % 1.12, '#ff9d1c', 8, 5, .05); A.trail(seeL, (u * 2.2 + j / 2) % 1.12, '#3fa66a', 8, 6, .04); A.trail(seeR, (u * 2.2 + j / 2) % 1.12, '#3fa66a', 8, 6, .04); }
        A.spark(hers(HUB), '#ffc21f', 40 * (.8 + .2 * Math.sin(t * 5))); A.body.rotation.z = .022 * Math.sin(u * 4 * Math.PI) * A.smooth(1, .75, u); }
    }
  });
})();
