/* BODY EXPLORER: loading, layers, tapping, labels, camera and Play.
   Needs THREE r128, fflate, and words.js, moves.js, labels.js, look.js, unpack.js, story.js and the files in stories. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id), TAU = Math.PI * 2, V3 = (x, y, z) => new THREE.Vector3(x, y, z);
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const calm = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  const WORDS = window.WORDS, LAYERS = WORDS.layers.concat(BX.layers), MOVES = window.MOVES, LABELS = window.LABELS || {}, Sound = BX.sound;
  const canvas = $('stage'), ic = $('insetCanvas');
  let renderer; try { renderer = BX.renderer(canvas); } catch (e) { $('loading').className = 'loading bad'; $('loadText').textContent = 'This browser cannot show 3D pictures. Please try another browser or device.'; return; }
  const G = BX.G;

  /* ---------- which files each layer needs, and which of their parts stay hidden ---------- */
  const VIEW = {
    skin: { files: ['skin'] },
    muscles: { files: ['muscles', 'bones', 'scan'], hide: /^bones\/hyoid/ },
    bones: { files: ['bones', 'scan'], ghost: true },
    organs: { files: ['organs', 'heart', 'lungs', 'digestion', 'brain'], ghost: true, hide: /^lungs\/(nasal|throat|hyoid|larynx|airways)|^digestion\/(teeth|tongue|salivary)|^brain\/optic/ },
    blood: { files: ['heart', 'blood'], ghost: true },
    lungs: { files: ['lungs'], ghost: true },
    digestion: { files: ['digestion'], ghost: true },
    nerves: { files: ['brain', 'nerves'], ghost: true }
  };
  for (const l of BX.layers) VIEW[l.id] = { files: l.files, only: l.only, hide: l.hide, faint: l.faint, see: l.see || .3, ghost: true, home: l.home }; // layers that come with an animation file. only: the parts on show; faint: see-through; home: what is in view at the start
  const FOLDER = 'v2/models/', SCAN = 'data/m-bones.wasm';                        // SCAN: the scanned bones of the man, still in the file format of the first version
  const NOT_IN_SCAN = /^(skull|jaw|teeth|gum|ribs|cartilage|sternum)/;             // these have new models
  const KB = { skin: 1147, muscles: 3288, bones: 1950, scan: 2250, organs: 314, heart: 353, blood: 1139, lungs: 1160, brain: 884, nerves: 919, digestion: 1330 }, sizeOf = f => KB[f] || 400; // file sizes, for the loading bar
  const filesOf = (sex, layer) => { const f = VIEW[layer].files.filter(n => n !== 'scan' || sex === 'm'); return VIEW[layer].ghost ? f.concat('skin') : f; };

  /* several model parts can share one name and text */
  const SAME = [...BX.same, [/^spine-/, 'spine'], [/^hand-/, 'hand'], [/^foot-/, 'foot'], [/^shin-/, 'shin'], [/^forearm-/, 'forearm'], [/^pelvis-/, 'pelvis'], [/^teeth/, 'teeth'], [/^brain[LR]$/, 'brain'], [/^lungL/, 'lungL'], [/^lungR/, 'lungR'], [/^(eye_white|iris|pupil|cornea)$/, 'eyes'], [/^arteries/, 'arteries'], [/^veins_portal$/, 'portal'], [/^veins/, 'veins'], [/^pulmonary/, 'pulmonary'], [/^aorta/, 'aorta'], [/^[si]vc_root$/, 'venacava'], [/^heartfat$/, 'heart'], [/^cardiac_veins$/, 'coronaries']];
  const nameOfPart = part => { const s = SAME.find(q => q[0].test(part)); return s ? s[1] : part; };
  /* the skin is one piece, so its parts are told apart by place (metres, in the body's own frame) */
  function skinZone(part, p, sex) {
    if (/hair|brow|lash/.test(part)) return 'hair'; if (/eye|iris|pupil|cornea/.test(part)) return 'eyes';
    const f = sex === 'f', x = Math.abs(p.x) * 1000, y = p.y * 1000, yh = y + (f ? 54 : 0), z = p.z * 1000 - (f ? 13 : 0);
    if (yh > 1503 || (yh > 1488 && z > 45)) { if (x > 64 && yh > 1556 && yh < 1642 && z > -45 && z < 30) return 'ears'; if (x < 20 && yh > 1556 && yh < 1614 && z > 88) return 'nose'; if (x > 14 && x < 48 && yh > 1582 && yh < 1611 && z > 58) return 'eyes'; if (x < 31 && yh > 1520 && yh < 1554 && z > 78) return 'mouth'; if (z < -20 && yh < 1560) return 'neck'; return 'face'; }
    const S = f ? { neck: 1388, sh: 1290, hand: 885, el: [1040, 1118], arm: 178, foot: 92, knee: [372, 455], leg: 745, bot: 900, belly: 1150, low: 212 } : { neck: 1432, sh: 1335, hand: 900, el: [1080, 1160], arm: 176, foot: 92, knee: [408, 500], leg: 800, bot: 975, belly: 1195, low: 182 };
    if (y > S.neck && x < 78) return 'neck'; if (y < S.foot) return 'foot';
    if (x > (y < 1150 ? S.low : S.arm) && y > 690) return y < S.hand ? 'hand' : y > S.el[0] && y < S.el[1] ? 'elbow' : y > S.sh ? 'shoulder' : 'arm';
    if (y > S.knee[0] && y < S.knee[1]) return 'knee'; if (y < S.leg) return 'leg'; if (y < S.bot && z < -35) return 'bottom'; if (y > S.sh + 40 && x > 105) return 'shoulder';
    return z < -30 ? 'back' : y < S.belly ? 'belly' : 'chest';
  }
  const glassOf = m => m.material.userData.U ? m.material.userData.U.uGlass.value : 0; // how see-through a part is right now, 0: solid
  const isBone = m => m.userData.file === 'bones' || m.userData.file === 'scan';
  /* the name of a tapped place; without a place: the name of the whole part, or null for the skin */
  function nameAt(m, p) { if (m.userData.own) return m.userData.name || null; if (state.layer === 'skin') return p ? skinZone(m.userData.part, p, state.sex) : /hair|brow|lash|eye|iris|pupil|cornea/.test(m.userData.part) ? skinZone(m.userData.part, m.position, state.sex) : null; return state.layer === 'muscles' && isBone(m) ? 'bone' : m.userData.name; }
  function text(layer, id) { const P = WORDS.parts, own = P[layer] && P[layer][id]; if (own || !(layer === 'organs' || VIEW[layer].home || state.story)) return own || null; const l = ['lungs', 'digestion', 'blood', 'nerves', 'organs', 'senses', 'muscles', 'bones', 'skin'].find(k => P[k] && P[k][id]); return l ? P[l][id] : null; }

  /* ---------- scene and camera ---------- */
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(30, 1, .02, 30), TAN = Math.tan(Math.PI / 12); BX.lights(scene); BX.env(renderer, scene);
  const roots = { f: new THREE.Group(), m: new THREE.Group() }; scene.add(roots.f, roots.m);
  const controls = new THREE.OrbitControls(camera, canvas); controls.enableDamping = !calm; controls.dampingFactor = .09; controls.minDistance = .15; controls.maxDistance = 8; controls.screenSpacePanning = true; controls.rotateSpeed = .8;
  let need = 2; const wake = () => { need = Math.max(need, 2); }; // pictures still to draw; nothing is drawn while nothing changes
  controls.addEventListener('change', wake);
  const disc = (n, draw) => { const c = document.createElement('canvas'); c.width = c.height = n; draw(c.getContext('2d')); return new THREE.CanvasTexture(c); };
  const soft = stops => disc(128, g => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); stops.forEach(s => r.addColorStop(s[0], s[1])); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });
  { const floor = new THREE.Mesh(new THREE.CircleGeometry(.6, 48), new THREE.MeshBasicMaterial({ color: 0, transparent: true, opacity: .1, depthWrite: false, alphaMap: soft([[0, '#fff'], [1, '#000']]) })); floor.rotation.x = -Math.PI / 2; floor.position.y = .001; scene.add(floor); }
  const sprite = (map, order) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map, depthTest: false, transparent: true })); s.renderOrder = order; s.visible = false; scene.add(s); return s; };
  const marker = sprite(disc(64, g => { g.strokeStyle = g.fillStyle = '#ffcb47'; g.lineWidth = 7; g.beginPath(); g.arc(32, 32, 24, 0, TAU); g.stroke(); g.beginPath(); g.arc(32, 32, 6, 0, TAU); g.fill(); }), 20);
  const SPARK = soft([[0, 'rgba(255,255,255,1)'], [.3, 'rgba(255,255,255,.75)'], [1, 'rgba(255,255,255,0)']]), sparks = Array.from({ length: 16 }, () => sprite(SPARK, 12));
  canvas.addEventListener('webglcontextlost', e => e.preventDefault()); canvas.addEventListener('webglcontextrestored', () => { BX.env(renderer, scene); wake(); });

  /* ---------- loading ---------- */
  const files = {}, waiting = {};
  async function getBytes(url, size, on) {
    const res = await fetch(url); if (!res.ok) throw new Error('HTTP ' + res.status + ' for ' + url); if (!res.body || !res.body.getReader) return new Uint8Array(await res.arrayBuffer());
    const rd = res.body.getReader(), parts = []; let got = 0; for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); got += value.length; if (on) on(Math.min(.97, got / size)); }
    const u = new Uint8Array(got); let o = 0; for (const p of parts) { u.set(p, o); o += p.length; } return u;
  }
  async function gunzip(u) { if (u[0] !== 31 || u[1] !== 139) return u.buffer; if (window.DecompressionStream) { try { return await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); } catch (e) { /* use the library */ } } return fflate.gunzipSync(u).buffer; }
  const ARM = /^(biceps|triceps|arm|forearm|hand)/, LEG = /^(quads|sartorius|inner|hams|itband|calf|shin|foot|knee|patella)/;
  /* how a part moves: [kind, limb (1 arm, 2 leg, 4 jaw), how much a bone follows (-1: soft part)] */
  function moveOf(file, part) {
    if (file === 'muscles') return ARM.test(part) ? ['limb', 1, -1] : LEG.test(part) ? ['limb', 2, -1] : ['', 0, 0];
    if (file === 'nerves') return part === 'armnerves' ? ['limb', 1, -1] : part === 'legnerves' ? ['limb', 2, -1] : ['', 0, 0];
    if (file === 'bones' || file === 'scan') return /^(forearm|hand)/.test(part) ? ['limb', 1, 1] : /^(shin|foot|knee)/.test(part) ? ['limb', 2, 1] : part === 'patella' ? ['limb', 2, .5] : /^(jaw|teethL)$/.test(part) ? ['limb', 4, 1] : ['', 0, 0];
    return [file === 'heart' ? 'beat' : file === 'lungs' ? 'breathe' : '', 0, 0];
  }
  const BACK = /^(veins|jugular|venacava|svc_root|ivc_root|cardiac_veins|pulmonary_veins|pulmonary_return)/; // blood on its way back to the heart
  const METRES = { tongue: .03, throat: .0425, esophagus: .042, stomach: .042, smallint: .079, largeint: .09, rectum: .05, anus: .05 }; // food way: length of one step of the distance number
  function loadFile(sex, name, on) {
    const id = sex + '-' + name; if (files[id]) { if (on) on(1); return Promise.resolve(files[id]); } if (waiting[id]) return waiting[id].then(L => { if (on) on(1); return L; });
    const job = waiting[id] = (async () => {
      const raw = await getBytes(name === 'scan' ? SCAN : FOLDER + id + '.json', sizeOf(name) * 1024, on); let list;
      if (name === 'scan') list = BX.oldFile(await gunzip(raw)).filter(d => !NOT_IN_SCAN.test(d.part)); else { const T = JSON.parse(new TextDecoder().decode(raw)); list = PACK.unpack(T, await PACK.inflate(PACK.bytes(T.data))); }
      const L = { name, meshes: [], group: new THREE.Group() }; L.group.visible = false;
      for (const d of list) {
        if (name === 'scan' && d.part === 'patella') for (let i = 0; i < d.pos.length; i += 3) { d.pos[i + 1] += .013; d.pos[i + 2] += .005; } // the kneecaps sit too low in the scan
        if (d.part === 'veins_portal') { const y1 = sex === 'f' ? 1.149 : 1.175, y2 = sex === 'f' ? 1.127 : 1.15; for (let i = 0; i < d.flow.length; i++) if (d.pos[i * 3 + 1] > y1 || (d.pos[i * 3] < -.038 && d.pos[i * 3 + 1] > y2)) d.flow[i] = Math.max(0, 565 - d.flow[i]); } // inside the liver this blood runs on, away from the gut
        const [move, limb, rigid] = moveOf(name, d.part), m = BX.mesh(d, move), U = m.material.userData.U; U.uLimb.value = limb; U.uRigid.value = rigid; Object.assign(m.userData, { file: name, name: nameOfPart(d.part), move, limb, rigid });
        if (BACK.test(d.part)) U.uDir.value = -1; if (METRES[d.part]) U.uWide.value = (/int$/.test(d.part) ? .09 : .06) / METRES[d.part]; if (/^lung[LR]/.test(d.part)) m.renderOrder = 5; m.userData.order = m.renderOrder;
        L.group.add(m); L.meshes.push(m);
      }
      if (name === 'skin') { L.ghost = new THREE.Group(); L.ghost.visible = false; for (const m of L.meshes) { const k = ['', 'hands', 'feet', 'skin'].indexOf(m.userData.part); if (k > 0 || /^(head|cloth)$/.test(m.userData.part)) L.ghost.add(...BX.ghosts(m.geometry, Math.max(0, k), m.userData.part === 'cloth')); } roots[sex].add(L.ghost); }
      roots[sex].add(L.group); files[id] = L; if (on) on(1); updateRail(); return L;
    })(); job.catch(() => {}).then(() => { delete waiting[id]; }); return job;
  }
  const ready = (sex, layer) => filesOf(sex, layer).every(f => files[sex + '-' + f]);
  const ensure = (sex, layer, on) => ensureFiles(sex, filesOf(sex, layer), on);
  async function ensureFiles(sex, F, on) { const S = F.map(sizeOf), all = S.reduce((a, b) => a + b, 0), got = F.map(() => 0); await Promise.all(F.map((f, i) => loadFile(sex, f, v => { got[i] = v * S[i]; if (on) on(got.reduce((a, b) => a + b, 0) / all); }))); }

  /* ---------- buttons and info card ---------- */
  const state = { sex: 'f', layer: 'skin', labels: false, play: false, sel: null, freeze: null };
  const rail = $('rail'), layerNow = () => LAYERS.find(l => l.id === state.layer);
  LAYERS.forEach(l => { const b = document.createElement('button'); b.className = 'layer'; b.id = 'L_' + l.id; b.innerHTML = '<span class="sw"></span><span><b></b><i></i></span>'; b.querySelector('.sw').style.background = l.sw; b.querySelector('b').textContent = l.name; b.querySelector('i').textContent = l.sub; b.onclick = () => setLayer(l.id); rail.appendChild(b); });
  function updateRail() { LAYERS.forEach(l => { const b = $('L_' + l.id), ok = ready(state.sex, l.id); let s = b.querySelector('.spin'); if (!ok && !s) { s = document.createElement('span'); s.className = 'spin'; b.appendChild(s); } if (ok && s) s.remove(); b.setAttribute('aria-pressed', l.id === state.layer ? 'true' : 'false'); }); }
  function scrollRail() { const b = $('L_' + state.layer); try { if (rail.scrollWidth > rail.clientWidth) rail.scrollTo({ left: Math.max(0, b.offsetLeft - rail.clientWidth / 2 + b.offsetWidth / 2), behavior: calm ? 'auto' : 'smooth' }); else if (rail.scrollHeight > rail.clientHeight) rail.scrollTo({ top: Math.max(0, b.offsetTop - rail.clientHeight / 2 + b.offsetHeight / 2), behavior: calm ? 'auto' : 'smooth' }); } catch (e) { /* very old browser */ } }
  const card = { box: $('card'), kicker: $('cardKicker'), title: $('cardTitle'), text: $('cardText'), fact: $('cardFact'), close: $('cardClose'), zoom: $('btnZoom') };
  function showIntro() { const l = layerNow(); card.kicker.textContent = l.sub; card.title.textContent = l.name; card.text.textContent = l.intro + (l.id === 'skin' ? '' : ' Tap a part to learn its name.'); card.fact.hidden = card.close.hidden = card.zoom.hidden = true; card.box.classList.remove('part'); $('app').classList.remove('told'); card.box.scrollTop = 0; }
  function showPart(id) { const t = text(state.layer, id); if (!t) return false; card.kicker.textContent = layerNow().name; card.title.textContent = t[0]; card.text.textContent = t[1]; card.fact.innerHTML = '<b>Did you know?</b> '; card.fact.appendChild(document.createTextNode(t[2])); card.fact.hidden = card.close.hidden = false; card.box.classList.add('part'); $('app').classList.add('told'); card.box.scrollTop = 0; return true; }
  card.close.onclick = () => select(null);
  const hush = () => { try { window.speechSynthesis.cancel(); } catch (e) { /* no voice */ } };
  $('btnSpeak').onclick = () => { try { const s = window.speechSynthesis; if (!s) return; s.cancel(); const u = new SpeechSynthesisUtterance(card.title.textContent + '. ' + card.text.textContent + (card.fact.hidden ? '' : ' ' + card.fact.textContent)); u.rate = .92; u.lang = 'en-GB'; s.speak(u); } catch (e) { /* no voice */ } };
  if (!('speechSynthesis' in window)) $('btnSpeak').hidden = true;
  $('btnAbout').onclick = () => { const b = $('aboutBox'); b.hidden = !b.hidden; $('btnAbout').setAttribute('aria-expanded', b.hidden ? 'false' : 'true'); };

  /* ---------- showing a layer ---------- */
  let seen = []; // the meshes on show
  function applyView() {
    const V = VIEW[state.layer], on = filesOf(state.sex, state.layer); seen = [];
    for (const s of ['f', 'm']) roots[s].visible = s === state.sex;
    for (const id in files) { const L = files[id], use = id[0] === state.sex && V.files.includes(L.name) && on.includes(L.name); L.group.visible = use; if (L.ghost) L.ghost.visible = !!V.ghost && id[0] === state.sex;
      if (use) for (const m of L.meshes) { const k = L.name + '/' + m.userData.part; m.visible = !(V.hide && V.hide.test(k)) && !(V.only && !V.only.test(k)); if (V.faint || m.material.userData.U.uGlass.value || /^lung[LR]/.test(m.userData.part)) { const see = V.faint && V.faint.test(k) || state.layer === 'lungs' && /^lung[LR]/.test(m.userData.part); BX.glass(m.material, see ? V.see || .5 : 0); m.renderOrder = see ? 5 : m.userData.order; } if (m.visible) seen.push(m); } }
    setBody(state.sex); wake();
  }
  let turnNo = 0;
  async function show() {
    const no = ++turnNo, { sex, layer } = state, box = $('loading'), back = byPlay || (homeIs !== null && homeIs !== homeKey()); select(null); setPlay(false); clearLabels(); hush(); box.className = 'loading';
    if (!ready(sex, layer)) {
      box.hidden = false; $('loadText').textContent = 'Loading ' + layerNow().name.toLowerCase() + '…'; $('loadBar').style.width = '0%';
      try { await ensure(sex, layer, p => { if (no === turnNo) $('loadBar').style.width = Math.round(p * 100) + '%'; }); } catch (e) { console.error(e); if (no === turnNo) { box.className = 'loading bad'; $('loadText').textContent = 'Could not load this layer. Check your connection and try again.'; } return; }
      if (no !== turnNo) return;
    }
    box.hidden = true; applyView(); $('btnPlay').hidden = !plays().length; buildLabels(); updateRail(); aim(true); homeIs = homeKey(); if (back) goHome(); document.body.dataset.ready = sex + '-' + layer; fill();
  }
  /* the other layers of the body on show are loaded in the background, one after the other */
  let filling = false; const missed = {};
  async function fill() {
    if (filling) return; filling = true;
    for (;;) { const sex = state.sex, l = LAYERS.find(k => !ready(sex, k.id) && !missed[sex + k.id]); if (!l) break; try { await ensure(sex, l.id); } catch (e) { missed[sex + l.id] = true; /* it is tried again when the layer is chosen */ } await new Promise(r => setTimeout(r, 60)); }
    filling = false;
  }
  function setLayer(id) { state.layer = id; updateRail(); scrollRail(); return show(); }
  function setSex(s) { state.sex = s; $('sexF').setAttribute('aria-pressed', s === 'f' ? 'true' : 'false'); $('sexM').setAttribute('aria-pressed', s === 'm' ? 'true' : 'false'); updateRail(); return show(); }
  $('sexF').onclick = () => setSex('f'); $('sexM').onclick = () => setSex('m');

  /* ---------- movement: the same sums as in look.js, for labels, the ring and tapping ---------- */
  let J = null; const mm = a => V3(a[0] / 1000, a[1] / 1000, a[2] / 1000), X = V3(1, 0, 0);
  function setBody(sex) {
    const j = MOVES[sex].J, f = sex === 'f'; J = { elbow: { c: mm(j.elbow.c), a: V3(...j.elbow.a), d: V3(...j.elbow.d) }, knee: { c: mm(j.knee.c), a: V3(...j.knee.a), d: V3(...j.knee.d) }, jaw: { c: mm(j.jaw.c), a: X } };
    G.uEc.value.copy(J.elbow.c); G.uEa.value.copy(J.elbow.a); G.uEd.value.copy(J.elbow.d); G.uKc.value.copy(J.knee.c); G.uKa.value.copy(J.knee.a); G.uKd.value.copy(J.knee.d); G.uJc.value.copy(J.jaw.c);
    G.uArm.value.set(f ? .172 : .158, f ? 1.13 : 1.165, f ? .3 : .172); G.uHt.value.copy(mm(j.heart.tip)); G.uHu.value.set(...j.heart.up); G.uHl.value = j.heart.len / 1000; G.uLung.value.set(...(f ? [1.381, 1.216, 1.046] : [1.44, 1.25, 1.09]));
  }
  const bent = () => { const b = G.uBend.value; return b.x || b.y || b.z || b.w || G.uJaw.value; };
  const angle = (limb, side) => { const b = G.uBend.value; return limb === 1 ? -(side > 0 ? b.x : b.y) : side > 0 ? b.z : b.w; };
  function follow(m, p) { const u = m.userData; if (u.rigid >= 0) return u.rigid; const q = u.limb === 1 ? J.elbow : J.knee, s = (Math.abs(p.x) - q.c.x) * q.d.x + (p.y - q.c.y) * q.d.y + (p.z - q.c.z) * q.d.z, w = clamp(s / (u.limb === 1 ? .09 : .11) + .5, 0, 1); return w * w * (3 - 2 * w); }
  /* where a point of the resting model is right now. A place on something that a story brings along has p.hold: corner points and how much each counts */
  const corner = V3();
  function moved(m, p, inBody) {
    const o = p.clone(), u = m.userData; if (u.own) { if (p.hold) { const a = m.geometry.attributes.position; o.set(0, 0, 0); for (const [i, w] of p.hold) o.addScaledVector(corner.fromBufferAttribute(a, i), w); o.applyMatrix4(m.matrixWorld); return inBody ? roots[state.sex].worldToLocal(o) : o; } return inBody ? o : o.applyMatrix4(roots[state.sex].matrixWorld); } const st = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
    if (u.limb === 4) o.sub(J.jaw.c).applyAxisAngle(X, G.uJaw.value).add(J.jaw.c);
    else if (u.limb) { const s = p.x < 0 ? -1 : 1, q = u.limb === 1 ? J.elbow : J.knee, t = angle(u.limb, s) * follow(m, p); if (t) { o.x *= s; o.sub(q.c).applyAxisAngle(q.a, t).add(q.c); o.x *= s; } }
    else if (u.move === 'breathe') { const L = G.uLung.value; let k = p.y > L.y ? (L.x - p.y) / (L.x - L.y) : (p.y - L.z) / (L.y - L.z); k = clamp(k, 0, 1); k = k * k * (3 - 2 * k) * G.uAir.value; o.y -= .016 * k; o.x *= 1 + .055 * k; o.z *= 1 + .055 * k; }
    else if (u.move === 'beat') { const d = o.clone().sub(G.uHt.value), l = G.uHl.value, h = d.dot(G.uHu.value) / l, q = d.addScaledVector(G.uHu.value, -h * l), lo = 1 - st(.55, 1, h), up = st(.95, 1.2, h) * (1 - st(1.35, 1.75, h)), b = G.uBeat.value; o.addScaledVector(q, -(b.x * lo + b.y * up * .6)).addScaledVector(G.uHu.value, l * b.x * .55 * lo * (1 - h * .6)); }
    if (!m.matrixAutoUpdate) o.applyMatrix4(m.matrix); return inBody ? o : o.applyMatrix4(roots[state.sex].matrixWorld); // a story may shift a part or turn the whole body
  }

  /* ---------- tapping a part ---------- */
  const caster = new THREE.Raycaster(), GLOW = BX.lin('#ffb52e');
  /* everything under a point of the screen, nearest first. Bent limbs are tested by bending the line of sight back: a quarter,
     half, three quarters and all of the way, because the soft parts near a joint follow the movement only partly */
  function under(cx, cy) {
    const r = canvas.getBoundingClientRect(); caster.setFromCamera({ x: (cx - r.left) / r.width * 2 - 1, y: 1 - (cy - r.top) / r.height * 2 }, camera); const all = seen.filter(m => m.visible && m.userData.mat !== 'cornea').concat(player.own());
    if (!bent()) return caster.intersectObjects(all, false);
    let hits = caster.intersectObjects(all, false).filter(h => { const u = h.object.userData; return !u.limb || (u.limb === 4 ? !G.uJaw.value : follow(h.object, h.point) < .125 || !angle(u.limb, h.point.x)); }); const line = caster.ray.clone();
    const back = (limb, s, q, t, f) => {
      if (!t) return; const M = new THREE.Matrix4().makeTranslation(q.c.x, q.c.y, q.c.z).multiply(new THREE.Matrix4().makeRotationAxis(q.a, t * f)).multiply(new THREE.Matrix4().makeTranslation(-q.c.x, -q.c.y, -q.c.z)); if (s < 0) { const S = new THREE.Matrix4().makeScale(-1, 1, 1); M.premultiply(S).multiply(S); }
      caster.ray.copy(line).applyMatrix4(M.invert()); const list = all.filter(m => m.userData.limb === limb && (m.userData.rigid < 0 || m.userData.rigid === f));
      hits = hits.concat(caster.intersectObjects(list, false).filter(h => { if (limb === 4) return true; const w = follow(h.object, h.point); return h.point.x * s > 0 && w >= f - .125 && w < f + .125; })); caster.ray.copy(line);
    };
    for (const s of [1, -1]) for (const f of [.25, .5, .75, 1]) { back(1, s, J.elbow, angle(1, s), f); back(2, s, J.knee, angle(2, s), f); } back(4, 1, J.jaw, G.uJaw.value, 1); return hits.sort((a, b) => a.distance - b.distance);
  }
  function select(id, m, p) {
    for (const q of seen) { const U = q.material.userData.U; U.uHi.value.setRGB(0, 0, 0); if (state.layer === 'skin') U.uSpotC.value.setRGB(0, 0, 0); } marker.visible = false; state.sel = null; player.unlit(); wake();
    if (!id || !showPart(id)) showIntro(); else { state.sel = { id, m, p: p ? Object.assign(p.clone(), { hold: p.hold }) : null, t: performance.now() }; card.zoom.hidden = !p; }
    labels.forEach(l => l.el.classList.toggle('on', !!state.sel && l.id === state.sel.id)); fit();
  }
  function pick(cx, cy) {
    const hits = under(cx, cy), glass = h => glassOf(h.object), glassy = h => glass(h) > 0; let h = hits.find(q => !glass(q) || glass(q) > .3) || hits[0]; if (!h) { select(null); return null; }
    if (glassy(h)) { const s = hits.find(q => !glassy(q)); if (s && s.distance - h.distance < .004) h = s; } // a see-through part gives way to something right behind its surface
    const own = h.object.userData.own, p = (own ? roots[state.sex] : h.object).worldToLocal(h.point.clone()); if (own) { const f = h.face, q = h.object.geometry.attributes.position, c = [f.a, f.b, f.c].map(i => V3().fromBufferAttribute(q, i)), w = THREE.Triangle.getBarycoord(h.object.worldToLocal(h.point.clone()), c[0], c[1], c[2], V3()); if (w) p.hold = [[f.a, w.x], [f.b, w.y], [f.c, w.z]]; }
    select(nameAt(h.object, p), h.object, p); return moved(h.object, p);
  }
  let down = null, tap = { t: -1e4, x: 0, y: 0 };
  canvas.addEventListener('keyup', e => { if (e.key === 'Tab') canvas.classList.add('keys'); }); canvas.addEventListener('blur', () => canvas.classList.remove('keys')); // the frame that shows where the keyboard is
  canvas.addEventListener('pointerdown', e => { canvas.classList.remove('keys'); if (!$('aboutBox').hidden) $('btnAbout').click(); down = e.isPrimary ? { x: e.clientX, y: e.clientY, t: performance.now() } : null; });
  /* turning or zooming by hand stops a flight, and after it Play leaves the view alone. A tap does neither */
  const byHand = () => { fly = null; byPlay = false; }; canvas.addEventListener('wheel', byHand, { passive: true }); canvas.addEventListener('pointermove', e => { if (down ? Math.hypot(e.clientX - down.x, e.clientY - down.y) >= 7 : e.buttons) byHand(); });
  canvas.addEventListener('pointerup', e => { if (down && Math.hypot(e.clientX - down.x, e.clientY - down.y) < 7 && performance.now() - down.t < 600) { const again = e.timeStamp - tap.t < 400 && Math.hypot(e.clientX - tap.x, e.clientY - tap.y) < 25; tap = { t: e.timeStamp, x: e.clientX, y: e.clientY }; if (!again) pick(e.clientX, e.clientY); } down = null; }); // the second tap of a double tap belongs to the first
  canvas.addEventListener('dblclick', () => { const s = state.sel; if (s && s.p) flyTo(moved(s.m, s.p), closer(.6)); });
  canvas.addEventListener('keydown', e => {
    let a = 0, b = 0, z = 1; const k = e.key; if (k === 'ArrowLeft') a = -.14; else if (k === 'ArrowRight') a = .14; else if (k === 'ArrowUp') b = -.1; else if (k === 'ArrowDown') b = .1; else if (k === '+' || k === '=') z = .88; else if (k === '-') z = 1 / .88; else return;
    e.preventDefault(); fly = null; byPlay = false; const s = new THREE.Spherical().setFromVector3(camera.position.clone().sub(controls.target)); s.theta += a; s.phi = clamp(s.phi + b, .1, 3.04); s.radius = clamp(s.radius * z, controls.minDistance, controls.maxDistance); camera.position.copy(controls.target).add(V3().setFromSpherical(s)); wake();
  });

  /* ---------- camera moves; the body stands in the free space beside or above the info card ---------- */
  let fly = null, byPlay = false, W = 0, H = 0; // byPlay: Play moved the camera, and nobody has turned or zoomed since
  const BODY = { at: V3(0, .86, 0), from: V3(.18, .05, 1) }; let shot = null, homeIs = null; // shot: what the running story wants to have in view
  const homeKey = () => VIEW[state.layer].home ? state.layer + state.sex : ''; // the layers with a view of their own start close to the head, all others show the whole body
  function homeOf() { const h = VIEW[state.layer].home, q = h && (h[state.sex] || h); return q ? { at: mm(q.at), from: V3(...(q.from || [.18, .05, 1])), tall: q.tall / 1000, wide: q.wide / 1000 } : { at: BODY.at, from: BODY.from, tall: low ? 1.92 : slim || capLow ? 1.84 : 2.03, wide: 1.04 }; }
  const inView = () => state.story && shot || (VIEW[state.layer].home ? homeOf() : { tall: 2.03, wide: 1.04 }), hasPic = () => state.story ? state.story.steps.some(s => s.pic) : /lungs|digestion/.test(state.layer);
  const HOME = { pos: V3(), target: V3(0, .86, 0) }, free = { x: 0, y: 0, w: 1, h: 1 }, off = { x: 0, y: 0, tx: 0, ty: 0 };
  const distance = (tall, wide) => H / (2 * TAN * Math.min(free.h / tall, free.w / wide)); // how far away the camera must be to show this many metres in the free space
  let capLow = 0, slim = false, low = false, bigPic = false; const view = { x: 0, y: 0, w: 1, h: 1 }, tools = document.querySelector('.tools'); // capLow: how far down the caption reaches while Play is on. slim: phone, low: phone on its side
  /* the space that is free for the body: right of the layer list, left of the info card or above it, and below the caption */
  function aim(home) {
    if (!W || !H) return; const app = $('app'), c = card.box, cap = $('caption'), pic = $('inset'), hint = $('hint'), shows = state.play && !getting && hasPic(), away = pic.hidden && shows; app.classList.toggle('pictured', !!shows); if (away) pic.hidden = false; // its place is kept free, also in the steps that do not show it
    let x = 0, y = slim ? Math.max(64, capLow) : capLow, w = W, h, side = false, ct = c.offsetTop - 8;
    if (slim) { picSize(0, 0); h = (c.offsetHeight ? c.offsetTop : pic.offsetHeight ? pic.offsetTop : H - 66) - 8 - y; }
    else {
      const l = rail.offsetLeft + rail.offsetWidth + 8, y2 = Math.max(56, capLow), fits = (a, b) => Math.max(1, Math.min(b / 2.03, a / 1.04)), cardOn = c.offsetHeight > 0, turn = s => app.classList.toggle('tall', !s);
      /* the two ways to share the space: everything beside the body, or everything below it. Gives back [free width, free height, width of the picture] */
      const beside = () => { turn(true); const top = tools.offsetTop + tools.offsetHeight + 12, q = shows ? picSize(Math.min(900, (bigPic ? .58 : .36) * W), (cardOn ? c.offsetTop - 8 : H - 16) - top, { top: top + 'px' }) : 0; return [Math.min(cardOn ? c.offsetLeft : W, q ? pic.offsetLeft : W) - 8 - l, H - y, q || 1]; };
      const below = () => { turn(false); const r = rail.getBoundingClientRect(), q = !shows ? 0 : cardOn ? picSize(W - c.offsetWidth - 44, H - 56 - r.bottom - 8, { top: 'auto', right: 'auto', left: 'var(--left)', bottom: '56px' }) : picSize(W - l - 16, (bigPic ? .55 : .38) * H, { top: 'auto', bottom: '16px' }); ct = Math.min(cardOn ? c.offsetTop : H, q ? pic.offsetTop : H) - 8; return [W - 8 - l, ct - y2, q || 1]; };
      x = l; if (low) { side = true; picSize(0, 0); w = tools.offsetLeft - 8 - l; h = H - y; } else { const a = beside(), b = below(); side = fits(a[0], a[1]) * a[2] >= fits(b[0], b[1]) * b[2]; if (side) { beside(); [w, h] = a; } else { [w, h] = b; y = y2; } }
    }
    Object.assign(view, { x, y, w: Math.max(80, w), h: Math.max(80, h), side }); if (home) { Object.assign(free, view); const q = homeOf(); HOME.target.copy(q.at); HOME.pos.copy(q.from).normalize().multiplyScalar(distance(q.tall, q.wide)).add(q.at); controls.maxDistance = Math.max(6, HOME.pos.distanceTo(HOME.target) * 1.1); }
    const s = inView(), half = side ? s.wide / 2 * Math.min(free.h / s.tall, free.w / s.wide) : 0, cx = side ? clamp(W / 2, x + half, Math.max(x + half, x + w - half)) : slim ? W / 2 : x + w / 2; off.tx = cx - W / 2; off.ty = y + view.h / 2 - H / 2; if (calm) { off.x = off.tx; off.y = off.ty; lens(); }
    app.classList.toggle('tall', !slim && !side); { const free = tools.offsetLeft - 8 - x, cw = Math.min(free, clamp(.42 * W, 480, 760)); cap.style.left = slim || low ? '' : clamp(cx, x + cw / 2, x + free - cw / 2) + 'px'; cap.style.maxWidth = slim || low ? '' : cw + 'px'; tight(); } hint.style.left = cx + 'px'; hint.style.bottom = slim || side ? '' : H - ct + 'px'; if (away) pic.hidden = true; wake();
  }
  /* The "Zoom in" picture is as big as the screen allows, and a tap makes it bigger still. It has one size for all steps, so that nothing jumps.
     most: its largest width, room: the height there is, at: its place. 0 for a phone: there style.css sets the size. Gives back the width, or 0 if there is no room for it */
  function picSize(most, room, at) {
    const pic = $('inset'), s = pic.style, T = $('insetTitle'), P = $('insetText'), steps = state.story ? state.story.steps.filter(q => q.pic).map(q => q.pic) : [], now = [T.textContent, P.textContent];
    s.minHeight = s.width = s.top = s.right = s.bottom = s.left = s.visibility = ''; s.setProperty('--z', 1); pic.classList.toggle('big', bigPic && !low); if (!pic.offsetHeight) return 0; if (at) Object.assign(s, at);
    const tallest = () => { let h = steps.length ? 0 : pic.offsetHeight; for (const p of steps) { T.textContent = p.title; P.textContent = p.text || ''; h = Math.max(h, pic.offsetHeight); } return h; }; let w = most, h = 0;
    for (let i = 0; i < 5; i++) { if (w) { s.width = Math.round(w) + 'px'; s.setProperty('--z', clamp(w / 330, 1, 1.7).toFixed(2)); } h = tallest(); if (!w || h <= room) break; w -= Math.max(2, (h - room) * 1.2); if (w < 240) break; }
    if (steps.length) { [T.textContent, P.textContent] = now; s.minHeight = h + 'px'; } if (w && w < 240) { s.visibility = 'hidden'; s.minHeight = ''; return 0; }
    const q = clamp(Math.ceil(ic.clientWidth * Math.min(window.devicePixelRatio || 1, 3) / 58) / 10, 1, 3); if (ic.width !== Math.round(580 * q)) { ic.width = Math.round(580 * q); ic.height = Math.round(330 * q); } return w || pic.offsetWidth; // as many dots as the screen can show
  }
  $('inset').onclick = () => { if (low) return; bigPic = !bigPic; $('btnBigger').setAttribute('aria-expanded', bigPic ? 'true' : 'false'); $('biggerIcon').setAttribute('d', bigPic ? 'M20 10h-6V4M14 10l7-7M4 14h6v6M10 14l-7 7' : 'M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7'); fit(); };
  const lens = () => camera.setViewOffset(W, H, -off.x, -off.y, W, H);
  function flyView(target, dir, dist, ms) { if (calm || state.freeze !== null) { controls.target.copy(target); camera.position.copy(target).add(dir.clone().normalize().multiplyScalar(dist)); wake(); return; } fly = { t: performance.now(), ms: ms || 900, t0: controls.target.clone(), t1: target.clone(), v0: camera.position.clone().sub(controls.target), v1: dir.clone().normalize().multiplyScalar(dist) }; }
  const closer = d => Math.min(d, camera.position.distanceTo(controls.target) * .6), flyTo = (p, dist) => { byPlay = false; flyView(p, camera.position.clone().sub(controls.target), dist, 650); }, goHome = () => { byPlay = false; const v = HOME.pos.clone().sub(HOME.target); flyView(HOME.target, v, v.length(), 700); };
  /* the card and the labels change the free space. What was in view before, the whole body or what Play shows, is fitted into the new space */
  const toward = () => fly ? fly.v1.clone() : camera.position.clone().sub(controls.target), aimedAt = () => (fly ? fly.t1 : controls.target).clone();
  const whole = () => { const h = HOME.pos.distanceTo(HOME.target); return Math.abs(toward().length() - h) < .03 * h && aimedAt().distanceTo(HOME.target) < .02; }; // nobody has zoomed in or moved the body aside
  const reach = (p, dist) => { const v = toward(); if (Math.abs(v.length() - dist) > .004 * dist) flyView(p, v, dist, 450); };
  const framed = () => byPlay && state.play && (state.story ? shot && [shot.tall, shot.wide] : { lungs: [.74, .56], digestion: [.84, .56] }[state.layer]) || whole(); // what is in view: height and width in metres, true for the whole body, or false
  function fit(was = framed()) {
    if (!W) return; aim(true); if (was.length) reach(aimedAt(), distance(was[0], was[1])); else if (was) reach(HOME.target, HOME.pos.distanceTo(HOME.target));
  }
  /* the box of the caption is no wider than its words, so it hides as little as possible */
  function tight() { const cap = $('caption'); cap.style.width = ''; if (!cap.offsetHeight) return; const r = document.createRange(); r.selectNodeContents(cap); cap.style.width = Math.ceil(r.getBoundingClientRect().width) + 2 * parseFloat(getComputedStyle(cap).paddingLeft) + 5 + 'px'; }
  /* how much room the longest caption of this layer takes */
  function measure() { const cap = $('caption'), now = cap.textContent; capLow = 0; if (!state.play || low) return; cap.style.width = ''; for (const t of captions()) { cap.textContent = t; capLow = Math.max(capLow, cap.offsetTop + cap.offsetHeight + 8); } cap.textContent = now; }
  $('btnReset').onclick = () => { if (state.story && shot) { byPlay = true; atStep(lastCap, true); } else goHome(); }; card.zoom.onclick = () => { const s = state.sel; if (s && s.p) flyTo(moved(s.m, s.p), closer(.55)); };

  /* ---------- labels: places come from labels.js, for the front, the body's left side, the back and its right side ---------- */
  let labels = [], quarter = 0, bySteps = false; const lines = $('lines'), box = $('labels'), SVG = 'http://www.w3.org/2000/svg';
  function clearLabels() { labels.forEach(l => { l.el.remove(); l.path.remove(); l.dot.remove(); }); labels = []; }
  const placesOf = id => (LABELS[state.sex] && LABELS[state.sex][state.layer] || {})[id];
  const placeOf = a => { if (/^own\//.test(a[3])) { const m = player.part(a[3].slice(4)); if (m) return { m, p: Object.assign(V3(), { hold: [[a[0], 1 - a[2]], [a[1], a[2]]] }) }; } const m = seen.find(q => q.userData.part === a[3] || q.userData.file + '/' + q.userData.part === a[3]) || seen.find(q => nameAt(q) === a[3]) || seen[0]; return { m, p: V3(a[0] / 1000, a[1] / 1000, a[2] / 1000) }; };
  function buildLabels() {
    clearLabels(); $('app').classList.toggle('labelled', state.labels); if (!state.labels || !ready(state.sex, state.layer)) return; const L = LABELS[state.sex] || {}, own = state.story && L[state.layer + '/' + state.story.id], all = own || L[state.layer] || {}; bySteps = !!own;
    for (const id in all) { const t = text(state.layer, id); if (!t) continue; const el = document.createElement('div'); el.className = 'lab' + (state.sel && state.sel.id === id ? ' on' : ''); el.textContent = t[0]; box.appendChild(el); const path = document.createElementNS(SVG, 'path'), dot = document.createElementNS(SVG, 'circle'); dot.setAttribute('r', '3'); lines.append(path, dot); const l = { id, el, path, dot, w: el.offsetWidth, h: el.offsetHeight, all: all[id] }; el.onclick = () => select(id, l.m, l.p); labels.push(l); }
    quarter = -1; wake();
  }
  /* inside an animation every step has its own places, because every step has its own view. Seen from quite another side the names turn pale */
  function chooseStep(k) {
    quarter = 10 + k; const right = V3(1, 0, 0).applyQuaternion(camera.quaternion), n = { l: 0, r: 0 }; for (const l of labels) { const a = l.all[k]; l.none = !a; if (!a) continue; const o = placeOf(a); l.m = o.m; l.p = o.p; l.sx = moved(o.m, o.p).sub(controls.target).dot(right); l.col = l.sx < 0 ? 'l' : 'r'; n[l.col]++; }
    for (const l of labels.filter(l => !l.none).sort((a, b) => Math.abs(a.sx) - Math.abs(b.sx))) { const more = n.l > n.r ? 'l' : 'r', less = more === 'l' ? 'r' : 'l'; if (n[more] - n[less] < 2) break; if (l.col === more) { l.col = less; n[more]--; n[less]++; } }
  }
  /* choose a place and a column for every label when the body is seen from another side */
  function chooseSides(q) {
    quarter = q; const count = { l: 0, r: 0 }, both = [], close = VIEW[state.layer].home, right = V3(1000, 0, 0).applyQuaternion(camera.quaternion), across = a => close ? V3(a[0] / 1000, a[1] / 1000, a[2] / 1000).sub(controls.target).dot(right) : q === 0 ? a[0] : q === 1 ? -a[2] : q === 2 ? -a[0] : a[2], put = (l, a) => { const o = placeOf(a); l.m = o.m; l.p = o.p; l.sx = across(a); l.col = l.sx < 0 ? 'l' : 'r'; count[l.col]++; };
    for (const l of labels) { const c = l.all[q].length ? l.all[q] : l.all[l.all[5]]; l.far = c !== l.all[q]; l.none = !c || !c.length; if (l.none) continue; if (c.length === 1) put(l, c[0]); else both.push([l, c]); }
    both.sort((a, b) => b[1][0][1] - a[1][0][1]).forEach(([l, c]) => { const right = across(c[0]) >= across(c[1]) ? 0 : 1; put(l, c[count.r <= count.l ? right : 1 - right]); });
    for (const l of labels.filter(l => !l.none).sort((a, b) => Math.abs(a.sx) - Math.abs(b.sx))) { const more = count.l > count.r ? 'l' : 'r', less = more === 'l' ? 'r' : 'l'; if (Math.abs(l.sx) > (close ? 12 : 45) || count[more] - count[less] < 2) break; if (l.col === more) { l.col = less; count[more]--; count[less]++; } } // parts near the middle fill up the emptier column
  }
  const hideHint = () => { $('hint').style.opacity = '0'; };
  $('btnLabels').onclick = () => { hideHint(); state.labels = !state.labels; $('btnLabels').setAttribute('aria-pressed', state.labels ? 'true' : 'false'); buildLabels(); fit(); };
  const v1 = V3(), v2 = V3();
  /* where a small part is on the screen, so that a name never hides what it names. Null: the part is big, or has moved away from where its shape says it is */
  function boxOf(l) {
    const g = l.m.geometry, r = [1e9, 1e9, -1e9, -1e9]; if (l.m.userData.own) return null; if (!g.boundingBox) g.computeBoundingBox(); const b = g.boundingBox;
    for (let i = 0; i < 8; i++) { v2.set(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z).applyMatrix4(l.m.matrixWorld).project(camera); const x = (v2.x + 1) / 2 * W, y = (1 - v2.y) / 2 * H; r[0] = Math.min(r[0], x); r[1] = Math.min(r[1], y); r[2] = Math.max(r[2], x); r[3] = Math.max(r[3], y); }
    return r[2] - r[0] < 260 && r[3] - r[1] < 130 && l.x > r[0] && l.x < r[2] && l.y > r[1] && l.y < r[3] ? r : null;
  }
  function layoutLabels() {
    if (!labels.length) return; const az = Math.atan2(camera.position.x - controls.target.x, camera.position.z - controls.target.z), turned = k => { const d = Math.abs(az - k * Math.PI / 2) % TAU; return Math.min(d, TAU - d); };
    if (bySteps) { const k = Math.max(0, lastCap || 0), away = !!(shot && shot.from && !fly && shot.from.angleTo(camera.position.clone().sub(controls.target)) > .9); if (quarter !== 10 + k) chooseStep(k); for (const l of labels) l.far = away; }
    else if (quarter < 0 || turned(quarter) > .92) chooseSides([0, 1, 2, 3].reduce((a, b) => turned(b) < turned(a) ? b : a));
    const px = v => (v.x + 1) / 2 * W, cx = px(v1.set(0, controls.target.y, 0).project(camera)), side = v2.set(1, 0, 0).applyQuaternion(camera.quaternion).multiplyScalar(VIEW[state.layer].home ? homeOf().wide * .5 : .3), half = Math.max(slim ? 44 : 60, Math.abs(px(v1.set(0, controls.target.y, 0).add(side).project(camera)) - cx));
    const tall = low ? 18 : Math.max(24, labels[0].h), gap = tall + 1, pic = $('inset'), pt = pic.offsetHeight ? pic.offsetTop - 14 : 1e5, pb = pic.offsetTop + pic.offsetHeight + 14, top = slim ? view.y + 12 : low ? 14 : Math.max(76, capLow + 14), bot = slim ? view.y + view.h - 6 : low ? H - 12 : view.side ? H - 60 : view.y + view.h - 10, cols = { l: [], r: [] }, tl = tools.offsetLeft - 8, tb = tools.offsetTop + tools.offsetHeight + 4 + tall / 2;
    for (const l of labels) { if (l.none || !l.m.visible || (state.story && (glassOf(l.m) && glassOf(l.m) < .3 || l.far && !bySteps))) { l.hide = true; continue; } v1.copy(moved(l.m, l.p)).project(camera); l.x = px(v1); l.y = (1 - v1.y) / 2 * H; l.hide = (low && (l.far || (state.sel && state.sel.id !== l.id))) || v1.z > 1 || l.x < -4 || l.x > W + 4 || l.y < 0 || l.y > H; if (l.hide) continue; l.side = Math.abs(l.x - cx) > half * .4 ? l.x >= cx ? 'r' : 'l' : l.col; cols[l.side].push(l); }
    /* no room for all of them (small phone, or the card of a part is open): first the pale ones go, then all but the chosen one */
    const room = Math.max(1, Math.floor((bot - top) / gap) + 1), full = () => Math.max(cols.l.length, cols.r.length) > room, mine = l => state.sel && state.sel.id === l.id, keep = f => { for (const k of ['l', 'r']) cols[k] = cols[k].filter(l => { l.hide = !f(l); return !l.hide; }); };
    if (full()) keep(l => !l.far || mine(l)); if (full() && state.sel) keep(mine); if (full()) for (const k of ['l', 'r']) cols[k].splice(room).forEach(l => { l.hide = true; });
    if (bySteps) for (const k of ['l', 'r']) for (const l of cols[k]) { const x = clamp(k === 'r' ? Math.max(l.x + 24, cx + half) : Math.min(l.x - 24, cx - half) - l.w, slim ? 8 : view.x, view.x + view.w - l.w); const b = boxOf(l); l.over = l.x > x - 8 && l.x < x + l.w + 8 || !!(b && b[0] < x + l.w && b[2] > x); l.lift = Math.max(tall + 4, b ? l.y - b[1] + tall / 2 + 2 : 0); } // no room beside it: the name goes above its place, or above the whole part
    for (const k of ['l', 'r']) {
      const up = l => l.y - (l.over ? l.lift : 0), a = cols[k].sort((p, q) => up(p) - up(q)), n = a.length, end = k === 'l' && !slim && !view.side ? Math.min(bot, pt) : bot; let t = top; if (k === 'r' && n && cx + half + Math.max(...a.map(l => l.w)) > tl && tb + (n - 1) * gap < end) t = Math.max(t, tb); // the right column starts under the buttons if it does not fit beside them
      for (let i = 0; i < n; i++) { a[i].ly = Math.max(up(a[i]), t); if (i && a[i].ly < a[i - 1].ly + gap) a[i].ly = a[i - 1].ly + gap; } for (let i = n - 1; i >= 0; i--) { a[i].ly = Math.min(a[i].ly, end - (n - 1 - i) * gap); if (i < n - 1) a[i].ly = Math.min(a[i].ly, a[i + 1].ly - gap); }
    }
    const cap = $('caption'), below = low && !card.box.offsetHeight ? Math.max(tb, cap.hidden ? 0 : cap.offsetTop + cap.offsetHeight + 14) : low ? 1e5 : 0; // phone on its side: from here down the right-hand names may use the whole width
    for (const k of ['l', 'r']) for (const l of cols[k]) { const r = l.side === 'r', edge = Math.min(r && l.ly < tb ? tl : W - 8, view.side && l.ly > pt && l.ly < pb ? Math.max(view.x + view.w, pic.offsetLeft - 8) : W, view.side && (low ? l.ly < below : l.ly > card.box.offsetTop - 14) ? view.x + view.w : W); l.lx = clamp(r ? Math.max(l.x + 24, cx + half) : Math.min(l.x - 24, cx - half) - l.w, slim ? 8 : view.x, edge - l.w); }
    for (const a of cols.l) for (const b of cols.r) if (!a.hide && !b.hide && Math.abs(a.ly - b.ly) < tall && a.lx + a.w > b.lx - 2) (mine(a) ? b : mine(b) ? a : labels.indexOf(a) > labels.indexOf(b) ? a : b).hide = true; // two long names side by side on a narrow screen
    for (const l of labels) { const v = l.hide ? 'hidden' : 'visible'; l.el.style.visibility = l.path.style.visibility = l.dot.style.visibility = v; if (l.hide) continue; const r = l.side === 'r', x = l.lx;
      l.el.style.transform = 'translate(' + x.toFixed(1) + 'px,' + (l.ly - tall / 2).toFixed(1) + 'px)'; l.path.setAttribute('d', 'M' + l.x.toFixed(1) + ',' + l.y.toFixed(1) + ' L' + (l.over && l.x > x && l.x < x + l.w ? l.x.toFixed(1) + ',' + (l.ly + (l.y > l.ly ? tall : -tall) / 2).toFixed(1) : (r ? x : x + l.w).toFixed(1) + ',' + l.ly.toFixed(1))); l.dot.setAttribute('cx', l.x.toFixed(1)); l.dot.setAttribute('cy', l.y.toFixed(1)); l.el.classList.toggle('dim', l.far); l.path.style.opacity = l.dot.style.opacity = l.far ? .3 : 1; }
  }

  /* ---------- Play ---------- */
  let clock = 0, lastCap = null, flowA = 0, flowV = 0; const C = BX.lin, ease = x => .5 - .5 * Math.cos(Math.PI * clamp(x, 0, 1)), bump = (x, c, w) => Math.exp(-Math.pow((x - c) / w, 2));
  const each = (re, fn) => { for (const m of seen) if (re.test(m.userData.part) && !(state.layer === 'muscles' && isBone(m))) fn(m.material.userData.U, m); };
  function rest() {
    G.uBend.value.set(0, 0, 0, 0); G.uJaw.value = 0; G.uBeat.value.set(0, 0); G.uAir.value = 0; G.uWaveA.value = 0; G.uFront.value = -99; sparks.forEach(s => { s.visible = false; });
    for (const id in files) for (const m of files[id].meshes) { const U = m.material.userData.U; U.uAct.value = 0; U.uGo.value = 0; U.uLump.value = 0; U.uBul.value.z = 0; U.uOne.value = 0; U.uSide.value = 0; U.uCut.value = -9; U.uSpotC.value.setRGB(0, 0, 0); }
  }
  /* the animations of a layer: the one built in here, and those from the files in stories */
  let playNo = 0, getting = false, kept = null; // getting: the files of a story are on their way
  const plays = () => { const own = BX.stories.filter(s => s.layer === state.layer); return (layerNow().anim && !own.some(s => s.replaces) ? [{ id: '', name: WORDS.playNames[state.layer] }] : []).concat(own); }, captions = () => state.story ? state.story.steps.map(s => s.say) : WORDS.play[state.layer] || [];
  const player = BX.player({ state, files, roots, G, MOVES, rest, moved: (m, p) => moved(m, p, true), sprite: () => sprite(SPARK, 12), picture: ic, wipe: () => wipe(), ink: () => css('--ink') });
  /* back to the layer as it was before the story */
  function leave() { if (!state.story) return; player.end(); if (kept) kept.forEach(f => f()); kept = null; state.story = shot = null; delete document.body.dataset.story; if (state.labels) buildLabels(); }
  async function playStory(S, still, no) {
    const sex = state.sex, more = S.files.filter(f => f !== 'scan' || sex === 'm'), box = $('loading'), cap = $('caption');
    if (!more.every(f => files[sex + '-' + f])) {
      getting = true; box.className = 'loading'; box.hidden = false; $('loadText').textContent = 'Getting it ready…'; $('loadBar').style.width = '0%';
      try { await ensureFiles(sex, more, p => { if (no === playNo) $('loadBar').style.width = Math.round(p * 100) + '%'; }); } catch (e) { console.error(e); if (no === playNo) { setPlay(false); box.className = 'loading bad'; $('loadText').textContent = 'Could not load this animation. Check your connection and try again.'; setTimeout(() => { if (no + 1 === playNo) box.hidden = true; }, 5000); } return; }
      if (no !== playNo) return; box.hidden = true; getting = false;
    }
    if (state.sel) select(null); const old = seen, V = VIEW[S.layer], all = [...new Set([...filesOf(sex, S.layer).filter(f => V.files.includes(f)), ...more])].map(f => files[sex + '-' + f]), added = all.filter(L => !L.group.visible); for (const L of added) { L.group.visible = true; for (const m of L.meshes) { m.visible = true; BX.glass(m.material, 0); } }
    seen = all.flatMap(L => L.meshes); kept = [() => { seen = old; }, () => added.forEach(L => { L.group.visible = false; })]; state.story = S; const skin = files[sex + '-skin']; player.begin(S, seen, V.ghost && skin && skin.ghost ? skin.ghost.children : []);
    clock = 0; lastCap = null; shot = null; byPlay = !still; cap.hidden = false; cap.textContent = S.steps[0].say; capLow = 0; if (state.labels) buildLabels(); aim(true); measure(); aim(true); wake();
  }
  /* a new step of a story: its small picture and its view */
  function atStep(k, again) {
    const S = state.story, p = S.steps[k].pic, pic = $('inset'); pic.hidden = !p; if (p) { $('insetTitle').textContent = p.title; $('insetText').textContent = p.text || ''; }
    let j = k; while (j >= 0 && !S.steps[j].cam) j--; if (j < 0 || !byPlay || (j < k && !again && state.freeze === null)) return; const c = player.cam(j); if (!c) return; if (!c.from) c.from = toward(); shot = c; aim(true); flyView(c.at, c.from, distance(c.tall, c.wide), 1200);
  }
  /* the list of animations under the Play button */
  const list = $('playMenu');
  function menu(open) {
    list.hidden = !open; $('btnPlay').setAttribute('aria-expanded', open ? 'true' : 'false'); if (!open) return; list.textContent = ''; for (const s of plays()) { const b = document.createElement('button'); b.className = 'pick'; b.setAttribute('role', 'menuitem'); b.innerHTML = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4l13 8-13 8z"/></svg><span></span>'; b.querySelector('span').textContent = s.name; b.onclick = () => { if (s.sound) Sound.wake(); setPlay(true, false, s.id); $('btnPlay').focus({ preventScroll: true }); }; list.appendChild(b); }
    list.style.top = tools.offsetTop + $('btnPlay').offsetTop + $('btnPlay').offsetHeight + 6 + 'px'; list.style.right = W - tools.offsetLeft - tools.offsetWidth + 'px'; list.style.maxHeight = H - list.offsetTop - 12 + 'px'; hideHint(); list.firstChild.focus({ preventScroll: true });
  }
  document.addEventListener('pointerdown', e => { if (!list.hidden && !list.contains(e.target) && !$('btnPlay').contains(e.target)) menu(false); if (state.story && state.story.sound && Sound.on) Sound.wake(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !list.hidden) { menu(false); $('btnPlay').focus(); } });
  const soundButton = () => { const b = $('btnSound'), S = state.play && plays().find(s => s === state.story || s.id === wanted), hid = b.hidden; b.hidden = !(S && S.sound); b.setAttribute('aria-pressed', Sound.on ? 'true' : 'false'); $('soundWaves').style.display = Sound.on ? '' : 'none'; $('soundOff').style.display = Sound.on ? 'none' : ''; if (hid !== b.hidden) wake(); };
  $('btnSound').onclick = () => { Sound.on = !Sound.on; if (Sound.on) Sound.wake(); else Sound.stop(); soundButton(); };
  let wanted = null; // the animation that was asked for last
  function setPlay(on, still, id) {
    const choice = on ? plays().find(s => s.id === id) || plays()[0] : null; if (on && !choice) return; const no = ++playNo, by = byPlay && !!state.story; menu(false); leave(); getting = false; wanted = on ? choice.id : null; if (on || state.play) $('loading').hidden = true;
    const cap = $('caption'), pic = $('inset'), L = state.layer; state.play = on; $('app').classList.toggle('playing', on); $('btnPlay').setAttribute('aria-pressed', on ? 'true' : 'false'); $('btnPlay').setAttribute('aria-label', on ? 'Pause' : 'Play'); $('playText').textContent = on ? 'Pause' : 'Play'; $('playIcon').setAttribute('d', on ? 'M6 4h4v16H6zM14 4h4v16h-4z' : 'M7 4l13 8-13 8z');
    soundButton(); rest(); wake(); capLow = 0; cap.hidden = !on || !!choice.steps; pic.hidden = !on || !!choice.steps || (L !== 'lungs' && L !== 'digestion'); const v = camera.position.clone().sub(controls.target), d = v.length(), a = Math.atan2(v.x, v.z), h0 = HOME.pos.distanceTo(HOME.target), all = whole(); aim(true);
    if (!on) { if (by) goHome(); else if (all) reach(HOME.target, HOME.pos.distanceTo(HOME.target)); return; } hideHint(); if (choice.steps) return playStory(choice, still, no);
    clock = 0; lastCap = null; cap.textContent = WORDS.play[L][0]; measure(); aim(true);
    if (!still) { // turn or move the body so that everything the caption tells about can be seen
      const lower = state.sex === 'f' ? -.05 : 0, h = HOME.pos.distanceTo(HOME.target), far = d > h0 * .85, turn = Math.abs(a) < .5 && { muscles: .9, bones: .9, nerves: 1 }[L], dir = turn ? V3(Math.sin(turn), v.y / d, Math.cos(turn)) : v;
      if (L === 'lungs' && d > 1.8) flyView(V3(0, 1.33 + lower, 0), v, distance(.74, .56)); else if (L === 'digestion' && d > 1.8) flyView(V3(0, 1.21 + lower, 0), v, distance(.84, .56)); else if (far) flyView(HOME.target, dir, h); else if (turn) flyView(controls.target.clone(), dir, clamp(d, 1.2, h)); if (fly) byPlay = true;
    }
    if (L === 'lungs') { $('insetTitle').textContent = 'Zoom in: tiny air sacs'; $('insetText').innerHTML = '<b style="color:#3f8fe0">Oxygen</b> goes from the air into the blood. <b style="color:#8a8f98">Carbon dioxide</b> goes the other way.'; each(/^(nasal|throat|larynx|trachea|bronchi|airways)$/, U => { U.uGo.value = 1; U.uWide.value = 10; U.uLump.value = .0012; }); }
    if (L === 'digestion') { $('insetTitle').textContent = 'Zoom in: food becomes energy'; $('insetText').textContent = 'Tiny finger-shaped bumps in the small intestine pass goodness from food into the blood.'; each(/^(tongue|throat|esophagus|stomach|smallint|largeint|rectum|anus)$/, U => { U.uGo.value = 1; U.uLump.value = .0045; }); }
    if (L === 'blood') each(/./, U => { U.uGo.value = 2; }); G.uHead.value = 1;
  }
  $('btnPlay').onclick = () => { if (state.play) return setPlay(false); const l = plays(); if (l.length > 1) return menu(list.hidden); if (l[0].sound) Sound.wake(); setPlay(true); };
  const way = (name, u) => { const P = MOVES[state.sex].W[name].p, n = P.length / 4 - 1, s = clamp(u, 0, 1) * n, i = Math.min(n - 1, Math.floor(s)), f = s - i, q = k => P[i * 4 + k] + (P[i * 4 + 4 + k] - P[i * 4 + k]) * f; return { p: V3(q(0) / 1000, q(1) / 1000, q(2) / 1000), f: q(3) }; };
  function spark(i, name, u, color, size) { const s = sparks[i]; s.visible = u > .001 && u < .999; if (s.visible) { s.position.copy(way(name, u).p); s.material.color.copy(color); s.scale.setScalar(size); } }
  const trail = (from, name, u, color, size, n, step) => { for (let i = 0; i < n; i++) spark(from + i, name, u - i * step, color, size * (1 - i / (n + 2))); };
  /* one moment of the animation, t seconds after Play. Gives back the number of the caption */
  function animate(t, dt) {
    const L = state.layer;
    if (L === 'muscles') {
      const T = t % 10, k = Math.floor(T / 2.5), u = T % 2.5 / 2.5, right = Math.floor(t / 10) % 2, el = k === 0 ? ease(u) : k === 1 ? 1 - ease(u) : 0, kn = k === 2 ? ease(u) : k === 3 ? 1 - ease(u) : 0, work = Math.sin(Math.PI * u);
      G.uBend.value.set(el * 1.85, el * 1.85, right ? 0 : kn * 1.5, right ? kn * 1.5 : 0);
      ['biceps', 'triceps', 'hams', 'quads'].forEach((p, i) => each(new RegExp('^' + p + '$'), (U, m) => { const b = m.geometry.boundingBox, on = i === k ? work : 0, swell = Math.max(on * .6, i === 0 ? el : i === 2 ? kn : 0); U.uAct.value = .9 * on; U.uOne.value = i < 2 ? 0 : right ? -1 : 1; U.uBul.value.set(b.min.y, b.max.y, swell * (i < 2 ? .005 : .004)); })); return k;
    }
    if (L === 'bones') { const T = t % 9, k = Math.floor(T / 3), u = T % 3 / 3, w = Math.sin(Math.PI * u); G.uJaw.value = k === 0 ? .3 * Math.abs(Math.sin(u * Math.PI * 3)) : 0; G.uBend.value.set(k === 1 ? w * 1.85 : 0, k === 1 ? w * 1.85 : 0, k === 2 ? w * 1.45 : 0, 0); return k; }
    if (L === 'blood') {
      const p = t * 1.2 % 1, st = (a, b) => { const x = clamp((p - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }; G.uBeat.value.set(.1 * st(.14, .28) * (1 - st(.4, .62)), .1 * st(0, .08) * (1 - st(.12, .24))); // the upper chambers squeeze first, then the lower ones
      flowA += dt * (.55 + 2.6 * bump(p, .27, .1)); flowV += dt * (.75 + .25 * bump(p, .5, .2)); G.uPhase.value.set(flowA % 1, flowV % 1); G.uGlow.value.copy(C('#ff9a80')); G.uGlowV.value.copy(C('#8cc2ff')); G.uGain.value = .12; G.uDye.value = .75; return 0;
    }
    if (L === 'lungs') {
      const T = t % 5 / 5, inn = T < .5, b = T < .45 ? ease(T / .45) : T < .5 ? 1 : T < .95 ? 1 - ease((T - .5) / .45) : 0, s = inn ? T / .45 : 1 - (T - .5) / .45; G.uAir.value = b;
      G.uWay.value = inn ? 1 : -1; G.uHead.value = .35; G.uFront.value = s * 56 - 3; G.uGlow.value.copy(C(inn ? '#2fa8ff' : '#9080dc')); G.uGain.value = .25; G.uDye.value = .8; const col = C(inn ? '#1e9bff' : '#8677d4'), W4 = ['airL', 'airR', 'airLU', 'airRU'];
      for (let j = 0; j < 12; j++) spark(j, W4[j % 4], (inn ? s : 1 - s) * 1.3 - Math.floor(j / 4) * .12 < 0 ? 0 : inn ? s * 1.3 - Math.floor(j / 4) * .12 : 1 - ((1 - s) * 1.3 - Math.floor(j / 4) * .12), col, .02); $('inset').hidden = false; drawAir(dt, T); return inn ? 0 : 1;
    }
    if (L === 'digestion') {
      const T = t % 24, k = Math.floor(T / 4), u = T % 4 / 4, S = [[0, 10], [10, 16], [16, 44], [44, 44], [44, 56], [56, 60.6]][k]; G.uHead.value = 1; G.uWay.value = 1; G.uGlow.value.copy(C(k > 3 ? '#8f5f30' : '#ffc21f')); G.uGain.value = k > 3 ? .02 : k === 3 ? .1 : .3; G.uDye.value = k === 3 ? .35 : .85;
      G.uFront.value = k === 1 ? 13 + 2.6 * Math.sin(u * TAU * 2) : S[0] + (S[1] - S[0]) * u; each(/^stomach$/, U => { U.uWide.value = k === 1 ? 2.9 : 1.5; }); G.uWaveA.value = k === 1 ? .005 * Math.sin(Math.PI * u) : 0; G.uWave.value = t * 5;
      each(/^(liver|pancreas|gallbladder)$/, U => { U.uAct.value = k === 1 || k === 2 ? .12 + .12 * Math.sin(t * 4) : 0; }); $('inset').hidden = k > 3; if (k < 4) drawFood(dt, k); return k; // the small picture is about the small intestine and about using the goodness
    }
    if (L === 'nerves') {
      const T = t % 9, k = Math.floor(T / 3), u = clamp(T % 3 / 2.6, 0, 1), blue = C('#10b4f0'), green = C('#1fc45a'), name = ['hand', 'foot', 'eyeL'][k], f = way(name, u).f; sparks.forEach(s => { s.visible = false; });
      each(/^(cord|armnerves|legnerves)$/, (U, m) => { U.uGo.value = k < 2 && (m.userData.part === 'cord' || (k === 0) === (m.userData.part === 'armnerves')) ? 1 : 0; U.uSide.value = 1; U.uWide.value = 3.6; U.uLump.value = .0012; U.uCut.value = m.userData.part === 'cord' && k === 0 ? (state.sex === 'f' ? 1.375 : 1.435) : -9; });
      G.uWay.value = k ? -1 : 1; G.uHead.value = .35; G.uFront.value = f > .05 ? f : -99; G.uGlow.value.copy(k === 1 ? green : blue); G.uGain.value = .35; G.uDye.value = 1;
      const spot = k === 2 ? V3(0, way('eyeL', 1).p.y, way('eyeL', 1).p.z) : way(name, k ? 1 : 0).p, glow = k === 0 ? 1 - u * 4 : (u - .85) * 6.6; each(/^brain/, U => { U.uSpot.value.set(spot.x, spot.y, spot.z, k === 2 ? .03 : .024); U.uSpotC.value.copy(k === 1 ? green : blue).multiplyScalar(1.3 * clamp(glow, 0, 1)); U.uAct.value = .12 * clamp(glow, 0, 1); });
      const col = k === 1 ? green : blue; if (k < 2) trail(0, name, u, col, .034, 7, .018); else { trail(0, 'eyeL', u, col, .02, 6, .03); trail(6, 'eyeR', u, col, .02, 6, .03); } return k;
    }
    return -1;
  }

  /* ---------- the two small moving pictures ---------- */
  const ix = ic.getContext('2d'), wipe = () => { const q = ic.width / 580; ix.setTransform(q, 0, 0, q, 0, 0); ix.clearRect(0, 0, 580, 330); }, css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim() || '#222', rnd = (() => { let s = 3; return () => { s = s * 16807 % 2147483647; return s / 2147483647; }; })();
  const o2 = Array.from({ length: 14 }, () => ({ t: rnd() })), co2 = Array.from({ length: 10 }, () => ({ t: rnd() })), cells = Array.from({ length: 9 }, (_, i) => ({ u: i / 9, load: 0 })), bits = Array.from({ length: 18 }, () => ({ t: rnd(), x: rnd() }));
  const dot = (c, x, y, r) => { ix.fillStyle = c; ix.beginPath(); ix.arc(x, y, r, 0, TAU); ix.fill(); }, word = (s, x, y, size, c, al) => { ix.fillStyle = c; ix.font = 'bold ' + size + 'px "Baloo 2",sans-serif'; ix.textAlign = al || 'left'; ix.fillText(s, x, y); };
  function drawAir(dt, T) {
    const w = 580, h = 330, ink = css('--ink'), k = dt * 60, inn = T < .5; wipe(); ix.textBaseline = 'middle';
    const swell = inn ? Math.sin(Math.PI * Math.min(T / .45, 1) / 2) : Math.cos(Math.PI * Math.min((T - .5) / .45, 1) / 2), cx = w * .5, cy = h * .42, R = 88 + 10 * swell;
    ix.fillStyle = 'rgba(241,160,168,.35)'; ix.strokeStyle = '#e07f8c'; ix.lineWidth = 5; ix.fillRect(cx - 16, 0, 32, cy - R + 10); ix.beginPath(); ix.moveTo(cx - 16, 0); ix.lineTo(cx - 16, cy - R + 10); ix.moveTo(cx + 16, 0); ix.lineTo(cx + 16, cy - R + 10); ix.stroke(); ix.beginPath(); ix.arc(cx, cy, R, 0, TAU); ix.fill(); ix.stroke();
    const capY = cy + R - 6, gr = ix.createLinearGradient(40, 0, w - 40, 0); ix.lineCap = 'round'; [[0, '#5d72c9'], [.45, '#9a5aa8'], [.6, '#d23a3a'], [1, '#d23a3a']].forEach(s => gr.addColorStop(s[0], s[1])); ix.strokeStyle = gr; ix.lineWidth = 34; ix.beginPath(); ix.moveTo(20, capY + 28); ix.quadraticCurveTo(cx, capY - 18, w - 20, capY + 28); ix.stroke();
    const at = u => { const a = (1 - u) * (1 - u), b = 2 * u * (1 - u), c = u * u; return [a * 20 + b * cx + c * (w - 20), a * (capY + 28) + b * (capY - 18) + c * (capY + 28)]; };
    cells.forEach(c => { c.u += .0025 * k; if (c.u > 1) { c.u -= 1; c.load = 0; } if (c.u > .38 && c.u < .62) c.load = Math.min(1, c.load + .03 * k); const [x, y] = at(c.u); ix.fillStyle = c.load > .5 ? '#ff4b42' : '#7a5bbf'; ix.beginPath(); ix.ellipse(x, y, 11, 7, 0, 0, TAU); ix.fill(); });
    o2.forEach(p => { p.t += .008 * k; const f = p.t % 1; let x, y; if (f < .4) { x = cx + Math.sin(p.t * 31) * 15; y = -10 + f / .4 * (cy + 10); } else if (f < .75) { x = cx + Math.sin(p.t * 31) * 45; y = cy + (f - .4) / .35 * (R - 4); } else { [x, y] = at(.45 + (f - .75) / .25 * .5); y -= 4; } dot('#3f8fe0', x, y, 9); });
    co2.forEach(p => { p.t += .007 * k; const f = p.t % 1; let x, y; if (f < .3) [x, y] = at(.1 + f); else if (f < .65) { [x, y] = at(.4); x += Math.sin(p.t * 19) * 30; y -= (f - .3) / .35 * R * .9; } else { x = cx + Math.sin(p.t * 19) * 10; y = cy - R * .5 - (f - .65) / .35 * cy; } dot('#8a8f98', x, y, 8); });
    word('air', cx + 26, 30, 30, ink); word('air sac', cx, cy - R * .45, 30, ink, 'center'); word('blood', w - 90, capY + 22, 26, '#fff', 'center'); word(inn ? 'Breathe in' : 'Breathe out', 14, 30, 30, ink); dot('#3f8fe0', 24, h - 22, 10); word('oxygen', 42, h - 20, 24, ink); dot('#8a8f98', 170, h - 22, 9); word('carbon dioxide', 188, h - 20, 24, ink);
  }
  function drawFood(dt, step) {
    const w = 580, h = 330, ink = css('--ink'), k = dt * 60; wipe(); ix.textBaseline = 'middle';
    if (step < 3) { // tiny bumps of the small intestine take in the goodness
      ix.fillStyle = '#f6d0bd'; ix.fillRect(0, 170, w, h - 170); const xs = [60, 140, 220, 300, 380, 460, 540];
      xs.forEach(x => { ix.fillStyle = '#ecae96'; ix.beginPath(); ix.moveTo(x - 28, 175); ix.quadraticCurveTo(x - 30, 60, x, 52); ix.quadraticCurveTo(x + 30, 60, x + 28, 175); ix.fill(); ix.strokeStyle = '#d23a3a'; ix.lineWidth = 5; ix.beginPath(); ix.moveTo(x - 10, 175); ix.quadraticCurveTo(x - 12, 85, x, 78); ix.quadraticCurveTo(x + 12, 85, x + 10, 175); ix.stroke(); });
      ix.lineWidth = 14; ix.beginPath(); ix.moveTo(0, 240); ix.lineTo(w, 240); ix.stroke();
      bits.forEach((n, i) => { n.t += .006 * k; const p = n.t % 1, x = xs[i % xs.length] + (n.x - .5) * 30; dot('#ffc93c', p < .8 ? x : x + (p - .8) / .2 * 120, p < .5 ? 10 + p * 140 : p < .8 ? 80 + (p - .5) / .3 * 160 : 240, 7); });
      word('food goodness', 14, 24, 28, ink); word('blood', w - 90, 240, 24, '#fff'); word('villi (tiny bumps)', 14, h - 24, 24, '#4a2a1c');
    } else { // a muscle uses the goodness
      ix.fillStyle = '#f3c6c1'; ix.beginPath(); ix.ellipse(w * .5, h * .52, 230, 110, 0, 0, TAU); ix.fill(); ix.strokeStyle = '#c96a63'; ix.lineWidth = 4; ix.stroke(); for (let i = 0; i < 5; i++) { ix.strokeStyle = 'rgba(185,80,70,.45)'; ix.lineWidth = 3; ix.beginPath(); ix.moveTo(w * .5 - 210, h * .52 - 60 + i * 30); ix.quadraticCurveTo(w * .5, h * .52 - 75 + i * 30, w * .5 + 210, h * .52 - 60 + i * 30); ix.stroke(); }
      bits.forEach(n => { n.t += .005 * k; const p = n.t % 1, x = 40 + p * (w - 80), y = h * .52 + (n.x - .5) * 120; dot('#ffc93c', x, y, 6); if (p > .45 && p < .6) { ix.strokeStyle = '#ffb000'; ix.lineWidth = 3; const r = 10 + (p - .45) * 120; ix.beginPath(); for (let j = 0; j < 8; j++) { const a = j / 8 * TAU; ix.moveTo(x + Math.cos(a) * r * .5, y + Math.sin(a) * r * .5); ix.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } ix.stroke(); } });
      word('muscle uses goodness', 14, 26, 28, ink); word('= energy!', 14, h - 24, 28, ink);
    }
  }

  /* ---------- drawing loop ---------- */
  let last = 0, homed = false;
  function size() { const w = canvas.clientWidth, h = canvas.clientHeight; if (w === W && h === H || !w || !h) return; const p = Math.min(window.devicePixelRatio || 1, 2), was = homed && framed(); W = w; H = h; low = H <= 560 && W >= 560; slim = W <= 760 && !low; if (renderer.getPixelRatio() !== p) renderer.setPixelRatio(p); renderer.setSize(w, h, false); camera.aspect = w / h; capLow = 0; menu(false); aim(true); measure(); fit(was); if (state.story && lastCap !== null) atStep(lastCap, true); off.x = off.tx; off.y = off.ty; lens(); if (!homed) { homed = true; camera.position.copy(HOME.pos); controls.target.copy(HOME.target); } labels.forEach(l => { l.w = l.el.offsetWidth; l.h = l.el.offsetHeight; }); wake(); }
  function frame(now) {
    requestAnimationFrame(frame); size(); const dt = Math.min(.1, Math.max(0, (now - last) / 1000)); last = now; if (!W) return;
    if (Math.abs(off.tx - off.x) + Math.abs(off.ty - off.y) > .3) { const k = 1 - Math.exp(-dt * 9); off.x += (off.tx - off.x) * k; off.y += (off.ty - off.y) * k; lens(); wake(); }
    if (fly) { const u = clamp((now - fly.t) / fly.ms, 0, 1), e = u * u * (3 - 2 * u), a = fly.v0.length(), b = fly.v1.length(), l = a * Math.pow(b / a, e); controls.target.lerpVectors(fly.t0, fly.t1, Math.abs(b - a) > .03 * a ? (l - a) / (b - a) : e); const v = fly.v0.clone().lerp(fly.v1, e); camera.position.copy(controls.target).add(v.lengthSq() > 1e-6 ? v.setLength(l) : fly.v1); if (u >= 1) fly = null; wake(); }
    controls.minDistance = state.story || VIEW[state.layer].home || fly ? .03 : .15; controls.update();
    { const n = clamp(camera.position.distanceTo(controls.target) * .1, .003, .02); if (Math.abs(n - camera.near) > camera.near * .1) { camera.near = n; camera.updateProjectionMatrix(); } } // very close views need a nearer front edge
    if (state.play && !getting && ready(state.sex, state.layer)) { clock += dt; const T = state.freeze === null ? clock : state.freeze, d = state.freeze === null ? dt : 0, c = state.story ? player.tick(T, d) : animate(T, d); if (c !== lastCap) { lastCap = c; const t = captions()[c]; $('caption').textContent = t || ''; $('caption').hidden = !t; tight(); if (state.story) { atStep(c); document.body.dataset.story = state.story.id; } } wake(); }
    const s = state.sel; if (s) { const p = calm ? .24 : .18 + .14 * Math.sin((now - s.t) / 220); if (!calm) wake();
      if (need) { if (s.m && s.m.userData.own) player.lit(s.id, GLOW, p); for (const m of seen) { const U = m.material.userData.U; if (nameAt(m) === s.id) U.uHi.value.copy(GLOW).multiplyScalar(p); else if (state.layer === 'skin' && s.p) { U.uSpot.value.set(s.p.x, s.p.y, s.p.z, .05); U.uSpotC.value.copy(GLOW).multiplyScalar(p * 1.3); } } if (s.p) { marker.visible = s.m.visible; marker.position.copy(moved(s.m, s.p)); marker.scale.setScalar(clamp(camera.position.distanceTo(marker.position) * .011, .0004, .04)); } } }
    if (need > 0) { need--; if (state.labels) layoutLabels(); renderer.render(scene, camera); }
  }

  /* ---------- start. A link can open a layer: #lungs-m-play, #bones-f-labels, #blood-m-heart, #muscles-f-back, #organs-f-play-wee ---------- */
  function read() {
    let t = ''; try { t = decodeURIComponent(location.hash.slice(1)); } catch (e) { return null; } t = t.split('-').filter(Boolean); const l = LAYERS.find(q => q.id === t[0]); if (!l) return null; const r = t.slice(1), has = k => r.includes(k), turn = ['front', 'left', 'back', 'right'].findIndex(has), stop = r.find(k => /^t\d+$/.test(k)), next = r[r.indexOf('play') + 1], story = has('play') && BX.stories.some(s => s.layer === l.id && s.id === next) ? next : null;
    return { story, layer: l.id, sex: has('m') ? 'm' : 'f', play: has('play'), labels: has('labels'), turn, freeze: stop ? +stop.slice(1) / 10 : null, part: r.find(k => k !== story && !/^(f|m|play|labels|front|left|back|right|t\d+)$/.test(k)) };
  }
  async function open(q) {
    state.labels = q.labels; $('btnLabels').setAttribute('aria-pressed', q.labels ? 'true' : 'false'); state.freeze = q.freeze; state.sex = q.sex; await setLayer(q.layer); await setSexButtons(); const v = HOME.pos.clone().sub(HOME.target); fly = null; controls.target.copy(HOME.target); if (q.turn >= 0) v.applyAxisAngle(V3(0, 1, 0), q.turn * Math.PI / 2 - Math.atan2(v.x, v.z)); camera.position.copy(HOME.target).add(v); wake();
    if (q.part) { const c = placesOf(q.part), a = c && (c[Math.max(0, q.turn)][0] || c.find(k => k.length)[0]); if (a) { const o = placeOf(a); select(q.part, o.m, o.p); } }
    if (q.play && plays().length) setPlay(true, q.turn >= 0, q.story || '');
  }
  function setSexButtons() { $('sexF').setAttribute('aria-pressed', state.sex === 'f' ? 'true' : 'false'); $('sexM').setAttribute('aria-pressed', state.sex === 'm' ? 'true' : 'false'); updateRail(); }
  window.addEventListener('hashchange', () => { const q = read(); if (q) open(q); });
  async function start() {
    const q = read(); if (q) { state.layer = q.layer; state.sex = q.sex; setSexButtons(); } setBody(state.sex); showIntro(); updateRail(); scrollRail(); requestAnimationFrame(frame); if (q) await open(q); else await show();
    setTimeout(hideHint, 9000);
  }
  window.__be = { THREE, G, state, files, camera, controls, renderer, scene, roots, VIEW, HOME, seen: () => seen, nameAt, text, moved, placeOf, under, pick, select, setLayer, setSex, setPlay, open, read, wake, labels: () => labels, animate, rest, free, plays, player, menu, shot: () => shot };
  start();
})();
