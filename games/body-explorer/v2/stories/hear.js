/* HOW YOU HEAR. Facts and sources: notes/hear.md. The 3D ear is models/ear.js (left ear, true place and size), its texts are in senses.js */
(function () {
  'use strict';
  const both = c => ({ m: c, f: Object.assign({}, c, { at: [c.at[0], c.at[1] - 54, c.at[2] + 13] }) }), cam = (at, tall, wide, from) => both({ at, tall, wide, from });
  /* places in the man's head, in mm. The woman's are moved by hers() */
  const CANAL = [[150, 1590, 8], [110, 1588, -2], [86, 1584, -10], [74.7, 1582.6, -13.2], [68.5, 1583, -11.4], [61.5, 1582.8, -9.4], [53.5, 1581.2, -7.2], [46.6, 1579.3, -5.4]],
    SNAIL = [[40.3, 1582.2, -8.2], [37.9, 1581, -5.4], [37.75, 1579.87, -5.58], [36.72, 1577.93, -5.21], [35.15, 1576.96, -4.08], [33.68, 1577.27, -2.61], [32.88, 1578.65, -1.34], [33.03, 1580.51, -.71], [34.05, 1582.12, -.87], [35.53, 1582.88, -1.68], [36.91, 1582.55, -2.76], [37.71, 1581.32, -3.64], [37.71, 1579.7, -3.98], [37, 1578.32, -3.66], [35.93, 1577.67, -2.81], [34.96, 1577.9, -1.76], [34.48, 1578.85, -.87], [34.64, 1580.08, -.43], [35.37, 1581.09, -.52], [36.35, 1581.53, -1.01], [37.24, 1581.26, -1.64], [37.73, 1580.47, -2.12], [37.73, 1579.5, -2.24], [37.34, 1578.73, -1.97], [36.79, 1578.41, -1.43], [36.35, 1578.57, -.83], [36.21, 1579.06, -.37], [36.4, 1579.61, -.16]],
    NERVE = [[35.4, 1580.2, -2.8], [34.1, 1580.6, -4.3], [32.3, 1581.4, -7.6], [30.1, 1582.2, -12.4], [27.3, 1582.5, -19], [15, 1581.8, -17.6]],
    HEARL = [50, 1633, -14], HEARR = [-50, 1633, -14], PIVOT = [46.2, 1588.2, -7.6], DN = [.8645, -.4021, .3016];
  const TOL = [[15, 1581.8, -17.6], [10, 1590, -14], [9, 1608, -8], [15, 1626, -11], [32, 1631, -14], HEARL], TOR = [[15, 1581.8, -17.6], [6, 1587, -14], [-6, 1594, -12], [-9, 1610, -8], [-15, 1626, -11], [-32, 1631, -14], HEARR];
  let rings = [], air, snail, nerve, toL, toR, hers;

  /* ---------- small pictures ---------- */
  const BELL = '#f2b632', BLUE = '#3d8fe0', PINK = '#eaa79a', LILAC = '#b58cc0', SPARK = '#ff9d1c';
  function bell(g, x, y, s, a) { g.save(); g.translate(x, y); g.scale(s, s); g.rotate(a); g.fillStyle = '#b9791a'; g.beginPath(); g.arc(0, 47, 11, 0, 7); g.fill(); g.fillStyle = BELL; g.beginPath(); g.moveTo(-46, 40); g.quadraticCurveTo(-32, 22, -31, -8); g.bezierCurveTo(-30, -52, 30, -52, 31, -8); g.quadraticCurveTo(32, 22, 46, 40); g.closePath(); g.fill(); g.beginPath(); g.arc(0, -46, 8, 0, 7); g.fill(); g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 7; g.beginPath(); g.moveTo(-17, -18); g.quadraticCurveTo(-18, 6, -22, 20); g.stroke(); g.restore(); }
  function airPic(g, w, h, u, t, A) { // bits of air squash together and spread apart; each one only wobbles to and fro
    bell(g, 80, h * .47, 1.25, .16 * Math.sin(t * 9));
    for (let i = 0; i < 26; i++) for (let j = 0; j < 6; j++) { const x = 170 + i * 16 + (A.rnd(i * 6 + j) - .5) * 9, y = 50 + j * 42 + (A.rnd(i * 6 + j + 300) - .5) * 24; A.dot(BLUE, x + 15 * Math.sin(x * .052 - t * 5), y, 5.5); } }
  function drumPic(g, w, h, u, t, A) {
    [[.27, 26, 'loud', 1], [.76, 7, 'quiet', .55]].forEach(([fx, amp, name, s]) => { const x = w * fx, y = h * .43, d = amp * Math.sin(t * 9);
      g.strokeStyle = '#d3b7a6'; g.lineWidth = 16; g.beginPath(); g.moveTo(x, y - 108); g.lineTo(x, y - 90); g.moveTo(x, y + 90); g.lineTo(x, y + 108); g.stroke();
      g.strokeStyle = 'rgba(224,138,120,.3)'; g.lineWidth = 5; for (const e of [-amp, amp]) { g.beginPath(); g.moveTo(x, y - 90); g.quadraticCurveTo(x + 2 * e, y, x, y + 90); g.stroke(); }
      g.strokeStyle = '#e08a78'; g.lineWidth = 9; g.beginPath(); g.moveTo(x, y - 90); g.quadraticCurveTo(x + 2 * d, y, x, y + 90); g.stroke();
      g.strokeStyle = BLUE; for (let i = 0; i < 3; i++) { const q = (t * .9 + i / 3) % 1; g.globalAlpha = Math.sin(q * Math.PI); g.lineWidth = 3 + 6 * s * s; g.beginPath(); g.arc(x + 190 - 150 * q, y, 62, Math.PI - .55 * s, Math.PI + .55 * s); g.stroke(); } g.globalAlpha = 1; A.word(name, x, h - 28, 32, A.ink, 'center'); }); }
  function bonesPic(g, w, h, u, t, A) { // the three bones drawn flat, passing the wobble from right to left like the 3D picture
    const a = .07 * Math.sin(t * 9), bone = '#eadfc6', edge = '#a8946c', shape = f => { g.beginPath(); f(); g.fillStyle = bone; g.fill(); g.strokeStyle = edge; g.lineWidth = 4; g.stroke(); };
    const limb = (p, r) => { for (const [c, k] of [[edge, 4], [bone, 0]]) { g.strokeStyle = c; g.lineWidth = r + k * 2; g.beginPath(); g.moveTo(...p[0]); g.quadraticCurveTo(...p[1], ...p[2]); g.stroke(); } };
    const push = 230 * a * .75; g.strokeStyle = '#e08a78'; g.lineWidth = 9; g.beginPath(); g.moveTo(462, 92); g.quadraticCurveTo(392 + push * 1.4, 190, 378, 290); g.stroke();
    g.save(); g.translate(360, 70); g.rotate(-a); limb([[-34, 20], [-52, 90], [-84, 138]], 15); shape(() => g.ellipse(-26, 4, 30, 36, .2, 0, 7)); limb([[22, 20], [58, 70], [44, 128]], 16); shape(() => g.ellipse(18, -2, 31, 38, -.15, 0, 7)); g.restore();
    const x = push; for (const [c, r] of [[edge, 17], [bone, 9]]) { g.strokeStyle = c; g.lineWidth = r; g.beginPath(); g.moveTo(262 + x, 212); g.quadraticCurveTo(200 + x, 172, 150 + x, 178); g.moveTo(262 + x, 212); g.quadraticCurveTo(200 + x, 252, 150 + x, 244); g.stroke(); }
    shape(() => g.arc(266 + x, 212, 12, 0, 7)); shape(() => g.ellipse(146 + x, 211, 10, 48, 0, 0, 7));
    A.word('hammer', 412, 34, 28); A.word('anvil', 292, 34, 28, A.ink, 'right'); A.word('stirrup', 190, 300, 28, A.ink, 'center'); }
  function wavePic(g, w, h, u, t, A) { // the curly tube rolled out: high sounds near the start, low ones deep inside
    const low = u > .5, x0 = 40, x1 = w - 40, y = h * .47, top = x => 52 - 26 * (x - x0) / (x1 - x0), peak = low ? .74 : .2, wide = low ? .16 : .075;
    g.fillStyle = 'rgba(181,140,192,.35)'; g.strokeStyle = LILAC; g.lineWidth = 6; g.beginPath(); g.moveTo(x0, y - 58); g.lineTo(x1 - 20, y - 32); g.quadraticCurveTo(x1 + 14, y, x1 - 20, y + 32); g.lineTo(x0, y + 58); g.closePath(); g.fill(); g.stroke();
    const amp = q => { const d = q - peak; return Math.exp(-((d / (d > 0 ? wide * .45 : wide * 1.5)) ** 2)); }, fade = Math.min(1, Math.min(u % .5, .5 - u % .5) * 8);
    const gl = g.createRadialGradient(x0 + peak * (x1 - x0), y, 4, x0 + peak * (x1 - x0), y, 62); gl.addColorStop(0, 'rgba(255,196,40,.75)'); gl.addColorStop(1, 'rgba(255,196,40,0)'); g.globalAlpha = fade; g.fillStyle = gl; g.fillRect(x0, y - 62, x1 - x0, 124); g.globalAlpha = 1;
    g.strokeStyle = BLUE; g.lineWidth = 7; g.beginPath(); for (let i = 0; i <= 120; i++) { const q = i / 120, x = x0 + 8 + q * (x1 - x0 - 26); const v = y + .72 * top(x) * amp(q) * fade * Math.sin(q * (low ? 34 : 80) - t * 8); i ? g.lineTo(x, v) : g.moveTo(x, v); } g.stroke();
    A.word('start', x0, 40, 28); A.word('deep inside', x1, 40, 28, A.ink, 'right'); A.word(low ? 'low sound: boom' : 'high sound: tweet', w / 2, h - 34, 32, '#d97a00', 'center'); }
  function hairPic(g, w, h, u, t, A) { // hair cells: the ripple bends the hairs, a signal runs down
    const y = 150, beat = t * 5; g.fillStyle = 'rgba(181,140,192,.4)'; g.fillRect(0, 214, w, 36);
    g.strokeStyle = 'rgba(61,143,224,.75)'; g.lineWidth = 7; for (const yy of [30, 54]) { g.beginPath(); for (let x = 0; x <= w - 132; x += 8) { const v = yy + 9 * Math.sin(x * .03 - beat); x ? g.lineTo(x, v) : g.moveTo(x, v); } g.stroke(); }
    for (let i = 0; i < 4; i++) { const x = 62 + i * 108, b = Math.sin(x * .03 - beat - .5), on = A.clamp(b, 0, 1);
      g.strokeStyle = '#e2b33c'; g.lineWidth = 8; g.beginPath(); g.moveTo(x, 238); g.quadraticCurveTo(x, 292, x + 46, 296); g.lineTo(w, 296); g.stroke();
      g.fillStyle = '#e58f86'; g.beginPath(); g.moveTo(x - 27, y); g.lineTo(x + 27, y); g.quadraticCurveTo(x + 34, y + 60, x + 17, y + 92); g.quadraticCurveTo(x, y + 104, x - 17, y + 92); g.quadraticCurveTo(x - 34, y + 60, x - 27, y); g.fill(); g.globalAlpha = on; g.fillStyle = '#ffc42e'; g.fill(); g.globalAlpha = 1; A.dot('#a8514b', x, y + 58, 10);
      g.strokeStyle = '#8a4d72'; g.lineWidth = 6; for (let j = -2; j <= 2; j++) { const L = 40 + j * 7, a = .55 * b; g.beginPath(); g.moveTo(x + j * 10, y); g.quadraticCurveTo(x + j * 10, y - L * .5, x + j * 10 + L * Math.sin(a), y - L * Math.cos(a)); g.stroke(); }
      const q = ((beat + .5 - x * .03) / (2 * Math.PI) % 1 + 1) % 1, s = (q - .5 + 1) % 1; if (s < .95) { const d = s * (w - x) * 1.05; const p = d < 50 ? [x + d * .3, 244 + d] : [x + d, 296]; if (p[0] < w - 6) A.dot(SPARK, p[0], Math.min(296, p[1]), 9); } }
    A.word('ripple', w - 6, 42, 28, BLUE, 'right'); A.word('hairs', w - 6, 122, 28, '#a8628c', 'right'); A.word('signal', w - 6, 268, 28, '#d97a00', 'right'); }
  function brainPic(g, w, h, u, t, A) { // from the front: both sides listen
    const x = 170, y = 158; for (const s of [-1, 1]) { g.fillStyle = '#e9b4ae'; g.strokeStyle = '#b9776f'; g.lineWidth = 6; g.beginPath(); g.moveTo(x, y - 104); g.bezierCurveTo(x + s * 80, y - 126, x + s * 150, y - 50, x + s * 134, y + 22); g.bezierCurveTo(x + s * 126, y + 80, x + s * 60, y + 86, x + s * 40, y + 50); g.lineTo(x, y + 40); g.closePath(); g.fill(); g.stroke();
      const on = A.smooth(.3, .5, u) * (.7 + .3 * Math.sin(t * 6)), q = g.createRadialGradient(x + s * 92, y + 12, 3, x + s * 92, y + 12, 44); q.addColorStop(0, 'rgba(255,190,20,' + on + ')'); q.addColorStop(1, 'rgba(255,190,20,0)'); g.fillStyle = q; g.beginPath(); g.arc(x + s * 92, y + 12, 44, 0, 7); g.fill(); }
    g.strokeStyle = '#b9776f'; g.lineWidth = 5; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(x + s * 26, y - 62); g.quadraticCurveTo(x + s * 58, y - 80, x + s * 84, y - 52); g.moveTo(x + s * 22, y - 18); g.quadraticCurveTo(x + s * 50, y - 36, x + s * 72, y - 16); g.stroke(); }
    g.fillStyle = '#ecc9b8'; g.beginPath(); g.moveTo(x - 24, y + 44); g.lineTo(x + 24, y + 44); g.lineTo(x + 15, y + 128); g.lineTo(x - 15, y + 128); g.fill();
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const q = (u * 2.4 - i * .12) % 1; if (q > 0) { const a = q < .5 ? [x + s * 4, y + 116 - 160 * q] : [x + s * (4 + 176 * (q - .5)), y + 36 - 48 * (q - .5)]; A.dot(SPARK, a[0], a[1], 8); } }
    const pop = A.smooth(.4, .6, u); if (pop > .02) { g.save(); g.translate(446, 142); g.scale(pop, pop); bell(g, 0, -12, 1.2, .18 * Math.sin(t * 9)); A.word('Ding!', 0, 98, 40, '#d97a00', 'center'); g.restore(); } }
  const pic = (title, text, draw) => ({ title, text, draw });

  BX.story({
    id: 'hear', layer: 'senses', name: 'How you hear', files: ['ear', 'brain'], sound: true,
    show: /^ear\/(?!flap)/, faint: /^brain\/(brainL|brainR|stem|cerebellum)$/,
    steps: [
      { s: 4.5, say: 'Sounds are wobbles in the air. Your ear scoops them up.', cam: cam([74, 1588, -8], 96, 112, [.5, .12, 1]), pic: pic('Zoom in: wobbling air', 'A bell shakes. It squashes the air and lets it spread out again.', airPic) },
      { s: 4.5, say: 'The wobbles hit your eardrum and make it wobble too.', cam: cam([49, 1582, -6], 27, 36, [.42, .16, 1]), pic: pic('Your eardrum', 'Loud sounds make big wobbles, quiet sounds small ones. Real wobbles are far too tiny to see.', drumPic) },
      { s: 4.5, say: 'Three tiny bones pass the wobble on, one after the other.', cam: cam([43, 1583.2, -7], 17, 22, [-.12, .26, 1]), pic: pic('Three tiny bones', 'The stirrup is the smallest bone in your body, about 3 millimetres tall.', bonesPic) },
      { s: 5, say: 'The last bone pushes in and out. Ripples run through the liquid in a curly tube.', cam: cam([37.4, 1581.8, -5], 15, 19, [.22, .1, 1]), pic: pic('The curly tube, rolled out', 'High sounds are picked up near the start, low sounds deep inside.', wavePic) },
      { s: 4.5, say: 'The ripples bend tiny hairs inside the tube. That makes a signal!', cam: cam([34.6, 1581, -6], 15, 19, [-.2, .2, 1]), pic: pic('Zoom in: hair cells', 'They are far too small to see. There are thousands of them in each ear.', hairPic) },
      { s: 5, say: 'A nerve takes the signal to your brain. Now you hear the bell!', cam: cam([4, 1610, -8], 205, 180, [.3, .16, 1]), pic: pic('Your brain listens', 'Both sides of your brain help to work out what you hear.', brainPic) }
    ],
    start(A) {
      hers = p => A.pick([p[0], p[1] - 54, p[2] + 13], p); const way = L => A.way(L.map(hers)); air = way(CANAL); snail = way(SNAIL); nerve = way(NERVE); toL = way(TOL); toR = way(TOR);
      const G = new A.THREE.TorusGeometry(1, .055, 10, 56); rings = Array.from({ length: 7 }, () => A.add(new A.THREE.Mesh(G, new A.THREE.MeshBasicMaterial({ color: A.mat('#3d8fe0').color, transparent: true, depthWrite: false }))));
    },
    tick(A, k, u, t) {
      const close = k > 0 && k < 5; A.outline(close ? 0 : 1); if (k < 5) A.see(/^brain\//, 0);
      /* rings of sound: they get narrow at the ear canal and stop at the eardrum */
      rings.forEach((r, i) => { const q = (t * .34 + i / 7) % 1, on = k < 2 && !(k === 0 && q > t * .5); r.visible = on; if (!on) return; const p = air(q), z = air(Math.min(1, q + .01)), b = air(q - .01), rad = A.mix(17, 3.1, A.smooth(.12, .62, q)); r.position.copy(A.v(p)); r.scale.set(rad / 1000, rad / 1000, rad / 1000 * (q > .6 ? .6 : 1)); r.quaternion.setFromUnitVectors(new A.THREE.Vector3(0, 0, 1), A.v([z[0] - b[0], z[1] - b[1], z[2] - b[2]]).normalize()); r.material.opacity = .8 * A.smooth(0, .12, q) * A.smooth(1, .93, q); });
      /* eardrum and bones move as one chain; drawn far bigger than real */
      const on = k === 0 ? A.smooth(3, 4, t) * .7 : k < 5 ? 1 : 0, a = .042 * on * (Math.sin(t * 9) - 1.35), x = 5.9 * a;   // only inwards: the foot of the stirrup never leaves its window
      A.move('ear/eardrum', { by: DN.map(v => v * x) }); const pv = { turn: [0, 0, 1, a], about: hers(PIVOT) }; A.move('ear/hammer', pv); A.move('ear/anvil', pv); A.move('ear/stirrup', { by: [5.6 * a, 0, 0] });
      if (k === 1) A.glow('ear/eardrum', '#ff9a5a', .35 + .25 * Math.sin(t * 9));
      if (k === 2) ['hammer', 'anvil', 'stirrup'].forEach((n, i) => A.glow('ear/' + n, '#ffb52e', .55 * Math.max(0, 1 - Math.abs(u * 4.2 - .7 - i * 1.1)) + .06));
      if (k >= 2 && k < 5) { A.see('ear/earcanal', .3); A.see('ear/outerear', 0); if (k > 2) { A.see('ear/eardrum', .35); A.see('ear/drumrim', .35); } }
      if (k === 3 || k === 4) { A.see('ear/cochlea', .42); A.see(/^ear\/(canals|levelloop)$/, .3); for (const n of ['hammer', 'anvil']) A.see('ear/' + n, .45);
        for (let j = 0; j < (k === 3 ? 3 : 2); j++) for (let i = 0; i < 9; i++) { const q = (t * .3 + j / (k === 3 ? 3 : 2)) % 1 - i * .012; if (q > 0) A.spark(snail(q), '#2f86e6', (1.35 - .5 * q) * (1 - i / 14)); } }
      if (k === 4) { A.glow('ear/cochlea', '#ffc21f', .22 + .18 * Math.sin(t * 5)); for (let j = 0; j < 3; j++) A.trail(nerve, (u * 2.2 + j / 3) % 1.1, '#ff9d1c', 1.5, 6, .035); }
      if (k === 5) { A.see('ear/outerear', .5); A.see('ear/earcanal', .5); const go = (u * 5 * .55) % 1.375;
        A.trail(nerve, go * 5, '#ff9d1c', 7, 5, .14); for (const w of [toL, toR]) for (const d of [0, .32]) A.trail(w, go * 1.6 - .22 - d, '#ff9d1c', 9, 7, .035);
        const lit = A.smooth(.3, .46, u) * (.8 + .2 * Math.sin(t * 6)); for (const p of [HEARL, HEARR]) { A.spark(hers(p), '#ffc21f', 46 * lit); A.spark(hers(p), '#ff9d1c', 22 * lit); } }
      if (A.hit(.5)) { A.tone({ hz: 1047, s: 1.6, vol: .16 }); A.tone({ hz: 2093, s: .9, vol: .05 }); } if (A.hit(25.2)) { A.tone({ hz: 1047, s: 1.6, vol: .16 }); A.tone({ hz: 2093, s: .9, vol: .05 }); }
    }
  });
})();
