/* HOW YOU SWALLOW. Facts and sources: notes/swallow.md. Needs lib-sidehead.js
   Seconds: 0 to 4 the tongue pushes | 4.6 to 6.2 the soft palate lifts, breathing stops | 8.3 to 10.3 voice box up, lid down | 12.3 the food pipe opens
   12.6 to 15.6 the food goes past | 15.6 to 20.6 down the food pipe | 16 to 17 everything opens again | 17 air moves again */
(function () {
  'use strict';
  let H, food, path, air;
  const TOP = ['hold', 'mid', 'push', 'back', 'rest', 'hold'], AT = [[0, 1], [1, 3.6], [5.8, 7.6], [12.4, 14], [16.4, 17.6], [20.4, 21.6]];
  const pipe = (g, w, h, u, t, A) => {                       // the food pipe from the side: the squeeze follows the food
    const p = A.clamp((t - 15.8) / 4.8, 0, 1), x = 60 + 500 * p, half = z => 3 + 50 * Math.exp(-Math.pow((z - x) / 50, 2)) - 1.5 * Math.exp(-Math.pow((z - x + 78) / 34, 2)), edge = (s, o) => { for (let i = 0; i <= 60; i++) { const z = s > 0 ? i / 60 * w : w - i / 60 * w; g.lineTo(z, 165 - s * (half(z) + o)); } };
    g.fillStyle = '#d98d84'; g.beginPath(); edge(1, 30); edge(-1, 30); g.fill(); g.fillStyle = '#7d333b'; g.beginPath(); edge(1, 0); edge(-1, 0); g.fill();
    g.strokeStyle = '#b9595d'; g.lineWidth = 5; for (let z = 14; z < w; z += 26) { const q = half(z), tight = Math.exp(-Math.pow((z - x + 78) / 40, 2)); g.globalAlpha = .45 + .55 * tight; g.lineWidth = 5 + 7 * tight; for (const s of [1, -1]) { g.beginPath(); g.moveTo(z, 165 - s * (q + 5)); g.lineTo(z, 165 - s * (q + 25)); g.stroke(); } } g.globalAlpha = 1;
    if (p < 1) { g.fillStyle = '#c98a3c'; g.strokeStyle = '#9c6524'; g.lineWidth = 4; g.beginPath(); g.ellipse(x, 165, 52, 42, 0, 0, 7); g.fill(); g.stroke(); }
    g.fillStyle = A.ink; if (x > 130) for (const s of [1, -1]) { const y = 165 - s * 78; g.beginPath(); g.moveTo(x - 78, y + s * 26); g.lineTo(x - 92, y); g.lineTo(x - 64, y); g.fill(); } A.word('from your mouth', 14, 30, 32); A.word('to your tummy', w - 14, 302, 32, A.ink, 'right');
  };
  const top = (g, w, h, u, t, A) => BX.voiceTop(g, A, { open: .85 * (1 - A.smooth(8.4, 9.6, t)), lid: A.smooth(8.8, 10.3, t), pipe: A.smooth(12.3, 13, t), food: (t - 12.7) / 2.9, down: t < 5 ? t * .5 : undefined, x: 210, labels: [['flap', 326, 36], ['windpipe', 388, 150], ['food pipe', 336, 306]].concat(t > 9.9 && t < 16.6 ? [['is shut', 388, 188]] : []) });
  BX.story({
    id: 'swallow', layer: 'digestion', name: 'How you swallow', files: ['lungs'],
    show: /^digestion\/(esophagus|stomach)$|^lungs\/(nasal|trachea|bronchi)$/, faint: /^lungs\/lung/,
    sound: true,
    steps: [
      { s: 4, say: 'Your tongue pushes the chewed food to the back of your mouth.', cam: { f: { at: [0, 1474, 50], tall: 152, wide: 158, from: [1, .08, .14] }, m: { at: [0, 1528, 38], tall: 152, wide: 158, from: [1, .08, .14] } },
        pic: { title: 'Zoom in: your throat from above', text: 'You are breathing. Air goes down your windpipe.', draw: top } },
      { s: 4, say: 'The soft roof at the back lifts up, so no food goes up your nose.', pic: { title: 'Zoom in: your throat from above', text: 'You stop breathing for about one second when you swallow.', draw: top } },
      { s: 4.4, say: 'Your voice box moves up and a flap folds over your windpipe.', pic: { title: 'Zoom in: your throat from above', text: 'Under the flap, two bands in your voice box shut too.', draw: top } },
      { s: 3.6, say: 'The food slides over the flap and into your food pipe.', pic: { title: 'Zoom in: your throat from above', text: 'This is slowed down. It really takes about one second.', draw: top } },
      { s: 6, say: 'Now you can breathe again! Your food pipe squeezes the food down to your tummy.', cam: { f: { at: [0, 1287, 25], tall: 500, wide: 310, from: [.8, .06, .62] }, m: { at: [0, 1338, 25], tall: 505, wide: 320, from: [.8, .06, .62] } },
        pic: { title: 'Zoom in: your food pipe', text: 'The muscles squeeze behind the food, like squeezing toothpaste.', draw: pipe } }
    ],
    start(A) {
      H = BX.sideHead(A); air = A.way('airL'); food = A.add(new A.THREE.Mesh(new A.THREE.SphereGeometry(.0066, 32, 20), A.mat('#c98a3c', { gloss: .5 })));
      const p = food.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i) * 1000, y = p.getY(i) * 1000, z = p.getZ(i) * 1000, k = 1 + .07 * Math.sin(x * 1.3 + 1) * Math.cos(y * 1.1) + .05 * Math.sin(z * 1.7); p.setXYZ(i, p.getX(i) * k, p.getY(i) * k, p.getZ(i) * k); } food.geometry.computeVertexNormals();
      path = [[0, 57, 1545.6], [1, 57, 1545.6], [3.6, 39, 1542.6], [6.2, 37, 1542.4], [7.6, 29.5, 1542.6], [12.4, 28.5, 1542.4], [12.9, 15, 1542], [13.4, 8.4, 1532], [14, 7, 1514], [14.8, 6.6, 1494], [15.6, 6, 1470], [16.1, 6, 1454]];
    },
    tick(A, k, u, t) {
      const S = A.smooth, lift = S(8.3, 9.7, t) * (1 - S(16, 17, t)), veil = S(4.5, 6.1, t) * (1 - S(16.2, 17.2, t)), lid = S(8.8, 10.3, t) * (1 - S(16, 16.9, t)), gate = S(12.2, 13, t) * (1 - S(15.9, 16.5, t));
      let i = 0; while (i < 5 && t >= AT[i + 1][0]) i++; const tongue = i ? H.tongue(TOP[i - 1], TOP[i], S(AT[i][0], AT[i][1], t)) : BX.tongues.hold;
      let j = 0; while (j < path.length - 2 && t >= path[j + 1][0]) j++; const a = path[j], b = path[j + 1], q = A.clamp((t - a[0]) / (b[0] - a[0]), 0, 1), e = j < 5 ? S(0, 1, q) : q, z = A.mix(a[1], b[1], e), y = A.mix(a[2], b[2], e), fresh = t > 20 ? S(20.8, 21.7, t) : 1, there = t < 16 || t > 20;
      const fz = t > 20 ? 57 : z, fy = t > 20 ? 1545.6 : y, tall = S(13, 14, t) * (1 - S(19, 20, t)); food.visible = there && fresh > .01; food.position.copy(A.v(H.at(fz, fy, -1.5))); food.scale.set(fresh, fresh * A.mix(.72, 1.25, tall), fresh * A.mix(1.45, .8, tall));
      H.pose({ tongue, veil, lift, lid, gate, squeeze: [y + 17, 5.5 * S(12.8, 13.8, t) * (1 - S(15.9, 16.4, t))] });
      const Y = A.pick(1310, 1361), tr = A.pick(1421, 1464); A.move('lungs/trachea', { size: [1, 1 + 19 * lift / (tr - Y), 1], turn: [1, 0, 0, lift * A.pick(19 / 111, 7 / 103)], about: [0, Y, A.pick(-28, 0)] });
      A.outline(k === 4 ? .9 : .3);
      if (t < 5) for (let n = 0; n < 5; n++) { const v = (t * .28 + n * .2) % 1; if (t - v / .28 < 3.4) A.spark(air(v * .62), '#3fa9ff', 9 * Math.sin(Math.PI * A.clamp(v * 1.1, 0, 1)) + 2); }
      if (t > 17) for (let n = 0; n < 8; n++) { const o = (t - 17) * .62 - n * .06, v = (t - 19.2) * .5 - n * .06; if (o > 0 && o < 1) A.spark(air(1 - o), '#9080dc', 15); if (v > 0 && v < 1) A.spark(air(v), '#3fa9ff', 15); }   // out first, then in
      A.breathe(t < 5 ? .3 + .3 * S(0, 3.6, t) : .6 * (1 - S(17, 19.2, t)) + .3 * S(19.3, 22, t));
      if (t > 15.7 && t < 20.9) { const f = 4 + 6.3 * A.clamp((t - 15.7) / 4.9, 0, 1); A.flow('digestion/esophagus', { front: f, width: 1.1, colour: '#ffc21f', lump: 5, strong: .25, dye: .8, head: 1 }); }
      const full = S(20.3, 20.9, t) * (1 - S(21.4, 22, t)); if (full > 0) A.glow('digestion/stomach', '#ffb52e', .5 * full);
      if (A.hit(9.2)) A.tone({ hz: 260, to: 170, s: .3, vol: .14 }); if (A.hit(13)) { A.tone({ hz: 210, to: 420, s: .28, vol: .22 }); A.hiss({ hz: 500, to: 260, q: 1.5, s: .35, vol: .1 }); } if (A.hit(17)) A.hiss({ hz: 900, to: 1500, q: .7, s: 1.2, vol: .13, rise: .4 });
    }
  });
})();
