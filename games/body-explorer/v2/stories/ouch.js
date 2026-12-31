/* OUCH! Your hand pulls away from something hot before you feel it. Facts and sources: notes/ouch.md
   Seconds in the round:  2.2 fingers touch the cup | 4.2 to 7.6 message up the arm | 8.2 it splits in the cord: to the arm and to the brain
   11.9 the biceps gets its message | 12.8 to 13.7 the hand leaves the cup | 18.2 the other message reaches the brain | 22 round again */
(function () {
  'use strict';
  const HOLD = 1.9, TOUCH = 1.5, AWAY = 2.12;          // left elbow in radians. Reaching for the cup means straightening the arm a little
  const T = { touch: 2.2, up: 4.2, cord: 7.6, split: 8.2, out: 9.2, muscle: 11.9, pull: 12.8, off: 13.7, brain: 18.2 };
  const IN = '#1fc45a', OUT = '#10a4e8', HOT = '#ff7a2e'; // the present Play has the same green for feeling and blue for moving
  const ARM = 'nerves/armnerves', SOFT = 'muscles/biceps', RAD = 33, H = 90;       // cup: radius of its foot, height, in mm
  let cup, wisps, sense, senseRest, order, toBrain, belly, tip, wrist;

  const elbow = (A, t) => A.mix(A.mix(HOLD, TOUCH, A.smooth(0.3, T.touch, t)), A.mix(AWAY, HOLD, A.smooth(19.4, 21.7, t)), A.smooth(T.pull, T.off, t));
  const part = (A, a, b, t) => A.clamp((t - a) / (b - a), 0, 1);

  /* ---- the slice through the spinal cord: back at the top, the body's own left on the right, seen from above ---- */
  const curve = p => {                                    // a smooth line through points, measured once: at(0..1)
    const P = [];
    for (let i = 0; i < p.length - 1; i++) { const a = p[i - 1] || p[i], b = p[i], c = p[i + 1], d = p[i + 2] || c;
      for (let j = 0; j < 14; j++) { const s = j / 14, f = n => 0.5 * (2 * b[n] + (c[n] - a[n]) * s + (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n]) * s * s + (3 * b[n] - a[n] - 3 * c[n] + d[n]) * s * s * s); P.push([f(0), f(1)]); } }
    P.push(p[p.length - 1]); const L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
    return u => { const s = Math.max(0, Math.min(1, u)) * L[L.length - 1]; let i = 1; while (i < L.length - 1 && L[i] < s) i++; const k = (s - L[i - 1]) / (L[i] - L[i - 1] || 1); return [P[i - 1][0] + (P[i][0] - P[i - 1][0]) * k, P[i - 1][1] + (P[i][1] - P[i - 1][1]) * k]; };
  };
  const NIN = curve([[578, 140], [516, 132], [460, 92], [400, 78], [350, 84], [318, 108]]),
    NMID = curve([[318, 108], [329, 156], [316, 204]]),
    NOUT = curve([[316, 204], [350, 244], [400, 252], [456, 206], [516, 160], [578, 164]]),
    NUP = curve([[318, 108], [286, 158], [250, 190], [205, 211], [158, 208], [116, 186]]),   // over to the other side, just in front of the middle, into the pale outer part
    NAWAY = curve([[116, 186], [116, 150], [116, 112], [116, 74]]);   // and up inside the cord
  function line(g, f, u0, u1, colour, w, dash) {
    if (u1 <= u0) return; g.strokeStyle = colour; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.setLineDash(dash || []); g.beginPath();
    for (let i = 0; i <= 40; i++) { const p = f(u0 + (u1 - u0) * i / 40); if (i) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]); } g.stroke(); g.setLineDash([]);
  }
  function drawCord(g, w, h, u, t, A) {
    const cx = 250, cy = 166, half = s => {               // one half of the grey butterfly: thin wing to the back, wide wing to the front
      g.moveTo(cx, cy - 12); g.bezierCurveTo(cx + s * 22, cy - 14, cx + s * 40, cy - 40, cx + s * 58, cy - 74); g.bezierCurveTo(cx + s * 68, cy - 84, cx + s * 84, cy - 76, cx + s * 80, cy - 60);
      g.bezierCurveTo(cx + s * 72, cy - 30, cx + s * 70, cy - 8, cx + s * 88, cy + 14); g.bezierCurveTo(cx + s * 106, cy + 44, cx + s * 84, cy + 74, cx + s * 56, cy + 66); g.bezierCurveTo(cx + s * 34, cy + 58, cx + s * 34, cy + 20, cx, cy + 14); };
    // the nerves of this side and of the other side, behind the cord
    line(g, x => { const p = NIN(1 - x); return [2 * cx - p[0], p[1]]; }, 0, 0.17, 'rgba(214,176,74,.45)', 13);
    line(g, x => { const p = NOUT(x); return [2 * cx - p[0], p[1]]; }, 0, 0.46, 'rgba(214,176,74,.45)', 13);
    line(g, NIN, 0, 1, '#e2b43c', 15); line(g, NOUT, 0, 1, '#e2b43c', 15); { const p = NIN(0.42); g.fillStyle = '#e2b43c'; g.beginPath(); g.ellipse(p[0], p[1], 25, 17, 0.5, 0, 6.2832); g.fill(); }
    // the cord: pale outside, grey inside, a groove at the front
    g.fillStyle = '#fbf1d8'; g.strokeStyle = '#d3b173'; g.lineWidth = 4; g.beginPath(); g.moveTo(cx, cy - 104); g.bezierCurveTo(cx + 96, cy - 116, cx + 152, cy - 58, cx + 152, cy); g.bezierCurveTo(cx + 152, cy + 66, cx + 84, cy + 114, cx + 7, cy + 106); g.lineTo(cx, cy + 44); g.lineTo(cx - 7, cy + 106); g.bezierCurveTo(cx - 84, cy + 114, cx - 152, cy + 66, cx - 152, cy); g.bezierCurveTo(cx - 152, cy - 58, cx - 96, cy - 116, cx, cy - 104); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = '#d3b173'; g.lineWidth = 3; g.beginPath(); g.moveTo(cx, cy - 102); g.lineTo(cx, cy - 40); g.stroke();
    g.fillStyle = '#c3b4ae'; g.beginPath(); half(1); half(-1); g.fill(); A.dot('#fbf1d8', cx, cy, 5);
    // resting nerves inside the cord
    const rest = '#8d7a74'; line(g, NIN, 0.8, 1, '#e2b43c', 8); line(g, NOUT, 0, 0.24, '#e2b43c', 8); line(g, NMID, 0, 1, rest, 6); line(g, NUP, 0, 1, rest, 5); line(g, NAWAY, 0, 1, rest, 5, [2, 13]);
    { g.fillStyle = rest; g.beginPath(); g.moveTo(116, 46); g.lineTo(130, 70); g.lineTo(102, 70); g.fill(); A.dot(rest, 116, 186, 9); }
    // messages: what has been passed stays coloured until the next round
    const fade = 1 - A.smooth(20.8, 21.9, t), a = part(A, 5.4, T.cord, t), m = part(A, T.split, T.out, t), o = part(A, T.out, 11, t), b = part(A, T.split, 11.4, t), c = part(A, 11.4, T.brain, t);
    g.globalAlpha = fade; line(g, NIN, 0, a, IN, 8); if (t > T.split) { line(g, NUP, 0, b, IN, 7); line(g, NMID, 0, m, OUT, 8); } if (t > T.out) line(g, NOUT, 0, o, OUT, 8); if (t > 11.4) line(g, NAWAY, 0, c, IN, 7, [2, 13]);
    const ball = (f, x, colour) => { if (x <= 0 || x >= 1) return; const p = f(x); g.globalAlpha = 0.35; A.dot(colour, p[0], p[1], 21); g.globalAlpha = 1; A.dot(colour, p[0], p[1], 12); A.dot('#ffffff', p[0], p[1], 5); };
    ball(NIN, a, IN); ball(NMID, m, OUT); ball(NOUT, o, OUT); ball(NUP, b, IN); ball(NAWAY, c, IN); g.globalAlpha = 1;
    if (t > T.cord && t <= T.split) { const p = NIN(1); g.globalAlpha = 0.35; A.dot(IN, p[0], p[1], 21); g.globalAlpha = 1; A.dot(IN, p[0], p[1], 12); A.dot('#ffffff', p[0], p[1], 5); }
    A.word('back', cx, 28, 32, A.ink, 'center'); A.word('front', cx, 306, 32, A.ink, 'center'); A.word('arm', 572, 206, 32, A.ink, 'right'); A.word('brain', 96, 58, 32, A.ink, 'right');
  }
  const pic = text => ({ title: 'Zoom in: inside your spinal cord', text, draw: drawCord });

  BX.story({
    id: 'ouch', layer: 'nerves', name: 'Ouch!',
    files: ['muscles'],
    show: /^brain\/|^nerves\/(cord|armnerves)$|^muscles\/(biceps|triceps)$/,
    sound: true,
    steps: [
      { s: 4, say: 'Your finger touches a cup that is much too hot.',
        cam: { f: { at: [100, 1312, 127], tall: 720, wide: 590, from: [0.94, 0.12, 0.34] }, m: { at: [80, 1381, 110], tall: 705, wide: 590, from: [0.94, 0.12, 0.34] } },
        pic: pic('This is a slice through the cord in your neck. It is ready for messages.') },
      { s: 4, say: 'A message zooms up your arm to your spinal cord.', pic: pic('The message comes in at the back. This is slowed down. It is really super quick!') },
      { s: 4.5, say: 'Your spinal cord sends a message straight back to your arm: move!', pic: pic('A short nerve in the middle passes it on. The new message goes out at the front.') },
      { s: 4, say: 'Your biceps pulls your hand away before you feel any pain!', pic: pic('This is called a reflex. You do not have to think about it.') },
      { s: 5.5, say: 'The message goes up to your brain too. A moment later you feel it. Ouch!', pic: pic('Burnt? Tell a grown-up. Hold the burn under cool running water for 20 minutes.') }
    ],

    start(A) {
      const X = A.THREE, hand = A.way('hand'), entry = A.pick(1426, 1482), N = 400; let e = 0; while (e < N && hand(e / N)[1] > entry) e++; e /= N;   // where the arm's nerve joins the neck part of the cord
      senseRest = u => hand(1 - u * (1 - e)); sense = u => A.bent(SOFT, senseRest(u)); toBrain = u => hand(e * (1 - u));
      belly = A.pick([186, 1225, 0], [192, 1240, 4]); const low = A.pick(1300, 1340), P = []; let q = e; while (q < 1 && hand(q)[1] > low) { P.push(hand(q)); q += 0.022; } P.push(belly); order = A.way(P);
      tip = hand(1); wrist = A.pick([380, 885, 20], [262, 880, 25]);
      // the cup on a little round table. Its own zero is the middle of its foot
      cup = new X.Group(); const mm = v => v / 1000, put = (geo, mat, y) => { const m = new X.Mesh(geo, mat); m.position.y = mm(y || 0); cup.add(m); return m; };
      const V = (r, y) => new X.Vector2(mm(r), mm(y)), china = A.mat('#3aa6a0', { gloss: 0.7 }), wood = A.mat('#c99b66', { gloss: 0.1 });
      put(new X.LatheGeometry([V(0, 0), V(RAD - 3, 0), V(RAD, 3), V(RAD + 7, H - 2), V(RAD + 5.5, H), V(RAD + 3.5, H - 2), V(RAD + 1, H - 14)], 48), china);
      put(new X.LatheGeometry([V(RAD + 2.6, 30), V(RAD + 4.6, 50)], 48), A.mat('#fdf6e6', { gloss: 0.7 })).scale.set(1.012, 1, 1.012);
      put(new X.CircleGeometry(mm(RAD + 2), 40), A.mat('#4f2d1a', { gloss: 0.8 }), H - 12).rotation.x = -Math.PI / 2;
      const ear = put(new X.TorusGeometry(mm(22), mm(5.5), 12, 28, Math.PI), china, 46); ear.rotation.z = -Math.PI / 2; ear.position.x = mm(RAD + 2);
      put(new X.CylinderGeometry(mm(58), mm(56), mm(9), 48), wood, -5); const base = A.pick(1050, 1133) - 10; put(new X.CylinderGeometry(mm(7), mm(9), mm(base), 16), wood, -10 - base / 2);
      wisps = [-14, 2, 17].map((x, i) => { const c = new X.CatmullRomCurve3([0, 1, 2, 3, 4, 5, 6].map(n => new X.Vector3(mm(x + 5 * Math.sin(n * 1.5)), mm(n * 10), mm(i === 1 ? 8 : -6)))); const m = put(new X.TubeGeometry(c, 40, mm(2.6), 8), A.mat('#ff9a55', { see: 0.5 }), H + 4); m.renderOrder = 7; return m; });
      A.add(cup);
    },

    tick(A, k, u, t) {
      /* the cup stands where the tip of the first finger is when the elbow is at TOUCH */
      A.bend({ elbowL: TOUCH }); const f = A.bent(SOFT, tip), w = A.bent(SOFT, wrist), d = Math.hypot(f[0] - w[0], f[2] - w[2]), hx = (f[0] - w[0]) / d, hz = (f[2] - w[2]) / d;
      cup.position.copy(A.v([f[0] + hx * 46.2, f[1] - H * 0.6, f[2] + hz * 46.2])); cup.rotation.y = Math.atan2(-hz, hx) - 0.5;
      wisps.forEach((m, i) => { const p = (t / 2.75 + i / 3) % 1; m.position.y = (H + 2 + 26 * p) / 1000; m.scale.set(1, 0.6 + 0.5 * p, 1); m.material.opacity = 0.55 * Math.sin(Math.PI * p); });

      A.bend({ elbowL: elbow(A, t) });
      const hot = A.smooth(T.touch - 0.15, T.touch + 0.5, t) * (1 - A.smooth(T.off, T.off + 1.6, t));
      if (hot > 0.01) { const p = A.bent(SOFT, tip), s = 1 + 0.12 * Math.sin(t * 5); A.spark(p, HOT, 62 * hot * s); A.spark(p, '#ffc24a', 30 * hot * s); }

      /* up the arm */
      const a = part(A, T.up, T.cord, t);
      if (a > 0 && a < 1) { A.trail(sense, a, IN, 30, 9, 0.016); A.glow(ARM, IN, 0.9, senseRest(a), 45); }
      /* in the neck part of the cord it splits: a new message to the arm, and the first one goes on to the brain, both at once */
      const inCord = A.smooth(7.3, 7.7, t) * (1 - A.smooth(9.4, 10.4, t)); if (inCord > 0) { A.glow('nerves/cord', IN, 1.1 * inCord, toBrain(0), 26); A.spark(toBrain(0), IN, 34 * inCord); }
      const o = part(A, T.out - 0.4, T.muscle, t);
      if (o > 0 && o < 1) { A.trail(order, o, OUT, 32, 9, 0.024); A.glow(ARM, OUT, 0.9, order(o), 45); }
      const b = part(A, T.split, T.brain, t); if (b > 0 && b < 1) A.trail(toBrain, b, IN, 26, 5, 0.03);

      /* the biceps squeezes, the hand comes off the cup */
      const pull = A.smooth(T.muscle - 0.1, T.pull, t) * (1 - A.smooth(15.6, 17, t)); if (pull > 0) A.glow('muscles/biceps', '#ff9a3c', 0.85 * pull, belly, 120); A.swell('muscles/biceps', 1.5 + 5 * pull, 1); A.bare(/^muscles\/|^nerves\/cord$/, .7);   // shown without the parts around them
      /* only now the brain finds out */
      const ouch = A.smooth(T.brain - 0.1, T.brain + 0.5, t) * (1 - A.smooth(20.8, 21.9, t));
      if (ouch > 0) { const beat = 0.85 + 0.15 * Math.sin((t - T.brain) * 6); A.glow(/^brain\/(brainL|brainR)$/, '#ff9d1e', 0.95 * ouch * beat); A.glow(/^brain\/(brainL|brainR)$/, '#ffc21e', 1.1 * ouch * beat, toBrain(1), 45); A.spark(toBrain(1), '#ffb52e', 60 * ouch * beat); }

      if (A.hit(T.up)) A.tone({ hz: 330, to: 620, s: 1.2, vol: 0.12 });
      if (A.hit(T.out)) A.tone({ hz: 620, to: 330, s: 1.0, vol: 0.12 });
      if (A.hit(T.pull)) A.hiss({ hz: 500, to: 1400, q: 1, s: 0.5, vol: 0.26 });
      if (A.hit(T.brain)) { A.tone({ hz: 560, to: 520, s: 0.25, vol: 0.16 }); A.tone({ hz: 440, to: 330, s: 0.5, vol: 0.16, at: 0.28 }); }
    }
  });
})();
