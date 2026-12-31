/* HOW YOU TALK. Facts and sources: notes/talk.md. Needs lib-sidehead.js
   Seconds: 0 to 4 breathe in | 4 to 7.5 the bands close | 7.5 to 12.5 air makes them wobble | then the same sound shaped three ways: 12.5 aah, 16.5 oooh, 20.5 mmm */
(function () {
  'use strict';
  const SOUND = '#ffa51e', AIR = '#3fa9ff', S0 = { aah: 12.9, ooh: 16.9, mmm: 20.9 };
  let H, air, ways, rings;
  const talks = [['aah', 12.5, 16.5], ['ooh', 16.5, 20.5], ['mmm', 20.5, 24.5]];
  const bands = (g, w, h, u, t, A) => { const shut = A.smooth(4.8, 6.4, t), on = A.smooth(7.6, 8.2, t); BX.voiceTop(g, A, { x: 210, open: (1 - shut) * .95 + on * (.07 + .07 * Math.sin(t * 11)), wobble: on * 6 * Math.sin(t * 11), down: t < 4.6 ? t * .6 : undefined, up: t > 7.5 ? t * .55 : undefined, labels: [['bands', 392, 130], ['front', 330, 30]] }); g.strokeStyle = A.ink; g.lineWidth = 4; g.beginPath(); g.moveTo(384, 134); g.lineTo(210 + A.mix(56, 24, shut), 158); g.stroke(); };
  /* lips from the front. o: open 0..1, w: half width */
  const lips = say => (g, w, h, u, t, A) => {
    const e = A.smooth(0, .12, u), P = { aah: [92, 78], ooh: [31, 28], mmm: [96, 0] }[say], W = A.mix(96, P[0], e), O = A.mix(0, P[1], e), cx = 210, cy = 172, buzz = u > .1 ? 1.6 * Math.sin(t * 40) : 0, thick = say === 'ooh' ? 34 : 26;
    g.fillStyle = '#e6bc9f'; g.beginPath(); g.ellipse(cx, 165, 188, 160, 0, 0, 7); g.fill(); g.fillStyle = '#cf9c80'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(cx + s * 24, 34, 13, 8, s * .3, 0, 7); g.fill(); }
    if (O > 2) { g.fillStyle = '#7d333b'; g.beginPath(); g.ellipse(cx, cy, W, O, 0, 0, 7); g.fill(); if (say === 'aah') { g.save(); g.clip(); g.fillStyle = '#fdfaf0'; g.beginPath(); g.ellipse(cx, cy - O, W * .72, 24, 0, 0, 7); g.fill(); g.fillStyle = '#d9696d'; g.beginPath(); g.ellipse(cx, cy + O, W * .7, 44, 0, 0, 7); g.fill(); g.restore(); } }
    const Y = O + buzz; g.fillStyle = '#c9706b'; g.beginPath(); g.moveTo(cx - W - 22, cy); g.bezierCurveTo(cx - W * .6, cy - Y - thick * 1.5, cx - 22, cy - Y - thick * 1.35, cx, cy - Y - thick); g.bezierCurveTo(cx + 22, cy - Y - thick * 1.35, cx + W * .6, cy - Y - thick * 1.5, cx + W + 22, cy); g.bezierCurveTo(cx + W * .7, cy + Y + thick * 1.75, cx - W * .7, cy + Y + thick * 1.75, cx - W - 22, cy); g.moveTo(cx + W, cy); g.ellipse(cx, cy, W, Math.max(1, O), 0, 0, 7, true); g.fill('evenodd');
    if (O < 3) { g.strokeStyle = '#8e4645'; g.lineWidth = 5; g.beginPath(); g.moveTo(cx - W - 14, cy + 1); g.quadraticCurveTo(cx, cy + 7, cx + W + 14, cy + 1); g.stroke(); }
    A.word({ aah: 'aah!', ooh: 'oooh!', mmm: 'mmm!' }[say], 484, 165, 54 + 3 * Math.sin(t * 8), '#e08a00', 'center');
  };
  /* a sung sound: a buzz like that of the bands, then the mouth lets some heights through better than others */
  const sing = (A, forms, s, vol) => A.sound((ac, out, when) => { const hz = A.pick(220, 122), deep = A.pick(1, .86); const n = ac.createOscillator(), v = ac.createOscillator(), vg = ac.createGain(), g = ac.createGain(); n.type = 'sawtooth'; n.frequency.setValueAtTime(hz * .94, when); n.frequency.linearRampToValueAtTime(hz, when + .25); n.frequency.linearRampToValueAtTime(hz * .9, when + s); v.frequency.value = 5; vg.gain.value = hz * .012; v.connect(vg); vg.connect(n.frequency);
    g.gain.setValueAtTime(0, when); g.gain.linearRampToValueAtTime(vol, when + .15); g.gain.setValueAtTime(vol, when + s - .35); g.gain.linearRampToValueAtTime(0, when + s); for (const f of forms) { const b = ac.createBiquadFilter(), k = ac.createGain(); b.type = 'bandpass'; b.frequency.value = f[0] * deep; b.Q.value = f[1]; k.gain.value = f[2]; n.connect(b); b.connect(k); k.connect(g); } g.connect(out); n.start(when); v.start(when); n.stop(when + s + .05); v.stop(when + s + .05); });
  const near = { f: { at: [0, 1474, 52], tall: 152, wide: 164, from: [1, .06, .14] }, m: { at: [0, 1528, 44], tall: 152, wide: 164, from: [1, .06, .14] } };
  BX.story({
    id: 'talk', layer: 'lungs', name: 'How you talk',
    show: /^lungs\/(nasal|trachea|bronchi|airways|diaphragm)$/, faint: /^lungs\/lung/, sound: true,
    parts: {
      cords: ['Vocal cords', 'These two bands are inside your voice box. They close and wobble when you talk, and open wide when you breathe.', 'They wobble more than 100 times every second!'],
      lips: ['Lips', 'Your lips open, close and go round. That helps to shape the sounds when you talk.', 'Try to say mmm with your lips open. It does not work!'],
      roof: ['Roof of your mouth', 'This hard roof keeps your mouth and your nose apart. You can feel it with your tongue.', 'Further back it is soft. That part is the soft palate.'],
      jawbone: WORDS.parts.bones.jaw
    },
    steps: [
      { s: 4, say: 'First you breathe in. Two bands in your voice box are wide open.', cam: { f: { at: [0, 1287, 25], tall: 500, wide: 310, from: [.8, .06, .62] }, m: { at: [0, 1338, 25], tall: 505, wide: 320, from: [.8, .06, .62] } }, pic: { title: 'Zoom in: voice box from above', text: 'Air goes down between the two bands, into your lungs.', draw: bands } },
      { s: 3.5, say: 'To talk, the two bands close together.', cam: { f: { at: [0, 1431, 24], tall: 122, wide: 124, from: [1, .1, .1] }, m: { at: [0, 1485, 24], tall: 122, wide: 124, from: [1, .1, .1] } }, pic: { title: 'Zoom in: voice box from above', text: 'The bands are called vocal cords.', draw: bands } },
      { s: 5, say: 'Air from your lungs pushes up and makes the bands wobble. That is your voice!', pic: { title: 'Zoom in: voice box from above', text: 'They wobble more than 100 times every second! This is slowed down.', draw: bands } },
      { s: 4, say: 'Your mouth shapes the sound. Open wide with your tongue low: aah!', cam: near, pic: { title: 'Look: open wide', text: 'Your jaw drops and leaves lots of room for the sound.', draw: lips('aah') } },
      { s: 4, say: 'Make your lips round and lift the back of your tongue: oooh!', pic: { title: 'Look: a small round hole', text: 'It is the same voice, but it comes out as a new sound.', draw: lips('ooh') } },
      { s: 4, say: 'Close your lips and the sound comes out of your nose: mmm!', pic: { title: 'Look: lips together', text: 'Hum and touch your nose. Can you feel it buzz?', draw: lips('mmm') } }
    ],
    start(A) {
      H = BX.sideHead(A); air = A.way('airL'); const P = L => A.way(L.map(q => H.at(q[0], q[1], 0))), up = [[23, 1488], [20, 1498], [10, 1511], [6.5, 1524]];
      ways = { up: P([[22, 1463], [22.5, 1478], [23, 1488], [20, 1498], [10, 1511]]), aah: P(up.concat([[9, 1537], [24, 1543.5], [48, 1543.5], [70, 1541], [88, 1531], [104, 1526]])), ooh: P(up.concat([[9, 1538], [24, 1546.8], [40, 1547.8], [58, 1545.6], [76, 1541], [95, 1536], [112, 1535]])), mmm: P(up.concat([[8, 1545], [16, 1562], [30, 1570], [55, 1571], [80, 1571], [97, 1567], [101, 1560], [103, 1551]])) };
      const X = A.THREE; rings = [0, 1, 2].map(() => { const g = new X.TorusGeometry(.01, .00045, 8, 40, 1.5); g.rotateZ(-.75); g.rotateY(-Math.PI / 2); return A.add(new X.Mesh(g, A.mat(SOUND, { see: .8, gloss: 0 }))); });
    },
    tick(A, k, u, t) {
      const S = A.smooth, T = BX.tongues, on = S(7.6, 8.2, t), want = { aah: S(12.6, 13.2, t) * (1 - S(16.1, 16.8, t)), ooh: S(16.3, 17, t) * (1 - S(20.1, 20.7, t)) };
      let tongue = H.tongue('rest', 'ah', want.aah); tongue = tongue.map((q, i) => [A.mix(q[0], T.oo[i][0], want.ooh), A.mix(q[1], T.oo[i][1], want.ooh)]);
      H.pose({ tongue, jaw: .2 * want.aah + .03 * want.ooh, veil: S(12, 12.7, t) * (1 - S(20.2, 20.9, t)) * .97, lips: { out: 6 * want.ooh, gap: 3 * want.aah + 5 * want.ooh }, wobble: on * (k === 2 ? .6 * Math.sin(t * 11) : .3 * Math.sin(t * 17)) });
      const f = H.parts.fold.mesh.material; f.emissive.copy(BX.lin(SOUND)); f.emissiveIntensity = .9 * Math.max(S(4.2, 4.8, t) * (1 - S(6.8, 7.4, t)), on * (k === 2 ? .7 + .3 * Math.sin(t * 11) : .8)) * (1 - S(24, 24.5, t));
      A.see(/^lungs\/lung/, .35); A.see('lungs/nasal', 1 - S(4, 4.6, t) * (1 - S(12.2, 12.8, t))); A.breathe(S(.3, 3.8, t) * (1 - A.clamp((t - 7.8) / 16.4, 0, 1))); A.outline(k === 0 ? .9 : .3);
      if (t < 4) for (let n = 0; n < 9; n++) { const v = t * .42 - n * .07; if (v > 0 && v < 1) A.spark(air(v), AIR, 15); }
      if (k === 2) { for (let n = 0; n < 7; n++) { const v = (t * .45 + n / 7) % 1; if (v < .52) A.spark(ways.up(v), AIR, 7 * S(0, .1, v) * on); else A.spark(ways.up(v), SOUND, 10 * on * (1 - S(.9, 1, v))); } }
      const o = talks.find(q => t >= q[1] + .3 && t < q[2] - .1);
      rings.forEach(r => { r.visible = false; });
      if (o) { const w = ways[o[0]], a = S(o[1] + .3, o[1] + .7, t) * (1 - S(o[2] - .5, o[2] - .1, t)); for (let n = 0; n < 12; n++) { const v = (t * .55 + n / 12) % 1; A.spark(w(v), SOUND, (6 + 3 * Math.sin(t * 9 + n)) * a); }
        const e = w(1); rings.forEach((r, i) => { const v = (t * .8 + i / 3) % 1; r.visible = a > .02; const hum = o[0] === 'mmm'; r.position.copy(A.v([0, e[1] + (hum ? 3 : 0), e[2] + (hum ? 3 : -6)])); r.rotation.x = hum ? .3 : 0; r.scale.setScalar(.6 + 1.7 * v); r.material.opacity = a * .85 * Math.sin(Math.PI * v); }); }
      if (A.hit(7.8)) sing(A, [[300, .8, .5], [900, .7, .25]], 4.2, .22);
      if (A.hit(S0.aah)) sing(A, [[850, 5, .9], [1350, 7, .6], [2900, 8, .2]], 3, .5); if (A.hit(S0.ooh)) sing(A, [[360, 5, .9], [850, 7, .4]], 3, .5); if (A.hit(S0.mmm)) sing(A, [[290, 4, .9], [1050, 8, .1]], 3, .5);
    }
  });
})();
