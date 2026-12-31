/* BODY EXPLORER: the machine behind the animations in v2/stories. Each of those files describes one animation with BX.story({ ... }).
   Every picture is worked out from the time alone: before each picture everything is put back at rest, then the story's tick() says how
   things look at that moment. So nothing is left behind, and any moment can be looked at as a still picture (#organs-f-play-wee-t85).
   Places are millimetres in the body's own frame: x to the body's own left, y up, z to the front. Needs THREE, look.js, words.js. */
(function () {
  'use strict';
  const BX = window.BX, WORDS = window.WORDS, TAU = Math.PI * 2, clamp = (v, a, b) => v < a ? a : v > b ? b : v, V3 = (x, y, z) => new THREE.Vector3(x, y, z);
  BX.stories = []; BX.layers = []; BX.same = [];
  const addTexts = (layer, parts) => { WORDS.parts[layer] = Object.assign(WORDS.parts[layer] || {}, parts || {}); };
  /* one animation */
  BX.story = S => { let a = 0; for (const s of S.steps) { s.t0 = a; a += s.s; } S.total = a; S.files = S.files || []; if (S.parts) addTexts(S.layer, S.parts); if (S.same) BX.same.push(...S.same); BX.stories.push(S); };
  /* one more button in the list of layers */
  BX.layer = L => { addTexts(L.id, L.parts); if (L.same) BX.same.push(...L.same); BX.layers.push(L); };

  /* ---------- sound: made in the browser. It can only start after a tap, that is a rule of all browsers ---------- */
  const Sound = BX.sound = {
    on: true, ac: null, main: null, bus: null, noise: null,
    wake() { try { if (!this.ac) { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; this.ac = new AC(); const squash = this.ac.createDynamicsCompressor(); this.main = this.ac.createGain(); this.main.gain.value = .9; this.main.connect(squash); squash.connect(this.ac.destination); } if (this.ac.state !== 'running') this.ac.resume().catch(() => {}); } catch (e) { /* no sound here */ } },
    start() { this.stop(); if (!this.ac) return; this.bus = this.ac.createGain(); this.bus.connect(this.main); },
    stop() { const b = this.bus; this.bus = null; if (b) { b.gain.setTargetAtTime(0, this.ac.currentTime, .04); setTimeout(() => b.disconnect(), 400); } },
    play(fn) {
      if (!this.on || !this.ac) return; if (!this.bus) this.start(); let talk = false; try { talk = window.speechSynthesis.speaking; } catch (e) { /* no voice */ } this.main.gain.setTargetAtTime(talk ? .25 : .9, this.ac.currentTime, .1); // quieter while "Read to me" is talking
      const go = () => { try { if (this.bus) fn(this.ac, this.bus, this.ac.currentTime + .015); } catch (e) { console.error(e); } }; if (this.ac.state === 'running') go(); else { const t = performance.now(); this.ac.resume().then(() => { if (performance.now() - t < 500) go(); }).catch(() => {}); }
    },
    hush() { if (this.noise) return this.noise; const n = this.ac.sampleRate * 2, b = this.ac.createBuffer(1, n, this.ac.sampleRate), d = b.getChannelData(0); let s = 7; for (let i = 0; i < n; i++) { s = s * 16807 % 2147483647; d[i] = s / 1073741823.5 - 1; } return this.noise = b; }
  };
  const shape = (g, t, s, vol, rise) => { g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + Math.min(rise, s * .4)); g.gain.exponentialRampToValueAtTime(Math.max(1e-4, vol * .002), t + s); };

  /* ---------- the player ---------- */
  BX.player = function (app) { // app: what app.js lends: state, files, roots, G, MOVES, rest, moved, sprite, picture, wipe, ink
    const { state, files, roots, G, MOVES } = app, ix = app.picture.getContext('2d'), stage = new THREE.Group(), own = new THREE.Group(), dots = Array.from({ length: 60 }, () => app.sprite()); dots.forEach(s => stage.add(s)); stage.add(own);
    let S = null, sex = 'f', root = null, all = [], found = new Map(), seenAs = new Set(), shifted = new Set(), prev = 0, cur = 0, live = false, used = 0, ghost = 1, ghosts = [];
    const colours = new Map(), C = c => { if (c && c.isColor) return c; let q = colours.get(c); if (!q) colours.set(c, q = BX.lin(c)); return q; }, vec = p => p.isVector3 ? p : V3(p[0] / 1000, p[1] / 1000, p[2] / 1000), arr = v => [v.x * 1000, v.y * 1000, v.z * 1000];
    const key = m => (m.userData.file === 'scan' ? 'bones' : m.userData.file) + '/' + m.userData.part;
    function get(what) { let r = found.get(String(what)); if (!r) { r = all.filter(m => what instanceof RegExp ? what.test(key(m)) : key(m) === what); found.set(String(what), r); if (!r.length) console.warn('no part called ' + what); } return r; }
    function see(m, a) { const M = m.material, op = (BX.MATS[m.userData.mat] || {}).op, solid = a > .985; m.visible = a > .012; if (op) { M.opacity = op * clamp(a, 0, 1); return; } const clear = m.visible && !solid; BX.glass(M, clear ? a : 0, Math.min(.96, a * 1.9)); m.renderOrder = clear ? 5 : m.userData.order || 0; }
    const base = m => { const k = key(m); if (S.show || S.faint) return S.show && S.show.test(k) ? 1 : S.faint && S.faint.test(k) ? .16 : 0; return m.userData.asLayer; };
    function unlit() { own.traverse(o => { const e = o.userData.em; if (e) { o.material.emissive.copy(e[0]); o.material.emissiveIntensity = e[1]; o.userData.em = null; } }); } // the chosen own part stops glowing
    function reset() {
      app.rest(); unlit(); used = 0; for (const s of dots) s.visible = false; for (const m of all) { const U = m.material.userData.U; U.uHi.value.setRGB(0, 0, 0); U.uTint.value.w = 0; U.uBare.value = 0; } for (const m of seenAs) see(m, base(m)); seenAs.clear();
      for (const m of shifted) { m.matrix.identity(); m.matrixWorldNeedsUpdate = true; } shifted.clear(); root.rotation.set(0, 0, 0); root.position.set(0, 0, 0); outline(1);
    }
    function outline(x) { if (x === ghost) return; ghost = x; for (const m of ghosts) { const U = m.material.uniforms, o = m.userData.full = m.userData.full || [U.uA.value, U.uB.value]; U.uA.value = o[0] * x; U.uB.value = o[1] * x; m.visible = x > .01; } }
    /* a smooth route through points: place at 0..1 of its length */
    function route(P) {
      const Q = [], n = P.length; for (let i = 0; i < n - 1; i++) { const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(n - 1, i + 2)], m = Math.max(2, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1], c[2] - b[2]) / 1.5)); for (let k = 0; k < Math.min(m, 200); k++) { const t = k / Math.min(m, 200); Q.push([0, 1, 2].map(j => .5 * (2 * b[j] + t * (c[j] - a[j] + t * (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j] + t * (3 * (b[j] - c[j]) + d[j] - a[j])))))); } } Q.push(P[n - 1].slice(0, 3));
      const L = [0]; for (let i = 1; i < Q.length; i++) L.push(L[i - 1] + Math.hypot(Q[i][0] - Q[i - 1][0], Q[i][1] - Q[i - 1][1], Q[i][2] - Q[i - 1][2])); const len = L[L.length - 1];
      const at = u => { const s = clamp(u, 0, 1) * len; let a = 0, b = L.length - 1; while (b - a > 1) { const m = a + b >> 1; if (L[m] <= s) a = m; else b = m; } const f = (s - L[a]) / ((L[b] - L[a]) || 1); return [0, 1, 2].map(j => Q[a][j] + (Q[b][j] - Q[a][j]) * f); }; at.len = len; return at;
    }
    function named(name) { const w = MOVES[sex].W[name]; if (!w) { console.warn('no route called ' + name); return route([[0, 0, 0], [0, 1, 0]]); } const P = w.p, n = P.length / 4 - 1, q = (u, k) => { const s = clamp(u, 0, 1) * n, i = Math.min(n - 1, Math.floor(s)); return P[i * 4 + k] + (P[i * 4 + 4 + k] - P[i * 4 + k]) * (s - i); }, at = u => [q(u, 0), q(u, 1), q(u, 2)]; at.len = w.len; at.number = u => q(u, 3); return at; }

    const A = {
      THREE, G, v: p => vec(p), ink: '#1b2833', T: 0, get sex() { return sex; }, get body() { return root; },
      pick: (f, m) => sex === 'f' ? f : m, get,
      box(what) { const b = new THREE.Box3(); for (const m of get(what)) b.union(m.geometry.boundingBox); const c = b.getCenter(V3()); return { min: arr(b.min), max: arr(b.max), mid: arr(c) }; },
      see(what, a) { for (const m of get(what)) { see(m, a); seenAs.add(m); } },
      outline,
      glow(what, colour, amount = 1, at, radius = 15) { const c = C(colour); for (const m of get(what)) { const U = m.material.userData.U; if (at) { const p = vec(at); U.uSpot.value.set(p.x, p.y, p.z, radius / 1000); U.uSpotC.value.copy(c).multiplyScalar(amount); } else U.uHi.value.copy(c).multiplyScalar(amount * .6); } },
      /* colours the surface itself, for example a pink face. at, radius: a place where it is strongest, on both sides of the body */
      tint(what, colour, amount = 1, at, radius = 20) { const c = C(colour); for (const m of get(what)) { const U = m.material.userData.U; U.uTint.value.set(c.r, c.g, c.b, amount); if (at) U.uBlush.value.set(at[0] / 1000, at[1] / 1000, at[2] / 1000, radius / 1000); else U.uBlush.value.set(0, 0, 0, 0); } },
      /* a working muscle gets thicker in the middle, by so many mm. side: 1 only on the body's left, -1 only on its right, 0 both */
      swell(what, mm, side = 0) { for (const m of get(what)) { const U = m.material.userData.U, b = m.geometry.boundingBox; U.uBul.value.set(b.min.y, b.max.y, mm / 1000); U.uOne.value = side; } },
      /* a part shown without its neighbours: the shade where they would touch it gets no darker than this (0 black .. 1 no shade) */
      bare(what, x = .6) { for (const m of get(what)) m.material.userData.U.uBare.value = x; },
      move(what, o) {
        const list = get(what); if (!list.length) return; const p = vec(o.about || A.box(what).mid), by = o.by || [0, 0, 0], M = new THREE.Matrix4().makeTranslation(p.x + by[0] / 1000, p.y + by[1] / 1000, p.z + by[2] / 1000), s = o.size === undefined ? 1 : o.size;
        if (o.turn) M.multiply(new THREE.Matrix4().makeRotationAxis(V3(o.turn[0], o.turn[1], o.turn[2]).normalize(), o.turn[3])); if (s !== 1) M.multiply(Array.isArray(s) ? new THREE.Matrix4().makeScale(s[0], s[1], s[2]) : new THREE.Matrix4().makeScale(s, s, s)); M.multiply(new THREE.Matrix4().makeTranslation(-p.x, -p.y, -p.z));
        for (const m of list) { m.matrixAutoUpdate = false; m.matrix.premultiply(M); m.matrixWorldNeedsUpdate = true; shifted.add(m); }
      },
      flow(what, o) { G.uFront.value = o.front; G.uWay.value = o.back ? -1 : 1; G.uHead.value = o.head === undefined ? .5 : o.head; G.uGlow.value.copy(C(o.colour || '#ffc21f')); G.uGlowV.value.copy(C(o.colour || '#ffc21f')); G.uGain.value = o.strong === undefined ? .3 : o.strong; G.uDye.value = o.dye === undefined ? .8 : o.dye; for (const m of get(what)) { const U = m.material.userData.U; U.uGo.value = 1; U.uWide.value = o.width || 2; U.uLump.value = (o.lump || 0) / 1000; U.uSide.value = o.side || 0; U.uCut.value = o.above === undefined ? -9 : o.above / 1000; } },
      bend(o) { G.uBend.value.set(o.elbowL || 0, o.elbowR || 0, o.kneeL || 0, o.kneeR || 0); G.uJaw.value = o.jaw || 0; },
      bent(what, p) { const m = get(what)[0]; return m ? arr(app.moved(m, vec(p))) : p; },
      breathe(x) { G.uAir.value = x; },
      beat(p, strong = 1) { const st = (a, b) => A.smooth(a, b, p); G.uBeat.value.set(.1 * strong * st(.14, .28) * (1 - st(.42, .64)), .1 * strong * st(0, .08) * (1 - st(.12, .24))); },
      stream(p) { // the red blood hurries when the lower chambers squeeze, the blue blood runs more evenly. Worked out from the time, not added up
        const beats = Math.round(A.T * 1.2 - p), push = (c, w) => { const e = x => Math.tanh(1.2 * x); return w * .8862 * (beats * 2 + e((p - c) / w) + e(c / w)); }; G.uPhase.value.set((.55 * A.T + 2.6 / 1.2 * push(.27, .1)) % 1, (.75 * A.T + .25 / 1.2 * push(.5, .2)) % 1);
        G.uGlow.value.copy(C('#ff9a80')); G.uGlowV.value.copy(C('#8cc2ff')); G.uGain.value = .12; G.uDye.value = .75; G.uHead.value = 1; for (const m of all) if (m.userData.file === 'blood' || m.userData.file === 'heart') m.material.userData.U.uGo.value = 2;
      },
      tummy(amount, phase) { G.uWaveA.value = amount / 1000; G.uWave.value = phase; },
      way: P => typeof P === 'string' ? named(P) : route(P),
      spark(p, colour, size = 12) { if (used >= dots.length) return; const s = dots[used++]; s.visible = true; s.position.copy(vec(p)); s.material.color.copy(C(colour)); s.scale.setScalar(size / 1000); },
      trail(way, u, colour, size = 12, n = 6, gap = .02) { for (let i = 0; i < n; i++) { const q = u - i * gap; if (q > .001 && q < .999) A.spark(way(q), colour, size * (1 - i / (n + 2))); } },
      add(o) { own.add(o); return o; },
      name(o, id) { o.userData.name = id; return o; }, // gives an own part the name and text of a body part, so that it can be tapped and gets a label
      mat(colour, o = {}) { const see = o.see === undefined ? 1 : o.see; return new THREE.MeshPhysicalMaterial({ color: C(colour), roughness: o.rough === undefined ? .42 : o.rough, metalness: 0, clearcoat: o.gloss === undefined ? .4 : o.gloss, clearcoatRoughness: .3, envMapIntensity: .45, transparent: see < 1, opacity: see, depthWrite: see >= 1, side: o.both ? THREE.DoubleSide : THREE.FrontSide }); },
      mix: (a, b, x) => a + (b - a) * x, clamp, smooth: (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, ease: x => .5 - .5 * Math.cos(Math.PI * clamp(x, 0, 1)), rnd: i => { const x = Math.sin((i + 1) * 127.1) * 43758.5453; return x - Math.floor(x); },
      word(s, x, y, size, colour, align) { ix.fillStyle = colour || A.ink; ix.font = 'bold ' + size + 'px "Baloo 2",sans-serif'; ix.textAlign = align || 'left'; ix.fillText(s, x, y); },
      dot(colour, x, y, r) { ix.fillStyle = colour; ix.beginPath(); ix.arc(x, y, r, 0, TAU); ix.fill(); },
      hit: s => live && (cur >= prev ? s > prev && s <= cur : s > prev || s <= cur),
      sound: fn => { if (live) Sound.play(fn); },
      tone(o) { A.sound((ac, out, when) => { const t = when + (o.at || 0), s = o.s || .2, n = ac.createOscillator(), g = ac.createGain(); n.type = o.type || 'sine'; n.frequency.setValueAtTime(o.hz || 440, t); if (o.to) n.frequency.exponentialRampToValueAtTime(o.to, t + s); shape(g, t, s, o.vol === undefined ? .3 : o.vol, o.rise || .012); n.connect(g); g.connect(out); n.start(t); n.stop(t + s + .05); }); },
      hiss(o) { A.sound((ac, out, when) => { const t = when + (o.at || 0), s = o.s || .3, n = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); n.buffer = Sound.hush(); n.loop = true; f.type = o.type || 'bandpass'; f.Q.value = o.q || 1; f.frequency.setValueAtTime(o.hz || 800, t); if (o.to) f.frequency.exponentialRampToValueAtTime(o.to, t + s); shape(g, t, s, o.vol === undefined ? .2 : o.vol, o.rise || .02); n.connect(f); f.connect(g); g.connect(out); n.start(t); n.stop(t + s + .05); }); }
    };

    return {
      A, on: () => !!S,
      /* the solid things that the story brings along and that are on show right now: they can be tapped, or they are in front of something. Many of them change their shape, so their size is measured anew */
      own() { const r = []; if (S) own.traverseVisible(o => { if (o.isMesh && !o.material.transparent) { o.userData.own = true; o.geometry.boundingSphere = null; r.push(o); } }); return r; },
      part(id) { const q = id.split('.'); let n = +(q[1] || 0), r = null; own.traverse(o => { if (!r && o.userData.name === q[0] && !n--) { o.userData.own = true; r = o; } }); return r; }, // 'larynx.2': the third part with that name
      unlit, lit(id, colour, x) { own.traverse(o => { const u = o.userData, M = o.material; if (u.name !== id) return; const e = u.em = u.em || [M.emissive.clone(), M.emissiveIntensity]; M.emissive.copy(e[0]).multiplyScalar(e[1]).add(colour.clone().multiplyScalar(x)); M.emissiveIntensity = 1; }); },
      /* meshes: everything that is loaded for this story */
      begin(story, meshes, outlines) { S = story; sex = state.sex; root = roots[sex]; all = meshes; ghosts = outlines; ghost = 1; found.clear(); seenAs.clear(); shifted.clear(); for (const m of all) { m.userData.asLayer = m.visible ? m.material.userData.U.uGlass.value || 1 : 0; see(m, base(m)); } root.add(stage); A.ink = app.ink(); prev = -1e-6; Sound.start(); if (S.start) S.start(A); },
      /* one picture at T seconds after Play; gives back the number of the step */
      tick(T, dt) {
        const t = T % S.total; let k = 0; while (k < S.steps.length - 1 && t >= S.steps[k].t0 + S.steps[k].s) k++; const s = S.steps[k], u = clamp((t - s.t0) / s.s, 0, 1); reset(); A.T = T; cur = t; live = dt > 0; if (S.tick) S.tick(A, k, u, t, dt); prev = t;
        if (s.pic) { A.ink = app.ink(); app.wipe(); ix.save(); ix.textBaseline = 'middle'; ix.lineCap = ix.lineJoin = 'round'; s.pic.draw(ix, 580, 330, u, t, A); ix.restore(); } if (shifted.size || root.rotation.y || root.rotation.x || root.rotation.z || root.position.lengthSq()) root.updateMatrixWorld(true); return k;
      },
      /* what has to be in view in a step, in metres */
      cam(k) { let c = S.steps[k].cam; if (typeof c === 'function') c = c(A); if (c && (c.f || c.m)) c = c[sex]; return c && { at: vec(c.at), tall: c.tall / 1000, wide: c.wide / 1000, from: c.from ? V3(...c.from) : null }; },
      end() {
        if (!S) return; reset(); if (S.stop) S.stop(A); for (const m of all) { m.matrixAutoUpdate = true; see(m, m.userData.asLayer); } while (own.children.length) { const o = own.children[0]; own.remove(o); o.traverse(q => { if (q.geometry) q.geometry.dispose(); if (q.material) [].concat(q.material).forEach(x => { if (x.map) x.map.dispose(); x.dispose(); }); }); }
        if (stage.parent) stage.parent.remove(stage); root.updateMatrixWorld(true); Sound.stop(); S = null; all = [];
      }
    };
  };
})();
