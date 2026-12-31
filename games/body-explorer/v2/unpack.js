/* Reads the packed 3D models. Plain script, no libraries.
   How the models are packed: triangles are listed so that nearly every one touches a triangle just before it, so one byte says which edge it
   shares and which point it adds. A new point is guessed from that neighbour, and only the small difference is stored. Then everything is
   squeezed (deflate) and written as text (base64), so that the files are ordinary text files. */
(function () {
  'use strict';
  const B64 = new Uint8Array(128); for (let i = 0; i < 64; i++) B64['ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/'.charCodeAt(i)] = i;
  /* base64 lines -> bytes */
  function bytes(lines) {
    const s = lines.join(''), n = s.length, pad = s[n - 2] === '=' ? 2 : s[n - 1] === '=' ? 1 : 0, out = new Uint8Array(n / 4 * 3 - pad); let o = 0;
    for (let i = 0; i < n; i += 4) { const v = B64[s.charCodeAt(i)] << 18 | B64[s.charCodeAt(i + 1)] << 12 | B64[s.charCodeAt(i + 2)] << 6 | B64[s.charCodeAt(i + 3)]; out[o++] = v >> 16; if (o < out.length) out[o++] = v >> 8 & 255; if (o < out.length) out[o++] = v & 255; }
    return out;
  }
  async function inflate(u) {
    if (window.DecompressionStream) { try { return new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer()); } catch (e) { /* older browser: use the library below */ } }
    return fflate.inflateSync(u);
  }
  const PLANES = ['code', 'more', 'x0', 'y0', 'z0', 'x1', 'y1', 'z1', 'nx', 'ny', 'nz', 'ao', 'r', 'g', 'b', 'gr0', 'gr1', 'fl0', 'fl1'];
  /* head = { meshes: [{ part, mat, v: points, t: triangles, step, at: [x, y, z], has: ['col', 'grain', 'flow'] }], planes: { name: bytes } } */
  function unpack(head, data) {
    const at = {}; let o = 0; for (const k of PLANES) { at[k] = o; o += head.planes[k] || 0; }
    return head.meshes.map(m => {
      const nv = m.v, nt = m.t, idx = nv > 65535 ? new Uint32Array(nt * 3) : new Uint16Array(nt * 3), A = new Uint32Array(nv), B = new Uint32Array(nv), D = new Uint32Array(nv);
      const ea = new Uint32Array(16), eb = new Uint32Array(16), ed = new Uint32Array(16), vf = new Uint32Array(16); let ep = 0, vp = 0, next = 0, last = 0, ic = at.code, im = at.more;
      const more = () => { let v = 0, s = 0, b; do { b = data[im++]; v |= (b & 127) << s; s += 7; } while (b & 128); return v; };
      for (let t = 0, i = 0; t < nt; t++, i += 3) {
        const q = data[ic++], e = q >> 4, w = q & 15; let a, b, c;
        if (e < 15) {
          const k = ep - 1 - e & 15; a = ea[k]; b = eb[k];
          if (w === 0) { c = next++; A[c] = a; B[c] = b; D[c] = ed[k]; vf[vp++ & 15] = c; } else if (w < 15) c = vf[vp - w & 15]; else { const z = more(); c = last += z >>> 1 ^ -(z & 1); vf[vp++ & 15] = c; }
          let j = ep++ & 15; ea[j] = c; eb[j] = b; ed[j] = a; j = ep++ & 15; ea[j] = a; eb[j] = c; ed[j] = b;
        } else {
          const T = [0, 0, 0]; let near = next ? next - 1 : 0;
          for (let j = 0; j < 3; j++) { const z = more(); let v; if (!z) { v = next++; A[v] = B[v] = D[v] = near; } else { const y = z - 1; v = last += y >>> 1 ^ -(y & 1); } vf[vp++ & 15] = v; T[j] = near = v; }
          [a, b, c] = T; let j = ep++ & 15; ea[j] = b; eb[j] = a; ed[j] = c; j = ep++ & 15; ea[j] = c; eb[j] = b; ed[j] = a; j = ep++ & 15; ea[j] = a; eb[j] = c; ed[j] = b;
        }
        idx[i] = a; idx[i + 1] = b; idx[i + 2] = c;
      }
      at.code = ic; at.more = im;
      const wide = (lo, hi, out, st, of, how) => { let p = at[lo], q = at[hi]; for (let i = 0; i < nv; i++) { const z = data[p++] | data[q++] << 8, s = z >>> 1 ^ -(z & 1), a = out[A[i] * st + of], b = out[B[i] * st + of]; out[i * st + of] = (how ? a + b - out[D[i] * st + of] : a + b >> 1) + s; } at[lo] = p; at[hi] = q; };
      const byte = (k, out, st, of) => { let p = at[k]; for (let i = 0; i < nv; i++) out[i * st + of] = (out[A[i] * st + of] + out[B[i] * st + of] >> 1) + data[p++]; at[k] = p; };
      /* places, in whole steps */
      const P = new Uint16Array(nv * 3); wide('x0', 'x1', P, 3, 0, 1); wide('y0', 'y1', P, 3, 1, 1); wide('z0', 'z1', P, 3, 2, 1);
      const pos = new Float32Array(nv * 3); for (let i = 0; i < pos.length; i++) pos[i] = m.at[i % 3] + P[i] * m.step;
      /* directions of the surface: worked out from the triangles, then corrected */
      const N = guess(P, idx, nv), nor = new Int8Array(nv * 3); ['nx', 'ny', 'nz'].forEach((k, c) => { let p = at[k]; for (let i = c; i < nor.length; i += 3) nor[i] = N[i] + data[p++]; at[k] = p; });
      const R = { part: m.part, mat: m.mat, idx, pos, nor, ao: new Uint8Array(nv) }; byte('ao', R.ao, 1, 0);
      if (m.has.includes('col')) { R.col = new Uint8Array(nv * 3); byte('r', R.col, 3, 0); byte('g', R.col, 3, 1); byte('b', R.col, 3, 2); }
      if (m.has.includes('grain')) { R.grain = new Int16Array(nv); wide('gr0', 'gr1', R.grain, 1, 0, 1); }
      if (m.has.includes('flow')) { R.flow = new Uint16Array(nv); wide('fl0', 'fl1', R.flow, 1, 0, 0); }
      return R;
    });
  }
  function guess(P, idx, nv) {
    const F = new Float32Array(nv * 3), out = new Int8Array(nv * 3);
    for (let i = 0; i < idx.length; i += 3) {
      const a = idx[i] * 3, b = idx[i + 1] * 3, c = idx[i + 2] * 3, ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2];
      const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; F[a] += x; F[a + 1] += y; F[a + 2] += z; F[b] += x; F[b + 1] += y; F[b + 2] += z; F[c] += x; F[c + 1] += y; F[c + 2] += z;
    }
    for (let i = 0; i < F.length; i += 3) { const l = 127 / (Math.sqrt(F[i] * F[i] + F[i + 1] * F[i + 1] + F[i + 2] * F[i + 2]) || 1); out[i] = Math.round(F[i] * l); out[i + 1] = Math.round(F[i + 1] * l); out[i + 2] = Math.round(F[i + 2] * l); }
    return out;
  }
  window.PACK = { PLANES, bytes, inflate, unpack, guess };
})();