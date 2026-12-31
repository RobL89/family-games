/* HICCUPS. Facts and sources: notes/hiccups.md. Needs lib-sidehead.js (only its small picture)
   Seconds: 0 to 5 one calm breath | 6.2 the diaphragm jumps, in slow motion | 9 the voice box snaps shut: hic! | 13.2 it opens | 15.4 and 17.6 two hiccups at real speed */
(function () {
  'use strict';
  const AIR = '#3fa9ff', FAST = [15.4, 17.6]; let air, hic;
  /* how far breathed in, how open the two bands, how strong the word "Hic!" */
  function now(A, t) {
    const S = A.smooth; let b = .75 * S(.4, 2.4, t) * (1 - S(2.7, 4.8, t)) + 1.25 * S(6.2, 7.2, t) * (1 - S(13.4, 15, t)), open = 1 - S(8.95, 9.15, t) * (1 - S(13, 13.7, t)), word = S(9.05, 9.25, t) * (1 - S(11.6, 12.3, t)), jump = S(6.1, 6.4, t) * (1 - S(8.4, 9.4, t));
    for (const f of FAST) { b += .9 * S(f, f + .13, t) * (1 - S(f + .5, f + 1.5, t)); open -= S(f + .04, f + .1, t) * (1 - S(f + .4, f + .8, t)); word += S(f + .05, f + .13, t) * (1 - S(f + .7, f + 1.05, t)); jump += S(f, f + .08, t) * (1 - S(f + .4, f + .9, t)); } return { b, open: Math.max(0, open), word, jump };
  }
  const draw = (g, w, h, u, t, A) => { const q = now(A, t), slow = t > 6.2 && t < 9.05; BX.voiceTop(g, A, { x: 210, open: .95 * q.open, down: t < 2.6 ? t * .5 : slow ? t * 1.1 : undefined, up: t > 2.8 && t < 4.8 ? t * .5 : undefined, labels: q.word > .3 ? [] : [[q.open > .5 ? 'open' : 'shut', 400, 150]] }); if (q.word > .3) A.word('Hic!', 484, 150, 66, '#e08a00', 'center'); };
  const pic = text => ({ title: 'Zoom in: voice box from above', text, draw });
  BX.story({
    id: 'hiccups', layer: 'lungs', name: 'Hiccups', show: /^lungs\/(nasal|throat|larynx|hyoid|trachea|bronchi|airways|diaphragm)$/, faint: /^lungs\/lung/, sound: true,
    steps: [
      { s: 5, say: 'Your diaphragm is a big muscle. It moves down to pull air in, nice and slowly.', cam: { f: { at: [0, 1278, 10], tall: 565, wide: 330, from: [.35, .03, 1] }, m: { at: [0, 1336, 20], tall: 570, wide: 340, from: [.35, .03, 1] } }, pic: pic('Two bands stay open when you breathe, so air can get past.') },
      { s: 4, say: 'Sometimes it jerks down all by itself, and air rushes in!', pic: pic('This is slowed down. The air rushes down between the open bands.') },
      { s: 4, say: 'Your voice box snaps shut and stops the air. Hic!', pic: pic('The two bands shut. That makes the hic sound.') },
      { s: 6.5, say: 'Then it opens again, until the next hic!', pic: pic('Eating too fast or fizzy drinks can start hiccups. They nearly always stop by themselves.') }
    ],
    start(A) {
      air = ['airL', 'airR'].map(n => A.way(n)); const X = A.THREE, c = document.createElement('canvas'); c.width = 512; c.height = 256; const g = c.getContext('2d'); g.font = '800 190px "Baloo 2",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 34; g.strokeStyle = '#ffffff'; g.strokeText('Hic!', 256, 134); g.fillStyle = '#e08a00'; g.fillText('Hic!', 256, 134);
      const map = new X.CanvasTexture(c); map.encoding = X.sRGBEncoding; hic = A.add(new X.Sprite(new X.SpriteMaterial({ map, transparent: true, depthTest: false, toneMapped: false }))); hic.renderOrder = 14;
    },
    tick(A, k, u, t) {
      const q = now(A, t), neck = .33; A.breathe(q.b); A.see(/^lungs\/lung/, .35);
      const work = .3 * A.smooth(.4, 1, t) * (1 - A.smooth(2.2, 2.8, t)) + .75 * q.jump; if (work > .01) A.glow('lungs/diaphragm', '#ff8a2e', work);
      const shut = 1 - q.open; if (shut > .01) { A.glow('lungs/larynx', '#ff8a2e', 1.1 * shut); A.spark(air[0](neck), '#ff8a2e', 58 * shut); }
      const run = (n, x, gap, size, stop) => { for (let i = 0; i < n; i++) { const v = x - i * gap; if (v > 0 && v < 1 && !(stop && v < neck + .02 && v > neck - .02)) A.spark(air[i % 2](v), AIR, size); } };
      if (t < 2.7) run(10, t * .55, .06, 18); else if (t < 5) { for (let i = 0; i < 10; i++) { const v = 1 - ((t - 2.7) * .62 - i * .06); if (v > 0 && v < 1) A.spark(air[i % 2](v), '#9080dc', 18); } }
      if (t > 6.2 && t < 13.2) for (let i = 0; i < 16; i++) { const at = (Math.min(t, 9.05) - 6.2) * .62 - i * .11, held = at < neck, v = held && t > 9.05 ? Math.min((t - 6.2) * .62 - i * .11, neck - .03 - (i - 13) * .022) : (t - 6.2) * .62 - i * .11; if (v > 0 && v < 1) A.spark(air[i % 2](v), AIR, 19 * (1 - A.smooth(11.8, 12.8, t))); }   // when the bands shut, the air above them has to wait
      for (const f of FAST) if (t > f && t < f + .9) for (let i = 0; i < 9; i++) { const from = .06 + i * .07, held = from < neck - .08, v = from + (held ? .1 * A.smooth(0, .1, t - f) : .3 * A.smooth(0, .6, t - f)); A.spark(air[i % 2](held ? Math.min(v, neck - .035) : v), AIR, 17 * A.smooth(0, .05, t - f) * (1 - A.smooth(.45, .9, t - f))); }   // above the bands the air is stopped, below them it goes on
      hic.visible = q.word > .02; const s = (.8 + .2 * q.word) * .15; hic.scale.set(s, s / 2, 1); hic.material.opacity = Math.min(1, q.word); hic.position.copy(A.v(A.pick([-112, 1440, 60], [-112, 1492, 60])));
      for (const f of [9.02].concat(FAST)) if (A.hit(f)) { A.hiss({ hz: 700, to: 1500, q: 1.2, s: .09, vol: .12 }); A.tone({ hz: 330, to: 640, s: .11, vol: .3, type: 'triangle', at: .05 }); A.hiss({ hz: 1100, q: 2, s: .035, vol: .16, at: .15, rise: .002 }); }
      if (A.hit(.4)) A.hiss({ hz: 600, to: 1000, q: .7, s: 2, vol: .11, rise: .6 });
    }
  });
})();
