/* HEARTBEAT TRACE AND SOUND. Facts and sources: notes/heartbeat.md
   One beat runs from p = 0 to 1, as in A.beat, 72 beats a minute. A round is 25 s, so exactly 30 beats, and it joins up with no jump. */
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
const RATE = 1.2, BEATS = 30, LUB = .16, DUB = .5, on = t => (t * RATE) % 1;
/* the trace: small bump (P, 0.965), tall spike (QRS, 0.13), round bump (T, 0.44) */
function ecg(p) { p = ((p % 1) + 1) % 1; const g = (m, s, a) => { let d = Math.abs(p - m); d = Math.min(d, 1 - d); return a * Math.exp(-d * d / (2 * s * s)); };
  return g(.965, .024, .15) + g(.108, .008, -.12) + g(.13, .0095, 1) + g(.155, .009, -.25) + g(.435, .034, .28); }
const top2 = p => ramp(p, 0, .08) * (1 - ramp(p, .08, .24)), low2 = p => ramp(p, .14, .28) * (1 - ramp(p, .42, .64));
const lit = (p, a) => p >= a ? clamp(1 - (p - a) / .24) : 0;
function trace(c, beats, x0, y0, x1, y1, span) {
  const w = x1 - x0, hh = y1 - y0, base = y0 + hh * .76, amp = hh * .62;
  c.fillStyle = '#f3f9f9'; c.strokeStyle = '#dcebec'; c.lineWidth = 1; c.beginPath(); rr(c, x0, y0, w, hh, 8); c.fill();
  for (let x = x0 + 16; x < x1; x += 16) { path(c, [[x, y0], [x, y1]]); c.stroke(); } for (let y = y0 + 15; y < y1; y += 15) { path(c, [[x0, y], [x1, y]]); c.stroke(); }
  const head = (beats % span) / span * w, from = Math.floor(beats / span) * span, Y = x => base - amp * ecg(x);
  c.lineWidth = 2.5; c.lineJoin = c.lineCap = 'round'; c.strokeStyle = C.red;
  const run = (a, b, off) => { if (b <= a) return; c.beginPath(); c.moveTo(x0 + a, Y(off + a / w * span)); for (let x = a; x < b; x += .4) c.lineTo(x0 + x, Y(off + x / w * span)); c.lineTo(x0 + b, Y(off + b / w * span)); c.stroke(); };
  run(0, head, from); c.globalAlpha = .28; run(Math.min(w, head + 14), w, from); c.globalAlpha = 1; dot(c, x0 + head, Y(beats), 4.5, C.red);
}
function rr(c, x, y, w, h, r) { c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
function pill(c, s, x, y, k) { c.beginPath(); rr(c, x - 30, y - 15, 60, 30, 15); c.fillStyle = mix('#e4eaed', C.red, k); c.fill(); text(c, s, x, y + 1, { size: 17 + 2 * k, align: 'center', halo: false, color: mix('#4f606a', '#ffffff', k) }); }
function drawTrace(c, u, t) { const b = t * RATE, p = b % 1; trace(c, b, 6, 6, 262, 102, 3); pill(c, 'lub', 92, 128, lit(p, LUB)); pill(c, 'dub', 176, 128, lit(p, DUB)); }
/* the heart opened up, seen from the front: the body's right side is on the left of the picture. inlet doors shut at "lub", outlet doors at "dub" */
function drawDoors(c, u, t) {
  const p = on(t), a = top2(p), v = low2(p), inlet = p < .5 ? 1 - ramp(p, .13, .165) : ramp(p, .56, .64), outlet = ramp(p, .18, .23) * (1 - ramp(p, .46, .5));
  const blue = '#4a72cf', red = '#d0343a', wall = '#c9675f', dark = '#8f3b36';
  c.save(); c.translate(3, 12); c.scale(.92, .92);
  c.beginPath(); c.moveTo(12, 50); c.bezierCurveTo(8, 24, 40, 24, 58, 34); c.lineTo(110, 34); c.bezierCurveTo(130, 22, 160, 26, 156, 52); c.bezierCurveTo(158, 92, 128, 130, 96, 146); c.bezierCurveTo(60, 138, 12, 104, 12, 50); c.closePath(); c.fillStyle = wall; c.fill(); c.strokeStyle = dark; c.lineWidth = 1.5; c.stroke();
  /* outlets: the red one curls over to the right of the picture, the blue one crosses in front of it */
  const redOut = curve([[101, 72], [94, 46], [80, 24], [92, 7], [116, 6], [134, 14]]), blueOut = curve([[67, 72], [72, 48], [92, 28], [110, 27]]), redWay = follower([[104, 100], ...redOut]), blueWay = follower([[65, 100], ...blueOut]);
  const leave = (way, col, low) => { if (outlet > .3) for (let i = 0; i < 3; i++) { const q = way(clamp((p - .2) / .28 * 1.1 - i * .16 + .1)); if (q[1] > 66 === low) dot(c, q[0], q[1], 3, col); } };   // low: the part of the way inside the lower rooms
  tube(c, redOut, 13, red, '#8f2328'); leave(redWay, '#ffc9c6', false); tube(c, blueOut, 12, blue, '#2f4c96'); leave(blueWay, '#c9d8ff', false);
  const room = (cx, cy, rx, ry, k, col) => { c.beginPath(); c.ellipse(cx, cy, rx * (1 - .16 * k), ry * (1 - .2 * k), 0, 0, TAU); c.fillStyle = col; c.fill(); };
  room(39, 51, 20, 16, a, blue); room(131, 51, 19, 16, a, red);
  const low = (pts, k, col) => { const m = pts.reduce((s, q) => [s[0] + q[0] / pts.length, s[1] + q[1] / pts.length], [0, 0]); path(c, curve(pts.map((q, i) => i < 2 || i === pts.length - 1 ? q : [lerp(q[0], m[0], .26 * k), lerp(q[1], m[1], .26 * k)]).concat([pts[0]]), 8), true); c.fillStyle = col; c.fill(); };
  low([[26, 70], [76, 70], [79, 100], [80, 124], [62, 118], [38, 100]], v, blue); low([[93, 70], [144, 70], [136, 98], [112, 124], [94, 134], [91, 104]], v, red);
  /* blood: down through the inlets while they are open, up through the outlets while they are open */
  for (let i = 0; i < 3; i++) { if (inlet > .3) { const g = ((p < .5 ? p + .5 : p - .5) * 1.7 + i / 3) % 1; dot(c, 41 + i * 2, lerp(46, 104, g), 3, '#c9d8ff'); dot(c, 128 - i * 2, lerp(46, 104, g), 3, '#ffc9c6'); } }
  leave(redWay, '#ffc9c6', true); leave(blueWay, '#c9d8ff', true);
  /* doors: two flaps each. shut they meet in the middle, open they lie along the sides */
  const door = (x0, x1, y, open, dir, k) => { const m = (x0 + x1) / 2, L = (x1 - x0) / 2 + 1.5; c.lineCap = 'round'; [[x0, 1], [x1, -1]].forEach(([x, s]) => { const g = lerp(.28, 1.42, open); path(c, [[x, y], [x + s * L * Math.cos(g), y + dir * L * Math.sin(g)]]); c.strokeStyle = '#5b2420'; c.lineWidth = 6; c.stroke(); c.strokeStyle = mix('#fff3d6', '#ffd23f', k); c.lineWidth = 3.6; c.stroke(); }); };
  const L = lit(p, LUB), D = lit(p, DUB); door(26, 56, 69, inlet, 1, L); door(114, 144, 69, inlet, 1, L); door(60, 75, 66, outlet, -1, D); door(93, 108, 66, outlet, -1, D);
  c.restore(); trace(c, t * RATE, 170, 6, 264, 66, 1.5); pill(c, 'lub', 217, 90, L); pill(c, 'dub', 217, 127, D);
}
function noise(ac, sec) { const b = ac.createBuffer(1, Math.ceil(ac.sampleRate * sec), ac.sampleRate), d = b.getChannelData(0); let v = 0; for (let i = 0; i < d.length; i++) { v = .985 * v + .17 * (Math.random() * 2 - 1); d[i] = v; } return b; }
/* heart valve thump. Overtones up to about 300 Hz so small phone and tablet speakers can play it */
function thump(ac, out, at, o) { const g = ac.createGain(); g.connect(out); g.gain.setValueAtTime(.0001, at); g.gain.exponentialRampToValueAtTime(o.vol, at + .012); g.gain.exponentialRampToValueAtTime(.0001, at + o.len);
  [[1, .9], [2.1, .7], [3.4, .5], [4.9, .3]].forEach(([m, a]) => { const q = ac.createOscillator(), k = ac.createGain(); q.type = 'sine'; q.frequency.setValueAtTime(o.f * m * 1.25, at); q.frequency.exponentialRampToValueAtTime(o.f * m * .8, at + o.len); k.gain.value = a; q.connect(k).connect(g); q.start(at); q.stop(at + o.len + .02); });
  const n = ac.createBufferSource(), f = ac.createBiquadFilter(), ng = ac.createGain(); n.buffer = noise(ac, o.len); f.type = 'lowpass'; f.frequency.value = 320; ng.gain.value = .5; n.connect(f).connect(ng).connect(g); n.start(at); }
const lub = (ac, out, at) => thump(ac, out, at, { f: 62, len: .15, vol: .4 });
const dub = (ac, out, at) => thump(ac, out, at, { f: 84, len: .1, vol: .3 });
const SIGNAL = { f: [[-10, 1277, 30], [34, 1236, 48], 30, 40], m: [[-18, 1316, 62], [40, 1272, 84], 34, 45] };   // where the signal lights the heart, and how far
const near = { f: { at: [16, 1266, 6], tall: 205, wide: 190, from: [.12, .04, 1] }, m: { at: [18, 1312, 36], tall: 225, wide: 205, from: [.12, .04, 1] } };
const line = pic('Zoom in: your heartbeat line', 'Each tall spike is one heartbeat.', drawTrace), doors = pic('Zoom in: the doors in your heart', 'They let blood go one way only.', drawDoors), doors2 = pic('Zoom in: the doors in your heart', 'Blue shows blood on its way to your lungs. Real blood is always red.', drawDoors);
BX.story({
  id: 'heartbeat', layer: 'blood', name: 'Heartbeat', replaces: true, sound: true,
  steps: [
    { s: 5, say: 'Your heart squeezes, and pushes blood all around your body.', pic: line },
    { s: 5, say: 'Your heart makes a tiny bit of electricity. It tells the heart when to squeeze.', cam: near, pic: line },
    { s: 5, say: 'Lub! The doors between the top and bottom rooms of your heart snap shut.', pic: doors },
    { s: 5, say: 'Dub! The doors on the way out snap shut.', pic: doors2 },
    { s: 5, say: 'Lub dub, lub dub. Your heart does this all day and all night.', cam: { at: [0, 860, 0], tall: 1840, wide: 1040, from: [.18, .05, 1] }, pic: line }
  ],
  tick(A, k, u, t) {
    const p = on(t); A.beat(p); A.stream(p); A.bare(/^blood\//, .6);   // cut ends of vessels would be black
    const far = k === 0 ? 1 : k === 1 ? 1 - ramp(u, 0, .2) : k === 4 ? ramp(u, 0, .2) : 0; if (far < 1) A.see(/^blood\/(arteries_(ribs|arms|trunk)|veins_(ribs|arms|trunk))$/, .12 + .88 * far);   // the heart stands out in the close view
    if (k === 1) { const q = p > .5 ? p - 1 : p, top = clamp(1 - Math.abs(q + .035) / .085), low = clamp(1 - Math.abs(q - .14) / .11), S = SIGNAL[A.sex]; if (top > low) A.glow(/^heart\/heart$/, '#ffd23f', .75 * top, S[0], S[2]); else A.glow(/^heart\/heart$/, '#ffd23f', .85 * low, S[1], S[3]); }   // small bump: the top rooms, tall spike: the bottom rooms
    for (let i = 0; i < BEATS; i++) { if (A.hit((i + LUB) / RATE)) A.sound((ac, out, when) => lub(ac, out, when)); if (A.hit((i + DUB) / RATE)) A.sound((ac, out, when) => dub(ac, out, when)); }
  }
});
})();
