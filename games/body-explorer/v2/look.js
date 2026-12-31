/* BODY EXPLORER: how the 3D models look and how they move. Plain script, needs THREE r128.
   Colours and lights are those of the first version, with better surface shading.
   All movement happens in the vertex shader: arms, legs and jaw bend round their real joints, the heart squeezes,
   the chest breathes, and a glow travels along blood tubes, airways, the food tube and nerves.
   app.js only changes the numbers in BX.G and in each material's userData.U. */
(function () {
  'use strict';
  const lin = h => new THREE.Color(h).convertSRGBToLinear();

  /* c colour, r roughness, cc gloss, sss soft skin glow, fib fibre lines, bone / fab fine grain, op see-through */
  const MATS = {
    skin: { c: '#e6bc9f', r: .56, cc: .05, sss: 1 }, cloth: { c: '#2f7f8f', r: .9, fab: 1 }, clothM: { c: '#2f4f7a', r: .9, fab: 1 }, hair: { c: '#4a2f1d', r: .5, cc: .22, fib: .8 }, brow: { c: '#4a2f1d', r: .7 }, nail: { c: '#f0c9b4', r: .28, cc: .5, sss: 1 },
    eye_white: { c: '#f6f3ee', r: .22, cc: .7 }, iris: { c: '#6b4426', r: .3, cc: .6 }, pupil: { c: '#0d0b0b', r: .15, cc: .8 }, cornea: { c: '#ffffff', r: .03, cc: 1, op: .16 },
    muscle: { c: '#b0423a', r: .48, cc: .2, fib: 1, sss: .5 }, tendon: { c: '#ece4d3', r: .36, cc: .35, fib: .5 },
    bone: { c: '#e8dcc3', r: .62, cc: .05, bone: 1 }, disc: { c: '#bfd6dc', r: .4, cc: .2 }, cartilage: { c: '#c9dde2', r: .38, cc: .3 }, teeth: { c: '#fbf7ec', r: .22, cc: .6 },
    artery: { c: '#c9303a', r: .34, cc: .45, sss: .4 }, vein: { c: '#3567c8', r: .34, cc: .45, sss: .3 }, heart: { c: '#ad3632', r: .4, cc: .45, fib: .3, sss: .5 }, fat: { c: '#efd08c', r: .42, cc: .35, sss: .6 },
    lung: { c: '#eba3a8', r: .55, cc: .2, sss: .7 }, airway: { c: '#f0d2c6', r: .45, cc: .3, sss: .5 }, mucosa: { c: '#dd8d8c', r: .36, cc: .5, sss: .6 }, diaphragm: { c: '#b9605a', r: .5, cc: .2, fib: .8, sss: .5 },
    brain: { c: '#e6b3ad', r: .48, cc: .32, sss: .7 }, cerebellum: { c: '#d99a94', r: .5, cc: .3, sss: .6 }, stem: { c: '#ecc9b8', r: .5, cc: .28, sss: .6 }, cord: { c: '#f0dba6', r: .45, cc: .3, sss: .4 }, nerve: { c: '#f2cb57', r: .4, cc: .38, sss: .4 },
    liver: { c: '#95413a', r: .36, cc: .5, sss: .4 }, gallbladder: { c: '#5d9a4d', r: .28, cc: .6, sss: .5 }, stomach: { c: '#e39a8a', r: .4, cc: .45, sss: .6 }, esophagus: { c: '#d98d84', r: .42, cc: .45, sss: .5 }, smallint: { c: '#e9a991', r: .38, cc: .5, sss: .6 }, largeint: { c: '#d8977b', r: .4, cc: .45, sss: .5 },
    pancreas: { c: '#e8c07a', r: .5, cc: .35, sss: .5 }, spleen: { c: '#87384f', r: .38, cc: .5, sss: .4 }, kidney: { c: '#9b3d34', r: .38, cc: .5, sss: .4 }, bladder: { c: '#e6b09f', r: .38, cc: .45, sss: .6 }, ureter: { c: '#e3bc98', r: .4, cc: .4, sss: .5 }, tongue: { c: '#d46f70', r: .45, cc: .4, sss: .6 }, salivary: { c: '#e6c38e', r: .5, cc: .3, sss: .5 },
    adrenal: { c: '#e3a64f', r: .5, cc: .3, sss: .4 }, uterus: { c: '#d88d90', r: .42, cc: .4, sss: .5 }, ovary: { c: '#ecc4ae', r: .45, cc: .4, sss: .5 }, tube: { c: '#dea092', r: .42, cc: .4, sss: .5 }, vagina: { c: '#d8949a', r: .42, cc: .4, sss: .5 }, prostate: { c: '#d8a481', r: .45, cc: .35 }, duct: { c: '#e3c69e', r: .42, cc: .35 }, anus: { c: '#c96f6c', r: .45, cc: .3, sss: .4 }
  };
  const KEY = new THREE.Vector3(1.4, 2.6, 2.6).normalize();
  const V3 = () => ({ value: new THREE.Vector3() }), V4 = () => ({ value: new THREE.Vector4() }), F = v => ({ value: v || 0 });

  /* numbers shared by everything on the screen (metres, radians) */
  const G = {
    uBend: V4(), uJaw: F(),                                             // how far the left elbow, right elbow, left knee, right knee and jaw are bent
    uEc: V3(), uEa: V3(), uEd: V3(), uKc: V3(), uKa: V3(), uKd: V3(), uJc: V3(), // elbow, knee: middle, turning line, direction of the limb. Jaw: hinge
    uArm: V3(),                                                         // where the arm begins in the skin: x at height y, and how much further out per metre below
    uHt: V3(), uHu: V3(), uHl: F(.08), uBeat: { value: new THREE.Vector2() }, // heart: tip, direction to its base, length, squeeze of the lower and upper chambers
    uAir: F(), uLung: V3(),                                             // breath 0..1, and the heights of the lung tops, the diaphragm dome and its lower edge
    uFront: F(-9), uWay: F(1), uHead: F(1), uGlow: { value: new THREE.Color(1, 1, 1) }, uGlowV: { value: new THREE.Color(1, 1, 1) }, uGain: F(1), uDye: F(), uPhase: { value: new THREE.Vector2() }, // the travelling glow
    uWave: F(), uWaveA: F()                                             // squeezing waves of the stomach
  };

  const TURN = 'vec3 turn(vec3 v,vec3 a,float t){float c=cos(t),s=sin(t);return v*c+cross(a,v)*s+a*dot(a,v)*(1.0-c);}';
  /* uLimb: 1 arm, 2 leg, 3 whole skin, 4 jaw. uRigid: how much a bone follows the joint, or -1 for soft parts, which bend smoothly */
  const BEND = `uniform vec4 uBend; uniform vec3 uEc,uEa,uEd,uKc,uKa,uKd,uJc,uArm; uniform float uJaw,uLimb,uRigid;
${TURN}
void bend(inout vec3 p,inout vec3 n){
  if(uLimb<0.5) return;
  if(uLimb>3.5){p=turn(p-uJc,vec3(1.0,0.0,0.0),uJaw)+uJc;n=turn(n,vec3(1.0,0.0,0.0),uJaw);return;}
  float sd=p.x<0.0?-1.0:1.0; vec3 q=vec3(p.x*sd,p.yz),m=vec3(n.x*sd,n.yz);
  bool arm=uLimb<1.5||(uLimb>2.5&&q.x>uArm.x+(uArm.y-q.y)*uArm.z);
  vec3 c=arm?uEc:uKc,a=arm?uEa:uKa,d=arm?uEd:uKd;
  float t=arm?-(sd>0.0?uBend.x:uBend.y):(sd>0.0?uBend.z:uBend.w);
  float w=uRigid; if(w<0.0){w=clamp(dot(q-c,d)/(arm?0.09:0.11)+0.5,0.0,1.0);w=w*w*(3.0-2.0*w);}
  t*=w; q=turn(q-c,a,t)+c; m=turn(m,a,t); p=vec3(q.x*sd,q.yz); n=vec3(m.x*sd,m.yz);}`;
  const BEAT = `uniform vec3 uHt,uHu; uniform float uHl; uniform vec2 uBeat;
void beat(inout vec3 p){vec3 d=p-uHt;float h=dot(d,uHu)/uHl;vec3 q=d-uHu*(h*uHl);
  float lo=1.0-smoothstep(0.55,1.0,h),up=smoothstep(0.95,1.2,h)*(1.0-smoothstep(1.35,1.75,h));
  p-=q*(uBeat.x*lo+uBeat.y*up*0.6);p+=uHu*uHl*uBeat.x*0.55*lo*(1.0-h*0.6);}`;
  const BREATHE = `uniform float uAir; uniform vec3 uLung;
void breathe(inout vec3 p){float u=p.y>uLung.y?(uLung.x-p.y)/(uLung.x-uLung.y):(p.y-uLung.z)/(uLung.y-uLung.z);u=clamp(u,0.0,1.0);u=u*u*(3.0-2.0*u)*uAir;p.y-=0.016*u;p.xz*=1.0+0.055*u;}`;

  /* feat: which extra data the mesh has (col, grain, flow) and how it moves (limb, beat or breathe) */
  function material(key, feat) {
    const d = MATS[key] || { c: '#cccccc', r: .45, cc: .3, sss: .4 }, mv = feat.move || '';
    const m = new THREE.MeshPhysicalMaterial({ color: lin(d.c), roughness: d.r, metalness: 0, clearcoat: d.cc || 0, clearcoatRoughness: .35, envMapIntensity: .45 });
    if (d.op) { m.transparent = true; m.opacity = d.op; m.depthWrite = false; m.userData.clear = true; } // always see-through, like the cornea
    const U = m.userData.U = {
      uHi: { value: new THREE.Color(0, 0, 0) }, uAct: F(), uSpot: { value: new THREE.Vector4(0, 0, 0, 1) }, uSpotC: { value: new THREE.Color(0, 0, 0) }, // glow of a tapped part, of a working muscle, of one place
      uSss: F(d.sss), uFib: F(d.fib), uBone: F(d.bone), uFab: F(d.fab), uKeyW: { value: KEY }, uGlass: F(), uRim: F(.96), uTint: { value: new THREE.Vector4(1, 1, 1, 0) }, uBlush: V4(), uBare: F(), // a tint over the colour and how strong it is. uBlush: a place where it is stronger, on both sides of the body, and its size. uBare: the darkest that the shade in the corners may get (0 black, 1 no shade), for a part that is shown without its neighbours
      uLimb: F(), uRigid: F(-1), uBul: V3(), uOne: F(),                   // limb, a muscle's lower end, upper end and how much it swells, and which side works (1 left, -1 right, 0 both)
      uGo: F(), uDir: F(1), uBlue: F(key === 'vein' ? 1 : 0), uWide: F(1), uLump: F(), uSide: F(), uCut: F(-9) // travelling glow: 0 off, 1 one front, 2 a stream
    };
    m.userData.key = key;
    m.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, U, G);
      const flow = feat.flow ? 1 : 0, way = feat.grain || feat.flow;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>
attribute vec4 aCA; varying float vAO; varying vec3 vOP; varying vec3 vON; varying vec3 vCol; uniform vec3 uBul; uniform float uOne;
${way ? 'attribute vec2 aGF; varying vec2 vGF;' : ''}
${flow ? 'uniform float uGo,uFront,uWide,uLump,uWave,uWaveA;' : ''}
${mv === 'limb' ? BEND : mv === 'beat' ? BEAT : mv === 'breathe' ? BREATHE : ''}`)
        .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>
vec3 mP=position;
if(uBul.z>0.0&&uOne*position.x>=0.0){float bu=clamp((position.y-uBul.x)/(uBul.y-uBul.x),0.0,1.0);mP+=objectNormal*uBul.z*4.0*bu*(1.0-bu);}
${mv === 'limb' ? 'bend(mP,objectNormal);' : mv === 'beat' ? 'beat(mP);' : mv === 'breathe' ? 'breathe(mP);' : ''}
${flow ? `float fl=aGF.y*0.02;
if(uGo>0.5&&uGo<1.5&&uLump>0.0)mP+=objectNormal*uLump*(1.0-smoothstep(0.0,uWide,abs(fl-uFront)));
if(uWaveA>0.0)mP-=objectNormal*uWaveA*(0.5+0.5*sin(fl*2.6-uWave))*sin(clamp((fl-10.0)/6.0,0.0,1.0)*3.1416);` : ''}`)
        .replace('#include <begin_vertex>', `vec3 transformed=mP;
vAO=aCA.w; vOP=position; vON=normal; vCol=${feat.col ? 'mix(aCA.xyz/12.92,pow((aCA.xyz+0.055)/1.055,vec3(2.4)),step(0.04045,aCA.xyz))' : 'vec3(1.0)'};
${way ? 'vGF=aGF*vec2(0.06,0.02);' : ''}`);
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
varying float vAO; varying vec3 vOP; varying vec3 vON; varying vec3 vCol; ${way ? 'varying vec2 vGF;' : ''}
uniform vec3 uHi,uKeyW,uSpotC; uniform vec4 uSpot,uTint,uBlush; uniform float uSss,uFib,uBone,uFab,uGlass,uRim,uAct,uOne,uBare;
${flow ? 'uniform float uGo,uDir,uBlue,uWide,uSide,uCut,uFront,uWay,uHead,uGain,uDye; uniform vec3 uGlow,uGlowV; uniform vec2 uPhase;' : ''}
float h31(vec3 p){p=fract(p*0.3183099+0.1);p*=17.0;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float vnoise(vec3 x){vec3 i=floor(x);vec3 f=fract(x);f=f*f*(3.0-2.0*f);
 return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}`)
        .replace('#include <color_fragment>', `#include <color_fragment>
${feat.col ? 'diffuseColor.rgb=vCol;' : ''}
diffuseColor.rgb*=0.965+0.07*(vnoise(vOP*170.0)*0.6+vnoise(vOP*480.0)*0.4);
if(uBone>0.0)diffuseColor.rgb*=0.94+0.08*vnoise(vOP*820.0);
if(uFab>0.0){float w=sin(vOP.y*2600.0)*sin(vOP.x*2600.0+vOP.z*2600.0);diffuseColor.rgb*=0.95+0.05*w;}
float stripe=0.5;
if(uTint.w>0.0){vec3 bq=vec3(abs(vOP.x),vOP.yz)-uBlush.xyz;float bl=uBlush.w>0.0?0.55+0.45*exp(-2.2*dot(bq,bq)/(uBlush.w*uBlush.w)):1.0;diffuseColor.rgb*=mix(vec3(1.0),uTint.rgb,min(uTint.w*bl,1.0));}
${feat.grain ? '{float gc=vGF.x*2.7+(vnoise(vOP*90.0)-0.5)*2.4;float aa=clamp(1.0-fwidth(gc)*0.4,0.0,1.0);stripe=mix(0.5,0.5+0.5*sin(gc),aa);float g2=0.5+0.5*sin(vGF.x*0.83+vnoise(vOP*40.0)*2.0);diffuseColor.rgb*=1.0-uFib*(0.17*(1.0-stripe)*aa+0.09*g2);}' : ''}
vec3 alb=diffuseColor.rgb; float aoV=max(vAO,uBare),aoK=uGlass>0.0?mix(aoV,1.0,0.85*(1.0-smoothstep(0.43,0.5,uGlass))):aoV;
vec3 aoC=max(vec3(aoK),((aoK*(2.0404*alb-0.3324)+(-4.7951*alb+0.6417))*aoK+(2.7552*alb+0.6903))*aoK);`)
        .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
${feat.grain ? 'if(uFib>0.0){float dS=dFdx(stripe),dT=dFdy(stripe);vec3 dpx=dFdx(-vViewPosition),dpy=dFdy(-vViewPosition);vec3 cA=cross(dpy,normal),cB=cross(normal,dpx);float dJ=dot(dpx,cA);vec3 gG=sign(dJ)*(dS*cA+dT*cB);normal=normalize(abs(dJ)*normal-0.00016*uFib*gG);}' : ''}`)
        .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
{vec3 V=normalize(vViewPosition);float ndv=clamp(dot(normal,V),0.0,1.0);vec3 L=normalize((viewMatrix*vec4(uKeyW,0.0)).xyz);float nl=dot(normal,L);
 float wr=clamp((nl+0.45)/1.45,0.0,1.0);totalEmissiveRadiance+=alb*vec3(1.0,0.36,0.24)*(wr*wr-max(nl,0.0)*0.62)*0.17*uSss*aoC*step(0.0,wr*wr-max(nl,0.0)*0.62);
 totalEmissiveRadiance+=alb*pow(1.0-ndv,3.0)*(0.09+0.12*uSss)*aoK;
 if(uGlass>0.0)diffuseColor.a=mix(uGlass,uRim,pow(1.0-ndv,1.7));}
totalEmissiveRadiance+=uHi+vec3(0.55,0.28,0.04)*(uOne*vOP.x<0.0?0.0:uAct);
{vec3 sq=(vOP-uSpot.xyz)/uSpot.w;totalEmissiveRadiance+=uSpotC*exp(-2.2*dot(sq,sq));}
${flow ? `if(uGo>0.5){float g;
 if(uGo<1.5){float d=(vGF.y-uFront)*uWay;g=1.0-smoothstep(0.0,d>0.0?uWide*uHead:uWide,abs(d));if(uSide*vOP.x<-0.003||vOP.y<uCut)g=0.0;}
 else{float b=fract((uDir>0.0?uPhase.x:uPhase.y)-uDir*vGF.y*0.1983);g=smoothstep(0.0,0.12,b)*(1.0-smoothstep(0.12,0.5,b));}
 vec3 gl=uBlue>0.5?uGlowV:uGlow;diffuseColor.rgb=mix(diffuseColor.rgb,gl,g*uDye);totalEmissiveRadiance+=gl*g*uGain;}` : ''}`)
        .replace('#include <aomap_fragment>', 'reflectedLight.indirectDiffuse*=aoC*0.66;reflectedLight.indirectSpecular*=aoK*aoK*0.9;reflectedLight.directSpecular*=mix(1.0,aoK,0.75)*0.8;reflectedLight.directDiffuse*=mix(vec3(1.0),aoC,0.85)*0.56;');
    };
    m.customProgramCacheKey = () => 'bx2:' + ['col', 'grain', 'flow'].map(k => feat[k] ? 1 : 0).join('') + mv; m.extensions = { derivatives: true }; return m;
  }
  /* see-through but still solid looking: clearer in the middle, denser at the rim. a = 0 makes it solid again */
  function glass(m, a, rim) { const clear = !!m.userData.clear; m.transparent = a > 0 || clear; m.depthWrite = !a && !clear; m.userData.U.uGlass.value = a; m.userData.U.uRim.value = rim || .96; }

  /* the faint outline of the body on the inner layers. The first copy only fills the depth, so overlapping skin parts are drawn once */
  function ghosts(geometry, limb, cloth) {
    const make = depth => { const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: depth, colorWrite: !depth, side: THREE.FrontSide, uniforms: Object.assign({ uCol: { value: new THREE.Color(0x6f8fae) }, uA: { value: cloth ? .4 : .55 }, uB: { value: cloth ? .085 : .03 }, uLimb: F(limb), uRigid: F(-1) }, G),
      vertexShader: 'varying vec3 vN,vV;' + BEND + 'void main(){vec3 p=position,n=normal;bend(p,n);vec4 mv=modelViewMatrix*vec4(p,1.0);vN=normalize(normalMatrix*n);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}',
      fragmentShader: 'uniform vec3 uCol;uniform float uA,uB;varying vec3 vN,vV;void main(){float r=1.0-abs(dot(normalize(vN),normalize(vV)));gl_FragColor=vec4(uCol,pow(r,2.4)*uA+uB);}' }); const o = new THREE.Mesh(geometry, m); o.renderOrder = depth ? 5.5 : 6; return o; };
    return [make(true), make(false)];
  }

  /* one part: { part, mat, idx, pos, nor, ao, col, grain, flow } -> a mesh. Data is laid out in groups of four bytes, which graphics chips like best */
  function mesh(d, move) {
    const n = d.ao.length, g = new THREE.BufferGeometry(), N = new Int8Array(n * 4), C = new Uint8Array(n * 4), feat = { col: d.col ? 1 : 0, grain: d.grain ? 1 : 0, flow: d.flow ? 1 : 0, move };
    for (let i = 0, a = 0, b = 0; i < n; i++, a += 3, b += 4) { N[b] = d.nor[a]; N[b + 1] = d.nor[a + 1]; N[b + 2] = d.nor[a + 2]; if (d.col) { C[b] = d.col[a]; C[b + 1] = d.col[a + 1]; C[b + 2] = d.col[a + 2]; } C[b + 3] = d.ao[i]; }
    g.setAttribute('position', new THREE.BufferAttribute(d.pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 4, true)); g.setAttribute('aCA', new THREE.BufferAttribute(C, 4, true));
    if (feat.grain || feat.flow) { const W = new Int16Array(n * 2); for (let i = 0; i < n; i++) { if (d.grain) W[i * 2] = d.grain[i]; if (d.flow) W[i * 2 + 1] = d.flow[i]; } g.setAttribute('aGF', new THREE.BufferAttribute(W, 2, false)); }
    g.setIndex(new THREE.BufferAttribute(d.idx, 1)); g.computeBoundingBox(); g.computeBoundingSphere();
    const m = new THREE.Mesh(g, material(d.mat, feat)); m.userData = { part: d.part, mat: d.mat }; if (MATS[d.mat] && MATS[d.mat].op) m.renderOrder = 4; return m;
  }
  /* reads a model file of the first version (data/m-bones.wasm: the scanned bones of the man) */
  function oldFile(ab) {
    const hl = new DataView(ab).getUint32(0, true), H = JSON.parse(new TextDecoder().decode(new Uint8Array(ab, 4, hl))), B = 4 + hl;
    return H.meshes.map(m => { const lo = m.lo || H.bmin, hi = m.hi || H.bmax, x = m.ex || {}, q = new Uint16Array(ab, B + m.pos, m.v * 3), pos = new Float32Array(m.v * 3); for (let i = 0; i < pos.length; i++) pos[i] = lo[i % 3] + q[i] * (hi[i % 3] - lo[i % 3]) / 65535;
      return { part: m.part, mat: m.mat, pos, nor: new Int8Array(ab, B + m.nor, m.v * 3), ao: new Uint8Array(ab, B + m.ao, m.v), col: x.col !== undefined ? new Uint8Array(ab, B + x.col, m.v * 3) : null, idx: m.i32 ? new Uint32Array(ab, B + m.idx, m.i) : new Uint16Array(ab, B + m.idx, m.i) }; });
  }

  function lights(scene) {
    scene.add(new THREE.HemisphereLight(0xf4f7ff, 0x5e5048, .42));
    for (const [c, i, x, y, z] of [[0xfff3e6, 1.85, 1.4, 2.6, 2.6], [0xdbe8ff, .55, -2.4, 1, 1.2], [0xffffff, .8, .3, 1.8, -3]]) { const l = new THREE.DirectionalLight(c, i); l.position.set(x, y, z); scene.add(l); }
  }
  function renderer(canvas) {
    const r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true }); r.outputEncoding = THREE.sRGBEncoding; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1; r.setClearColor(0, 0); return r;
  }
  function env(rend, scene) { try { const p = new THREE.PMREMGenerator(rend); scene.environment = p.fromScene(new THREE.RoomEnvironment(), .04).texture; } catch (e) { console.warn('no surroundings for reflections', e); } }

  window.BX = { G, MATS, mesh, oldFile, glass, ghosts, lights, renderer, env, lin };
})();
