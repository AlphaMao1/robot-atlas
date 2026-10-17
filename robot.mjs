/* Robot Anatomy v5 — humanoid as iso-kit solids, proportions and part layout studied from Optimus-class
   references (refs-v5/). World mm, x right, y forward (robot faces +y), z up. Generic part names only. */
import * as k from './kit/iso-kit.mjs';
import * as G0 from './kit/lathe.mjs';
globalThis.__isoEps = .32;
/* v8 articulation: geometry is authored in the rest pose; while a segment is built, XF (rigid motion, optionally scaled)
   maps every frame / point that reaches the projection, so solids re-project exactly (shading + hidden edges follow). */
let XF = null; let SHELL_STEPS = 96; export const setSteps = (n) => (SHELL_STEPS = n); // { R: [9], t: [3], s }
export const setXF = (x) => (XF = x);
const tp = (p) => (XF ? [XF.R[0] * p[0] + XF.R[1] * p[1] + XF.R[2] * p[2] + XF.t[0], XF.R[3] * p[0] + XF.R[4] * p[1] + XF.R[5] * p[2] + XF.t[1], XF.R[6] * p[0] + XF.R[7] * p[1] + XF.R[8] * p[2] + XF.t[2]] : p);
const tv = (v) => (XF ? [XF.R[0] * v[0] + XF.R[1] * v[1] + XF.R[2] * v[2], XF.R[3] * v[0] + XF.R[4] * v[1] + XF.R[5] * v[2], XF.R[6] * v[0] + XF.R[7] * v[1] + XF.R[8] * v[2]] : v);
const isF = (x) => x && typeof x === 'object' && !Array.isArray(x) && x.o && x.a && x.u;
const tF = (F) => ({ o: tp(F.o), a: tv(F.a), u: tv(F.u), v: tv(F.v) });
const G = { ...G0 };
for (const n of ['lathe', 'outlineOf', 'saddleOf', 'prismOf', 'disc', 'ringBand', 'solidOf', 'bandOfProfile', 'silhouettePoints', 'silhouetteOf', 'bandsOf', 'arcOf', 'circleOf', 'spokesOf', 'ribsOf', 'rodOut', 'dotsOf', 'facingOf'])
  G[n] = (...a) => G0[n](...(XF ? a.map((x) => (isF(x) ? tF(x) : x)) : a));
G.sphereOf = (c, r, ...a) => G0.sphereOf(tp(c), XF ? r * (XF.s || 1) : r, ...a);
// translation-only adapters for the axis-aligned slab helpers (used by root-level body parts)
const K = { ...k };
const shPlan = (pl) => (XF ? { ...pl, x: pl.x + XF.t[0], y: pl.y + XF.t[1] } : pl);
K.slabOf = (pl, z, h, ...a) => k.slabOf(shPlan(pl), z + (XF ? XF.t[2] : 0), h, ...a);
K.sideSeam = (pl, z, ...a) => k.sideSeam(shPlan(pl), z + (XF ? XF.t[2] : 0), ...a);
K.planOutline = (pl, z, ...a) => k.planOutline(shPlan(pl), z + (XF ? XF.t[2] : 0), ...a);
// path decimation: drop points closer than ~0.7 viewBox units (keeps silhouettes, cuts SVG size ~4x)
function dp(pts, eps) {
  if (pts.length < 3) return pts;
  const keep = new Uint8Array(pts.length); keep[0] = keep[pts.length - 1] = 1;
  const st = [[0, pts.length - 1]];
  while (st.length) { const [i, j] = st.pop(); const [x0, y0] = pts[i], [x1, y1] = pts[j]; const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1e-9;
    let m = -1, md = eps; for (let q = i + 1; q < j; q++) { const d = Math.abs((pts[q][0] - x0) * dy - (pts[q][1] - y0) * dx) / L; if (d > md) { md = d; m = q; } }
    if (m > 0) { keep[m] = 1; st.push([i, m], [m, j]); } }
  return pts.filter((_, i) => keep[i]);
}
const n1 = (v) => { const t = (Math.round(v * 10) / 10).toFixed(1).replace(/\.0$/, ''); return t === '-0' ? '0' : t; };
function thinD(d) {
  if (!/^[MLZ0-9 .\-]+$/.test(d)) return d;
  let out = '';
  for (const sub of d.split('M').filter(Boolean)) {
    const closed = /Z\s*$/.test(sub);
    const pts = sub.replace(/Z/g, '').split('L').map((q) => q.trim().split(/\s+/).map(Number)).filter((q) => q.length === 2 && !isNaN(q[0]));
    const r = dp(pts, .32);
    out += 'M' + r.map((q) => n1(q[0]) + ' ' + n1(q[1])).join('L') + (closed ? 'Z' : '');
  }
  return out;
}
const thin = (svg) => svg.replace(/ d="([^"]*)"/g, (_, d) => ` d="${thinD(d)}"`);

export const VIEW = 4000;
const LX = 228; // arm axis x
export const P = k.fitProjection([[-270, -140, 0], [270, 420, 0], [-270, -140, 1790], [270, 420, 1790], [-1000, -200, 0]], VIEW, VIEW, { pad: 60, azimuth: 45, elevation: 30 });
export const at = (p) => k.iso(tp(p), P);
export const atW = (p) => k.iso(p, P);
const S = (p, o) => k.solidSvg(p, o), L = (d, o) => k.lineSvg(d, o), Dt = (pts, o) => k.dotsSvg(pts, o);
const fr = (o, a) => G.frameAlong(o, a);
const frZ = (o, dir = 1) => G.frameOf(o, [0, 0, dir], [1, 0, 0], [0, dir, 0]);
const frX = (o, dir = 1) => G.frameOf(o, [dir, 0, 0], [0, 1, 0], [0, 0, dir]);
const frY = (o, dir = 1) => G.frameOf(o, [0, dir, 0], [0, 0, 1], [dir, 0, 0]);
const ad = G.add3, mu = G.mul3;
const BLK = { tone: 'hi', className: 'blk' };

/* item list: {g, key, svg, p, r} — g = group (ghost / reveal), p/r = world centre + radius for the painter check */
let ITEMS;
const put = (g, p, svg, bias = 0, r = 0) => { const q = tp(p); ITEMS.push({ g, key: k.depthOf(q, P) + bias, svg, p: q, r: r * (XF?.s || 1) }); };
export const lastItems = () => ITEMS;

/* ---------- reusable assemblable parts ---------- */
// rotary actuator housing along x: finned body, bolted side cover, output hub
function drum(g, c, r, half, dir = 1, tone = 'hi', cls) {
  const F = frX(ad(c, [-half, 0, 0]));
  const fins = half > 18 ? L(G.ribsOf(F, half * .3, half * 1.5, r, 28, P, { least: .2 }), { tone: 'faint' }) : '';
  put(g, c, S(G.disc(0, half * 2, r, F, P, { bevel: .6 }), { tone, className: cls, inner: fins + L(G.arcOf(F, half, r, P), { tone: 'lo' }) }), 0, r);
  const e = ad(c, [half, 0, 0]), Fe = frX(e);
  put(g, ad(e, [3, 0, 0]), S(G.disc(0, 6, r * .84, Fe, P, { bevel: .8 }), { tone }) + Dt(G.dotsOf(frX(ad(e, [6, 0, 0])), 0, r * .7, 12, P, { all: true }), { size: 2.4, tone: 'hi' }), .5, r);
  put(g, ad(e, [9, 0, 0]), S(G.disc(6, 13, r * .36, Fe, P), { tone, className: 'blk' }) + L(G.circleOf(frX(ad(e, [13, 0, 0])), 0, r * .18, P), { tone: 'mid' }), 1, r * .4);
  const s = ad(c, [-half, 0, 0]);
  put(g, ad(s, [-3, 0, 0]), S(G.disc(-6, 0, r * .9, frX(s), P), { tone, className: 'blk' }), -.5, r);
}
// turned shell along a→b with a given meridian (s as fraction of length, r in mm)
function shell(g, a, b, prof, o = {}) {
  const d = G.sub3(b, a), len = G.len3(d), F = o.F || fr(a, G.unit3(d));
  const pr = prof.map(([s, r, c]) => [s * len, r, c ?? 1]);
  const seams = (o.seams || []).map((s) => L(G.arcOf(F, s * len, rAt(pr, s * len) * 1.0, P), { tone: o.seamTone || 'mid' })).join('');
  put(g, G.lerp3(a, b, .5), S(G.solidOf(pr, F, P, { steps: SHELL_STEPS }), { tone: 'hi', className: o.cls, inner: seams + (o.inner || '') }), o.bias || 0, Math.max(...prof.map((q) => q[1])));
  return { F, len, pr };
}
function limb(g, a, b, r0, r1) { return shell(g, a, b, [[0, r0 * .82], [.05, r0], [.5, (r0 + r1) / 2 * 1.04], [.95, r1], [1, r1 * .82]], { seams: [.2, .8] }); }
function rAt(pr, s) { for (let i = 0; i < pr.length - 1; i++) if (s >= pr[i][0] && s <= pr[i + 1][0]) { const t = (s - pr[i][0]) / (pr[i + 1][0] - pr[i][0] || 1); return pr[i][1] + (pr[i + 1][1] - pr[i][1]) * t; } return pr[pr.length - 1][1]; }
// curved inset panel on a turned shell: arc band (u,v) between angles, along s
function panel(g, F, s0, s1, r0, r1, a0, a1, o = {}) {
  const n = 18, poly = [];
  for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; poly.push([r1 * Math.cos(a), r1 * Math.sin(a)]); }
  for (let i = n; i >= 0; i--) { const a = a0 + (a1 - a0) * i / n; poly.push([r0 * Math.cos(a), r0 * Math.sin(a)]); }
  const mid = G.pointOf(F, (s0 + s1) / 2, r1, (a0 + a1) / 2);
  put(g, mid, S(G.prismOf(F, poly, s0, s1, P), o.cls ? { tone: 'hi', className: o.cls } : { tone: 'hi' }), o.bias ?? 3, 10);
}
// linear actuator: black can + silver rod + eye ends
function linAct(g, a, b, r, ext = .5, o = {}) {
  const d = G.sub3(b, a), len = G.len3(d), u = G.unit3(d), F = fr(a, u);
  const can = len * .58, rod = can + (len - can) * (.4 + .6 * ext);
  put(g, G.lerp3(a, b, .3), S(G.solidOf([[0, r * .7], [4, r, 1], [can * .2, r, 1], [can * .22, r * 1.12, 1], [can * .5, r * 1.12, 1], [can * .52, r, 1], [can, r, 1], [can + 4, r * .7]], F, P), { ...BLK, inner: L(G.ribsOf(F, can * .24, can * .48, r * 1.12, 16, P), { tone: 'mid' }) }), o.bias || 0, r * 1.2);
  put(g, G.lerp3(a, b, .75), S(G.disc(can, rod, r * .38, F, P), { tone: 'hi' }), (o.bias || 0) + .1, r * .4);
  const eye = (p, n) => put(g, p, S(G.disc(-r * .45, r * .45, r * .7, fr(p, n), P), { tone: 'hi' }) + L(G.circleOf(fr(ad(p, mu(n, r * .45)), n), 0, r * .3, P), { tone: 'mid' }), (o.bias || 0) + .2, r);
  const side = o.eyeAxis || [1, 0, 0];
  eye(G.add3(a, mu(u, -r * .5)), side); eye(G.add3(a, mu(u, rod + r * .4)), side);
  return G.add3(a, mu(u, rod + r * .4));
}
const boltsAt = (pts, size = 2.4) => Dt(pts.map(at), { size, tone: 'hi' });
const arcPoly = (r, a0, a1, n = 16) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [r * Math.cos(a), r * Math.sin(a)]; });

/* ---------- hand (dynamic) — slim five-finger hand, 3 phalanges, knuckle pins ---------- */
function fingerChain(base, dirs, Ls) { const pts = [base]; let p = base; dirs.forEach((d, i) => { p = ad(p, mu(d, Ls[i])); pts.push(p); }); return pts; }
const curlDir = (a, sp = 0) => G.unit3([sp, Math.cos(a), -Math.sin(a)]);
export const WRIST = [LX, 300, 1110];
export function handGeom(t, mode) {
  const w = WRIST, out = { fingers: [] };
  if (mode === 'hand.gripper') return out;
  const xs = [LX + 30, LX + 10, LX - 10, LX - 28], spread = [.06, .02, -.02, -.06];
  const lens = [[42, 27, 21], [46, 29, 22], [43, 27, 21], [35, 22, 18]];
  xs.forEach((x, i) => {
    const base = [x, w[1] + 96, w[2] - 2 + (i === 0 || i === 3 ? -2 : 0)];
    const tf = Array.isArray(t) ? t[i] : t, a = [tf * 1.0, tf * 1.3, tf * .85].map((v) => v + .05);
    out.fingers.push(fingerChain(base, [curlDir(a[0], spread[i]), curlDir(a[0] + a[1], spread[i]), curlDir(a[0] + a[1] + a[2], spread[i])], lens[i]));
  });
  const tb = [LX - 40, w[1] + 30, w[2] - 8], ta = Array.isArray(t) ? t[4] : t;
  out.thumb = fingerChain(tb, [G.unit3([-.6 + .45 * ta, .7, -.3 - .3 * ta]), G.unit3([-.25 + .6 * ta, .85, -.35 - .45 * ta]), G.unit3([.1 + .6 * ta, .8, -.45 - .4 * ta])], [34, 26, 20]);
  return out;
}
/* ---------- static humanoid ---------- */
// torso V-shell outline in (z, x) — wide sloped shoulders, narrow waist
const TORSO = [[1135, -98], [1180, -112], [1260, -142], [1340, -172], [1405, -190], [1440, -192], [1462, -160], [1478, -84], [1480, 0], [1478, 84], [1462, 160], [1440, 192], [1405, 190], [1340, 172], [1260, 142], [1180, 112], [1135, 98], [1125, 0]];
const scalePoly = (poly, s, cz) => poly.map(([z, x]) => [cz + (z - cz) * s, x * s]);
// lofted foot: horizontal slices whose rounded plan follows the side profile (heel counter, instep slope) + split toe on a hinge
const interp = (pts, z) => { for (let i = 0; i < pts.length - 1; i++) { const [y0, z0] = pts[i], [y1, z1] = pts[i + 1]; if ((z - z0) * (z - z1) <= 0 && z0 !== z1) return y0 + (y1 - y0) * (z - z0) / (z1 - z0); } return pts[pts.length - 1][0]; };
function footPlan(ya, yb, wBack, wFront, n = 28) {
  const out = [];
  for (let i = 0; i <= n; i++) { const a = -Math.PI / 2 + i / n * Math.PI; const c = Math.cos(a), s_ = Math.sin(a); const y = yb - (yb - ya) * .18 * (1 - Math.abs(c) ** .5) + 0; out.push([wFront * s_ * (Math.abs(s_) ** -.4 || 0) * 0 + wFront * Math.sign(s_) * Math.abs(s_) ** .55, yb - (yb - ya) * .22 * (1 - Math.abs(c) ** .45) * 0 + (yb - ya) * .22 * (Math.abs(c) ** .45) - (yb - ya) * .22]); }
  return out;
}
function footLoft(g, xc, sc = 1, oy = 0, oz = 0) {
  const FZ = (z) => G.frameOf([xc, oy, oz + z * sc], [0, 0, sc], [sc, 0, 0], [0, sc, 0]);
  const front = [[112, 0], [116, 10], [108, 30], [70, 50], [30, 66], [-10, 76]], back = [[-78, 0], [-86, 24], [-80, 58], [-58, 74], [-10, 76]];
  const N = 12, H = 74;
  for (let i = 0; i < N; i++) {
    const z0 = 6 + i * (H - 6) / N, z1 = 6 + (i + 1) * (H - 6) / N, zm = (z0 + z1) / 2;
    const yf = interp(front, z1), yb = interp(back, z1);
    const wB = 40 - 4 * (z1 / H), wF = 36 - 10 * (z1 / H);
    const pl = []; const n = 32;
    for (let j = 0; j <= n; j++) { const a = j / n * Math.PI; pl.push([-wF * Math.sin(a) ** .6 * Math.sign(Math.cos(0)) * (j <= n ? 1 : 1), 0]); }
    const plan = [];
    for (let j = 0; j <= 16; j++) { const a = -Math.PI / 2 + j / 16 * Math.PI; plan.push([wF * Math.sign(Math.sin(a)) * Math.abs(Math.sin(a)) ** .7, yf - (1 - Math.abs(Math.cos(a)) ** .7) * 0 - (1 - Math.cos(a) ** 2) * 0 + (Math.cos(a) ** .5 - 1) * 26]); }
    for (let j = 0; j <= 16; j++) { const a = Math.PI / 2 + j / 16 * Math.PI; plan.push([wB * Math.sign(Math.sin(a)) * Math.abs(Math.sin(a)) ** .7, yb + (1 - Math.abs(Math.cos(a)) ** .5) * 22]); }
    const poly = plan.map(([x, y]) => [x, y]).reverse();
    put(g, [xc, oy + sc * (yf + yb) / 2, oz + sc * z1], S(G.prismOf(FZ(z0), poly, 0, z1 - z0 + .5, P), { tone: 'hi', crease: 'none', className: i < N - 1 ? 'loft' : undefined }), i * .01, 90);
  }
  // sole (black, slightly proud) and toe cap on its hinge
  const sole = []; for (let j = 0; j <= 16; j++) { const a = -Math.PI / 2 + j / 16 * Math.PI; sole.push([38 * Math.sign(Math.sin(a)) * Math.abs(Math.sin(a)) ** .7, 114 + (Math.cos(a) ** .5 - 1) * 26]); } for (let j = 0; j <= 16; j++) { const a = Math.PI / 2 + j / 16 * Math.PI; sole.push([42 * Math.sign(Math.sin(a)) * Math.abs(Math.sin(a)) ** .7, -82 + (1 - Math.abs(Math.cos(a)) ** .5) * 22]); }
  put(g, [xc, oy + 10 * sc, oz + 3 * sc], S(G.prismOf(FZ(-1), sole.reverse(), 0, 7, P), { ...BLK }), -.5, 90);
  const toe = []; for (let j = 0; j <= 16; j++) { const a = -Math.PI / 2 + j / 16 * Math.PI; toe.push([34 * Math.sign(Math.sin(a)) * Math.abs(Math.sin(a)) ** .7, 170 + (Math.cos(a) ** .6 - 1) * 24]); } toe.push([36, 122], [-36, 122]);
  put(g, [xc, oy + 146 * sc, oz + 14 * sc], (() => { const tp = toe.reverse(); return S(G.prismOf(FZ(-1), tp.map(([x, y]) => [x * 1.04, y]), 0, 6, P), { ...BLK }) + S(G.prismOf(FZ(5), tp, 0, 22, P), { tone: 'hi' }); })(), 0, 40);
  put(g, [xc, oy + 118 * sc, oz + 18 * sc], S(G.disc(-38 * sc, 38 * sc, 7 * sc, frX([xc, oy + 118 * sc, oz + 16 * sc]), P), { ...BLK }), .3, 40 * sc);
}
/* rest-pose segment builders: each draws one rigid body of the humanoid in rest coordinates */
const SEG = {};
for (const sx of [-1, 1]) {
  const xc = sx * 96, S_ = sx > 0 ? 'R' : 'L';
  SEG['foot' + S_] = () => { footLoft('leg', xc); put('leg', [xc, 0, 92], S(G.disc(-30, 30, 22, frX([xc, 0, 92]), P), { ...BLK }) + S(G.disc(-20, 20, 18, frY([xc, 0, 92]), P), { ...BLK }), 0, 30); };
  SEG['shin' + S_] = () => {
    shell('shin' + sx, [xc, 0, 545], [xc, 0, 118], [[0, 38], [.06, 50], [.18, 62], [.36, 58], [.62, 44], [.86, 32], [1, 26]], { seams: [.08, .5], F: frZ([xc, 0, 545], -1) });
    for (const dx of [-22, 22]) linAct('shin' + sx, [xc + dx, -58, 470], [xc + dx * .6, -30, 112], 15, .55, { bias: -60, eyeAxis: [1, 0, 0] });
    drum('knee' + sx, [xc, 0, 560], 40, 50, 1);
  };
  SEG['thigh' + S_] = () => {
    const th = shell('thigh' + sx, [xc, 0, 955], [xc, 0, 592], [[0, 60], [.05, 72], [.22, 80], [.55, 72], [.85, 56], [1, 46]], { seams: [.06, .9], F: frZ([xc, 0, 955], -1) });
    panel('thigh' + sx, th.F, th.len * .14, th.len * .62, 74, 82, -Math.PI / 2 - .55, -Math.PI / 2 + .55, { cls: 'blk', bias: 6 });
    linAct('thigh' + sx, [xc, -62, 900], [xc, -46, 600], 20, .5, { bias: -70, eyeAxis: [1, 0, 0] });
    put('thigh' + sx, [xc, 0, 975], S(G.disc(0, 40, 50, frZ([xc, 0, 952]), P, { bevel: .7 }), { tone: 'hi', inner: L(G.ribsOf(frZ([xc, 0, 952]), 8, 34, 50, 30, P), { tone: 'faint' }) }) + Dt(G.dotsOf(frZ([xc, 0, 992]), 0, 40, 10, P, { all: true }), { size: 2.2, tone: 'hi' }), 2, 50);
  };
  SEG['uarm' + S_] = () => {
    put('shoulder' + sx, [sx * LX, 0, 1420], S(G.sphereOf([sx * LX, 0, 1420], 56, P), { tone: 'hi' }), 3, 56);
    shell('uarm' + sx, [sx * LX, 0, 1372], [sx * LX, 0, 1150], [[0, 40], [.08, 44], [.5, 40], [.85, 36], [1, 34]], { seams: [.15, .7] });
    put('uarm' + sx, [sx * LX, 0, 1180], S(G.disc(-4, 4, 42, frZ([sx * LX, 0, 1180]), P), { ...BLK }), 1, 42);
    drum('elbow' + sx, [sx * LX, 0, 1110], 34, 44, sx, 'hi');
  };
}
SEG.pelvis = () => {
  for (const sx of [-1, 1]) drum('hip', [sx * 150, 0, 1030], 52, 26, sx);
  const yoke = [[1000, -100], [1012, -128], [1060, -152], [1100, -150], [1112, -110], [1112, 110], [1100, 150], [1060, 152], [1012, 128], [1000, 100], [985, 40], [978, 0], [985, -40]];
  [[-72, -50, .92], [-50, 50, 1], [50, 74, .9]].forEach(([y0, y1, q], i) => put('pelvis', [0, y1, 1045], S(G.prismOf(frY([0, y0, 0]), yoke.map(([z, x]) => [1045 + (z - 1045) * q, x * q]), 0, y1 - y0, P), { ...BLK, crease: i === 1 ? 'faint' : 'none' }), i, 150));
  put('pelvis', [0, 76, 1050], S(G.disc(0, 8, 30, frY([0, 74, 1050]), P, { bevel: .8 }), { tone: 'hi' }) + L(G.circleOf(frY([0, 82, 1050]), 0, 18, P), { tone: 'mid' }) + boltsAt([[-100, 74.5, 1086], [100, 74.5, 1086], [-60, 74.5, 1010], [60, 74.5, 1010]], 2.4), 4, 30);
  const bel = []; for (let i = 0; i <= 8; i++) bel.push([i * 4, i % 2 ? 76 : 70, 1]);
  put('waist', [0, 0, 1122], S(G.solidOf([[0, 66], ...bel, [32, 66]], frZ([0, 0, 1108]), P), { ...BLK }), 0, 76);
};
SEG.torso = () => {
  put('torsoshell', [0, -40, 1300], S(G.prismOf(frY([0, -88, 0]), scalePoly(TORSO, .97, 1300), 0, 92, P), { ...BLK }), -40, 190);
  [[4, 46, 1]].concat(Array.from({ length: 9 }, (_, i) => { const t0 = i / 9, t1 = (i + 1) / 9; return [46 + 34 * t0, 46 + 34 * t1, 1 - .12 * Math.pow(t1, 1.6)]; })).forEach(([y0, y1, q], i) => put('torsoshell', [0, y1, 1300], S(G.prismOf(frY([0, y0, 0]), scalePoly(TORSO, q, 1300), 0, y1 - y0 + .4, P), { tone: 'hi', crease: 'none', className: i && i < 9 ? 'loft' : undefined }), -30 + i * .5, 190));
  put('torsoshell', [0, 82, 1300], L(k.pathOf([[-150, 1395], [-60, 1350], [0, 1338], [60, 1350], [150, 1395]].map(([x, z]) => at([x * .86, 80.5, 1300 + (z - 1300) * .88]))) + k.pathOf([[0, 1338], [0, 1180]].map(([x, z]) => at([x, 80.5, 1300 + (z - 1300) * .88]))) + k.pathOf([[-112, 1220], [-40, 1196], [40, 1196], [112, 1220]].map(([x, z]) => at([x * .88, 80.5, 1300 + (z - 1300) * .88]))), { tone: 'mid' }) + boltsAt([[-114, 80.6, 1408], [130, 80.6, 1408], [-90, 80.6, 1200], [90, 80.6, 1200]], 2.2), -26, 1);
  for (const sx of [-1, 1]) drum('shoulder' + sx, [sx * 200, 0, 1418], 50, 22, sx, 'hi', 'blk');
};
SEG.head = () => {
  const nk = [[0, 40], [8, 42, 1], [30, 36, 1], [62, 30, 1], [76, 32]];
  put('neck', [0, 0, 1515], S(G.solidOf(nk, frZ([0, 0, 1475]), P), { ...BLK }), 0, 42);
  const hp = []; for (let i = 0; i <= 20; i++) { const tt = -1 + i / 10, s = 112 + tt * 112; hp.push([s, 74 * Math.pow(Math.max(0, 1 - Math.abs(tt) ** 3.2), 1 / 3.2) + .5, 1]); }
  const Fh = frZ([0, 0, 1528]);
  put('headshell', [0, 0, 1640], S(G.solidOf(hp, Fh, P, { steps: 120 }), { tone: 'hi', inner: L(G.arcOf(Fh, 36, 58, P), { tone: 'faint' }) }), 0, 76);
  panel('visor', Fh, 50, 164, 70, 77, Math.PI / 2 - 1.05, Math.PI / 2 + 1.05, { cls: 'blk visor', bias: 4 });
};
SEG.farmL = () => {
  shell('farmL', [-LX, 0, 1080], [-LX, 0, 865], [[0, 34], [.1, 38], [.6, 32], [1, 26]], { seams: [.1, .85] });
  for (const dy of [-14, 14]) linAct('farmL', [-LX + 30, dy, 1060], [-LX + 26, dy, 880], 7, .5, { bias: 4 });
  put('farmL', [-LX, 0, 852], S(G.disc(0, 12, 28, frZ([-LX, 0, 846]), P), { ...BLK }), 0, 30);
};
SEG.handL = () => {
  const lp = [[-12, -40], [-12, 40], [12, 40], [12, -40]];
  put('handL', [-LX, 0, 800], S(G.prismOf(frZ([-LX, 0, 846], -1), lp, 0, 90, P), { tone: 'hi' }), 0, 50);
  for (let i = 0; i < 4; i++) { const y = -28 + i * 19; shell('handL', [-LX, y, 756], [-LX + 4, y + 2, 676 + (i === 0 || i === 3 ? 10 : 0)], [[0, 7], [.1, 8], [.9, 7], [1, 3]], { seams: [.42, .74], bias: 1 }); }
};
SEG.farmR = () => {
  shell('farmR', [LX, 30, 1110], [LX, 292, 1110], [[0, 36], [.1, 40], [.6, 34], [1, 28]], { seams: [.08, .88] });
  for (const dx of [-12, 12]) linAct('farmR', [LX + dx, 50, 1146], [LX + dx, 270, 1138], 7, .5, { bias: 8, eyeAxis: [0, 0, 1] });
};
function buildStatic() {
  ITEMS = [];
  put('floor', [0, 0, -40], `<path class="iso-halo" d="${k.haloOf({ x: -210, y: -130, w: 420, d: 320, r: 130 }, 0, 1, P)}"/>`, -1e4);
  for (const n in SEG) SEG[n]();
  return ITEMS;
}
/* ---------- dynamic / internal parts ---------- */
const PLATE = scalePoly(TORSO.slice(0, 7).concat(TORSO.slice(10)), .86, 1290);
export function chestPanel(open) {
  ITEMS = [];
  const dy = 120 * open;
  const F = frY([0, 88 + dy, 0]);
  put('chestpanel', [0, 96 + dy, 1300], S(G.prismOf(F, PLATE, 0, 14, P), { tone: 'hi' }) + boltsAt([[-120, 103 + dy, 1400], [120, 103 + dy, 1400], [-80, 103 + dy, 1180], [80, 103 + dy, 1180]], 2.6) + L(k.pathOf(scalePoly(PLATE, .9, 1290).map(([z, x]) => at([x, 102.5 + dy, z])), true), { tone: 'faint' }), 8, 170);
  return ITEMS;
}
// ---- v6 chest routes: each topic shows its own subassembly ----
function cellsGrid(g, z0, h, lit, lift = 0) {
  const cells = []; for (let i = 0; i < 9; i++) for (let j = 0; j < 5; j++) cells.push([-112 + i * 28 + (j % 2) * 6, -46 + j * 27]);
  cells.sort((p, q) => k.depthOf([p[0], p[1], 0], P) - k.depthOf([q[0], q[1], 0], P));
  put(g, [0, 10, z0 + h / 2 + lift], cells.map(([x, y]) => S(k.cylinder(x, y, 10.5, z0 + lift, h, P, 20, .4), { tone: 'hi', lit, crease: 'none' }) + L(k.ring(x, y, 4, z0 + lift + h, P, 12), { tone: 'mid' })).join(''), 1, 140);
  return cells;
}
function computeModule(g, on) {
  // carrier board (y 18..26) → SoM (SoC die + 4 LPDDR + PMIC) → thermal pad → exploded heatsink (fins, 2 heat pipes, blower)
  const chip = (x, z, w, h, d, y, o = {}) => S(k.slabOf({ x, y, w, d, r: .8 }, z, h, P, 2, .3), o);
  put(g, [-62, 22, 1320], S(k.slabOf({ x: -138, y: 18, w: 150, d: 8, r: 3 }, 1240, 168, P, 3, .5), { tone: 'mid', className: 'pcb' }), 0, 90);
  let c = '';
  [[-134, 1250], [-134, 1270], [-134, 1290]].forEach(([x, z]) => (c += chip(x, z, 16, 12, 10, 26, { tone: 'hi' }) + chip(x + 2, z + 3, 3, 6, 10.4, 26, { ...BLK })));     // camera (GMSL) connectors
  c += chip(-110, 1246, 60, 10, 5, 26, { ...BLK }) + chip(-46, 1246, 50, 7, 4, 26, { tone: 'hi' });                                                  // M.2 SSD + slot, ethernet magnetics
  for (let i = 0; i < 8; i++) c += chip(-128 + i * 17, 1394, 10, 8, 3, 26, { tone: 'hi', className: 'nickel' });                                      // header pins row
  c += chip(4 - 14, 1260, 12, 30, 9, 26, { tone: 'hi' });                                                                                              // power input
  put(g, [-62, 28, 1320], c, 1, 80);
  // SoM
  put(g, [-62, 32, 1330], S(k.slabOf({ x: -112, y: 26, w: 100, d: 5, r: 2 }, 1286, 88, P, 2, .4), { tone: 'mid', className: 'pcb', lit: on }) +
    chip(-80, 1312, 36, 36, 4, 31, { ...BLK, lit: on }) + chip(-74, 1318, 24, 24, 4.6, 31, { tone: 'mid', className: 'com' }) +
    [[-106, 1296], [-106, 1340], [-38, 1296], [-38, 1340]].map(([x, z]) => chip(x, z, 20, 14, 3.2, 31, { ...BLK })).join('') +
    chip(-104, 1360, 16, 10, 2.5, 31, { ...BLK }) + chip(-36, 1362, 12, 8, 2, 31, { tone: 'hi' }), 2, 60);
  // thermal pad (exploded) and heatsink with fins + heat pipes + blower
  put(g, [-62, 62, 1330], S(k.slabOf({ x: -84, y: 60, w: 44, d: 2, r: 1 }, 1308, 44, P, 2), { tone: 'mid', className: 'gel' }), 3, 30);
  put(g, [-62, 96, 1330], S(k.slabOf({ x: -116, y: 92, w: 108, d: 6, r: 3 }, 1282, 96, P, 3, .5), { tone: 'hi' }), 4, 70);
  const fins = []; for (let i = 0; i < 16; i++) fins.push(S(k.slabOf({ x: -114 + i * 6.6, y: 98, w: 2.2, d: 22, r: .4 }, 1288, 84, P, 2), { tone: 'hi', crease: 'none' }));
  put(g, [-62, 110, 1330], fins.join(''), 5, 70);
  put(g, [-62, 102, 1330], L([1300, 1352].map((z) => k.pathOf([[-112, 99, z], [-20, 99, z], [-4, 99, z + 8], [10, 99, z + 8]].map(at))).join(''), { tone: 'mid', className: 'link' }), 5.5, 1);
  put(g, [-62, 80, 1330], L([[-112, 1286], [-12, 1286], [-12, 1374], [-112, 1374]].map(([x, z]) => k.pathOf([[x, 31, z], [x, 92, z]].map(at))).join(''), { tone: 'mid', dashed: true }), 3.5, 1);
  put(g, [-30, 108, 1250], S(G.disc(0, 16, 20, frY([-30, 94, 1252]), P), { tone: 'hi' }) + L(G.spokesOf(frY([-30, 110, 1252]), 0, 6, 18, 11, P, { sweep: .6 }), { tone: 'mid' }) + L(G.circleOf(frY([-30, 110.2, 1252]), 0, 6, P), { tone: 'mid' }), 6, 22);
}
export function chestInner(sel) {
  ITEMS = [];
  const g = 'inner';
  if (sel === 'power.supply') {
    // pack exploded: tray → cells → nickel busbars → BMS (balancing) board; DC-DC converter and main fuse/contactor beside
    const tray = { x: -128, y: -60, w: 256, d: 140, r: 14 };
    put(g, [0, 10, 1150], S(k.slabOf(tray, 1130, 30, P, 6, 1), { ...BLK }), -5, 140);
    cellsGrid(g, 1166, 50, true, 0);
    const bars = []; for (let i = 0; i < 9; i += 2) bars.push(S(k.slabOf({ x: -124 + i * 28, y: -58, w: 50, d: 130, r: 3 }, 1236, 2, P, 2), { tone: 'hi', className: 'nickel', crease: 'none' }));
    put(g, [0, 10, 1238], bars.join(''), 2, 140);
    const bms = { x: -124, y: -56, w: 248, d: 132, r: 8 };
    put(g, [0, 10, 1262], S(k.slabOf(bms, 1258, 4, P, 4, .3), { tone: 'hi', className: 'pcb' }) + [0, 1, 2, 3, 4, 5].map((i) => S(k.slabOf({ x: -100 + i * 36, y: -20, w: 16, d: 16, r: 1 }, 1262, 3, P, 2), { ...BLK })).join('') + L([0, 1, 2, 3, 4, 5].map((i) => k.lineOnTop([-92 + i * 36, -20], [-92 + i * 36, -50], 1262.5, P)).join(''), { tone: 'mid' }), 3, 140);
    // DC-DC converter: heatsink base, toroid inductor, capacitors, MOSFET pair
    const dc = { x: 30, y: 60, w: 100, d: 30, r: 4 };
    put(g, [80, 75, 1320], S(k.slabOf(dc, 1290, 60, P, 4, .8), { tone: 'mid', className: 'pcb' }), 4, 60);
    put(g, [70, 92, 1320], S(G.ringBand(0, 10, 7, 15, frY([62, 90, 1320]), P), { ...BLK }) + L(G.spokesOf(frY([62, 100, 1320]), 0, 7, 15, 18, P), { tone: 'mid' }), 5, 15);
    for (const x of [92, 112]) put(g, [x, 92, 1306], S(G.disc(0, 16, 6, frY([x, 90, 1306]), P), { tone: 'hi' }) + L(G.circleOf(frY([x, 106, 1306]), 0, 3, P), { tone: 'mid' }), 5, 7);
    for (const z of [1330, 1342]) put(g, [104, 92, z], S(k.slabOf({ x: 92, y: 90, w: 24, d: 4, r: 1 }, z, 8, P, 2), { ...BLK }), 5, 12);
    // fuse / contactor
    put(g, [-90, 80, 1320], S(k.slabOf({ x: -120, y: 66, w: 50, d: 30, r: 6 }, 1296, 46, P, 4, 1), { ...BLK }) + boltsAt([[-108, 96, 1342], [-82, 96, 1342]], 3), 4, 30);
    // high-voltage path pack → fuse → DC-DC → joint bus
    put(g, [0, 80, 1300], L(k.pathOf([[100, 40, 1262], [100, 70, 1290]].map(at)) + k.pathOf([[-100, 40, 1262], [-96, 80, 1296]].map(at)) + k.pathOf([[-70, 80, 1330], [30, 80, 1330]].map(at)) + k.pathOf([[130, 75, 1340], [200, 0, 1418]].map(at)) + k.pathOf([[130, 75, 1300], [150, 0, 1030]].map(at)), { tone: 'red', className: 'force' }), 40, 1);
    return ITEMS;
  }
  if (sel === 'control.execution') {
    // joint driver: 3-phase MOSFET bridge (6 switches), gate driver, current shunts, DC-link capacitors, MCU; encoder lines to joints
    const brd = { x: -110, y: 40, w: 220, d: 8, r: 4 };
    put(g, [0, 44, 1310], S(k.slabOf(brd, 1220, 180, P, 4, .5), { tone: 'mid', className: 'pcb' }), 0, 120);
    const sw = [];
    for (let ph = 0; ph < 3; ph++) for (let hi = 0; hi < 2; hi++) { const x = -40 + ph * 40, z = 1250 + hi * 46; sw.push(S(k.slabOf({ x: x - 12, y: 48, w: 24, d: 5, r: 1 }, z, 26, P, 2, .4), { ...BLK }) + S(k.slabOf({ x: x - 12, y: 48, w: 24, d: 1.5, r: .5 }, z + 26, 8, P, 2), { tone: 'hi', className: 'nickel' })); }
    put(g, [0, 50, 1290], sw.join(''), 2, 80);
    put(g, [0, 50, 1350], L([0, 1, 2].map((ph) => k.pathOf([[-40 + ph * 40, 53.5, 1276], [-40 + ph * 40, 53.5, 1296]].map(at))).join(''), { tone: 'hi' }), 3, 1);
    put(g, [-80, 50, 1300], S(k.slabOf({ x: -96, y: 48, w: 30, d: 5, r: 1 }, 1290, 30, P, 2, .4), { ...BLK }) + L([0, 1, 2, 3].map((i) => k.pathOf([[-66, 53.5, 1294 + i * 7], [-52, 53.5, 1258 + i * 14]].map(at))).join(''), { tone: 'mid' }), 3, 20);
    put(g, [-80, 50, 1370], S(k.slabOf({ x: -100, y: 48, w: 36, d: 6, r: 1 }, 1356, 36, P, 2, .4), { ...BLK, lit: true }), 3, 20);
    for (let i = 0; i < 3; i++) put(g, [-40 + i * 40, 52, 1232], S(k.slabOf({ x: -48 + i * 40, y: 48, w: 16, d: 3, r: .5 }, 1228, 6, P, 2), { tone: 'hi', className: 'nickel' }), 3, 10);
    for (let i = 0; i < 3; i++) put(g, [70, 60, 1260 + i * 40], S(G.disc(0, 26, 10, frY([70, 48, 1260 + i * 40]), P), { tone: 'hi' }) + L(G.circleOf(frY([70, 74, 1260 + i * 40]), 0, 5, P), { tone: 'mid' }), 4, 12);
    ITEMS.forEach((it, i) => { if (i > 0) it.key += 30; });
    // phase outputs (vermilion) to the shoulder motor, encoder return lines (dashed) from shoulder, hip, knee
    put(g, [0, 60, 1300], L([0, 1, 2].map((ph) => k.pathOf([[-40 + ph * 40, 54, 1340], [-40 + ph * 40 + 60, 40, 1390], [200, 0, 1418]].map(at))).join(''), { tone: 'red', className: 'force' }) + L(k.pathOf([[-80, 54, 1374], [-150, 30, 1400], [-200, 0, 1418]].map(at)) + k.pathOf([[-80, 54, 1356], [-130, 30, 1100], [-150, 0, 1030]].map(at)) + k.pathOf([[-80, 54, 1356], [-100, 20, 900], [-96, 0, 560]].map(at)), { tone: 'red', className: 'force thin' }), 40, 1);
    return ITEMS;
  }
  // compute (default): full torso layout with the compute module emphasised
  const tray = { x: -128, y: -60, w: 256, d: 140, r: 14 };
  put(g, [0, 10, 1160], S(k.slabOf(tray, 1136, 30, P, 6, 1), { tone: 'mid' }), -5, 140);
  cellsGrid(g, 1166, 50, false);
  put(g, [0, 10, 1222], S(k.slabOf({ x: -124, y: -56, w: 248, d: 132, r: 10 }, 1218, 4, P, 4, .3), { tone: 'hi', className: 'pcb' }), 3, 140);
  computeModule(g, true);
  put(g, [70, 22, 1320], S(k.slabOf({ x: 14, y: 18, w: 124, d: 8, r: 3 }, 1240, 168, P, 3, .5), { tone: 'mid', className: 'pcb' }), 0, 90);
  { let c = ''; const chip = (x, z, w, h, d, o) => S(k.slabOf({ x, y: 26, w, d, r: .8 }, z, h, P, 2, .3), o);
    c += chip(50, 1320, 40, 40, 4, { ...BLK }) + chip(56, 1326, 28, 28, 4.4, { tone: 'mid' });                // ethernet switch / safety MCU
    [[24, 1260], [24, 1290], [104, 1260], [104, 1290]].forEach(([x, z]) => (c += chip(x, z, 22, 16, 3, { ...BLK })));   // deserializers
    for (let i = 0; i < 5; i++) c += chip(22 + i * 22, 1384, 16, 14, 9, { tone: 'hi' });                        // RJ / CAN-FD connectors
    c += chip(108, 1330, 20, 30, 3, { ...BLK, lit: true });                                                       // safety MCU
    put(g, [76, 28, 1320], c, 1, 80); }
  put(g, [0, 70, 1300], L(k.pathOf([[-126, 37, 1256], [-160, 30, 1440], [-40, 30, 1560], [0, 20, 1600]].map(at)) + k.pathOf([[-12, 31, 1330], [50, 31, 1340]].map(at)) + k.pathOf([[42, 31, 1392], [42, 20, 1460], [120, 0, 1418]].map(at)), { tone: 'red', className: 'force thin' }), 40, 1);
  return ITEMS;
}

// rotary actuator (hip): exploded along +x — housing, stator, rotor, bearings, wave generator, flexspline, circular spline, crossed-roller bearing, output, encoder
const HIP = [150, 0, 1030];
// linear actuator (knee, inside the thigh): inverted planetary roller screw — stator spins the nut, rollers orbit, screw translates
export function kneeInner(sel, e, t) {
  ITEMS = [];
  const g = 'inner';
  if (sel === 'actuation.linear') {
    // inverted planetary roller screw actuator, exploded along its axis beside the thigh (installed axis dashed in the thigh):
    // encoder → rear cap + bearing → stator (laminations + coils) → rotor/nut with internal thread + magnets → 8 grooved rollers in a cage
    // → threaded screw (translates with t) → load cell with gauges → rod-end eye; force path in vermilion
    const ext = t / 6.283, u = [1, 0, 0], A = (z) => [400 + (1012 - z) * .8, -40, 880], F = (z) => fr(A(z), u);
    // installed position (dashed axis in the thigh) and leader
    put(g, [96, -54, 750], L(k.pathOf([[96, -62, 900], [96, -46, 600]].map(at)), { tone: 'mid', dashed: true }) + L(k.pathOf([[96, -62, 900], A(1010)].map(at)) + k.pathOf([[96, -46, 600], A(470)].map(at)), { tone: 'faint', dashed: true }), -2, 1);
    // encoder (magnetic, on the rotor end)
    put(g, A(1012), S(G.disc(0, 6, 22, F(1012), P), { tone: 'mid', className: 'pcb' }) + S(G.disc(6, 9, 6, F(1012), P), { ...BLK, lit: true }) + L(G.circleOf(fr(A(1012), [-1, 0, 0]), 0, 16, P), { tone: 'mid' }), 0, 22);
    // rear cap + bearing
    put(g, A(985), S(G.disc(0, 14, 32, F(985), P, { bevel: .8 }), { ...BLK }) + Dt(G.dotsOf(F(971), 0, 26, 8, P, { all: true }), { size: 2, tone: 'hi' }), 1, 32);
    put(g, A(955), S(G.ringBand(0, 10, 12, 26, F(955), P), { tone: 'hi' }) + Dt(G.dotsOf(F(945), 0, 19, 14, P, { all: true }), { size: 1.8, tone: 'mid' }), 2, 26);
    // stator: housing ring with fins + 12 coils on the inner teeth
    put(g, A(880), S(G.ringBand(0, 70, 26, 36, F(920), P), { tone: 'hi' }) + L(G.ribsOf(F(920), 2, 68, 36, 28, P, { seams: true }), { tone: 'mid' }) + L(G.spokesOf(fr(A(850), u), 0, 26, 35, 24, P), { tone: 'mid' }) + [0,1,2,3,4,5,6,7,8,9,10,11].map((i) => { const a0 = i / 12 * 6.283; return S(G.prismOf(fr(A(850), u), [[27 * Math.cos(a0 - .16), 27 * Math.sin(a0 - .16)], [33 * Math.cos(a0 - .16), 33 * Math.sin(a0 - .16)], [33 * Math.cos(a0 + .16), 33 * Math.sin(a0 + .16)], [27 * Math.cos(a0 + .16), 27 * Math.sin(a0 + .16)]], 0, 1.5, P), { tone: 'mid', className: 'nickel', crease: 'none' }); }).join(''), 3, 36);
    const coils = []; for (let i = 0; i < 12; i++) { const ang = i / 12 * 6.283; coils.push({ ang, p: G.pointOf(F(920), 35, 22, ang) }); }
    coils.sort((p, q) => k.depthOf(p.p, P) - k.depthOf(q.p, P));
    put(g, A(884), coils.map(({ ang }) => { const o = G.pointOf(F(920), 0, 22, ang); return S(G.disc(6, 64, 3.8, fr(o, u), P), { ...BLK }); }).join(''), 3.2, 30);
    // rotor / nut: magnets outside, internal thread inside, two angular bearings
    put(g, A(800), S(G.ringBand(0, 56, 10, 18, F(828), P), { tone: 'mid', lit: true }) + L(G.ribsOf(F(828), 4, 52, 18, 16, P, { seams: true }), { tone: 'hi' }) + L(G.ribsOf(F(828), 2, 54, 10.5, 30, P, { twist: 12 }), { tone: 'mid' }), 4, 18);
    // rollers in cage (orbit with t)
    put(g, A(735), S(G.ringBand(0, 4, 13, 17, F(752), P), { tone: 'hi' }) + S(G.ringBand(48, 52, 13, 17, F(752), P), { tone: 'hi' }), 5, 17);
    const rr = []; for (let i = 0; i < 8; i++) { const ang = i / 8 * 6.283 + t * .5; rr.push({ ang, p0: G.pointOf(F(752), 26, 11, ang) }); }
    rr.sort((p, q) => k.depthOf(p.p0, P) - k.depthOf(q.p0, P));
    put(g, A(726), rr.map(({ ang }) => { const o = G.pointOf(F(752), 0, 11, ang), Fr = fr(o, u); return S(G.disc(4, 48, 3.4, Fr, P), { tone: 'hi' }) + L(G.ribsOf(Fr, 6, 46, 3.4, 12, P), { tone: 'mid' }); }).join(''), 5.2, 14);
    // screw: full helical thread, translates with ext
    const s0 = 700 - ext * 60, s1 = s0 - 200;
    put(g, A((s0 + s1) / 2), S(G.disc(0, 200, 7, F(s0), P), { tone: 'mid' }) + L(G.ribsOf(F(s0), 2, 198, 7, 34, P, { twist: 30 }), { tone: 'hi' }), 6, 8);
    // load cell (spoked) with gauges + rod-end eye
    const lc = s1 - 16;
    put(g, A(lc), S(G.disc(0, 12, 15, F(lc + 6), P), { tone: 'hi' }) + S(G.disc(2, 10, 15.5, F(lc + 6), P), { tone: 'mid' }) + `<rect class="gauge" x="${(at(A(lc))[0] + 8).toFixed(1)}" y="${(at(A(lc))[1] - 3).toFixed(1)}" width="7" height="5"/>`, 7, 16);
    const eye = A(lc - 30);
    put(g, eye, S(G.disc(-4, 4, 6, F(lc - 8), P), { tone: 'hi' }) + S(G.disc(-10, 10, 13, frX(eye), P), { tone: 'hi' }) + S(G.disc(10, 12, 6, frX(eye), P), { ...BLK }), 8, 13);
    // force path: coil field → rotor → rollers → screw → load cell → knee lever
    put(g, A(700), L(k.pathOf([A(860), A(800), A(740), A(s1), eye].map(at)), { tone: 'red', className: 'force' }), 50, 1);
    return ITEMS;
  }
  const off = (i) => [HIP[0] - 20 + i * 14 + e * i * 30, HIP[1], HIP[2]];
  const F = (i) => frX(off(i)), Fe = (i, d) => frX(ad(off(i), [d, 0, 0]));
  // 0 housing shell with cooling fins
  put(g, off(0), S(G.ringBand(0, 22, 44, 52, F(0), P), { ...BLK }) + L(G.ribsOf(F(0), 2, 20, 52, 36, P), { tone: 'mid' }), 0, 52);
  // 1 stator: laminated ring with windings
  put(g, off(1), S(G.ringBand(0, 16, 30, 42, F(1), P), { tone: 'hi' }) + L(G.ribsOf(F(1), 1, 15, 42, 24, P, { seams: true }), { tone: 'mid' }) + L(G.spokesOf(Fe(1, 16), 0, 31, 41, 24, P), { tone: 'mid' }) + (() => { const F_ = Fe(1, 16.1), q = []; for (let i = 0; i < 24; i++) { const a0 = (i + .2) / 24 * 6.283, a1 = (i + .8) / 24 * 6.283; q.push(k.pathOf([G.pointOf(F_, 0, 32, a0), G.pointOf(F_, 0, 39, a0), G.pointOf(F_, 0, 39, a1), G.pointOf(F_, 0, 32, a1)].map(at), true)); } return `<path class="iso-fill nickel" d="${q.join('')}" style="fill:#c9a27a;stroke:#6e5a44;stroke-width:.4"/>`; })(), 1, 42);
  // 2 rotor with magnets
  put(g, off(2), S(G.ringBand(0, 14, 18, 28, F(2), P), { tone: 'mid' }) + L(G.spokesOf(Fe(2, 14), 0, 20, 27, 16, P, { phase: t }), { tone: 'hi' }) + (() => { const F_ = Fe(2, 14.1), q = []; for (let i = 0; i < 16; i += 2) { const a0 = i / 16 * 6.283 + t, a1 = (i + 1) / 16 * 6.283 + t; q.push(k.pathOf([G.pointOf(F_, 0, 21, a0), G.pointOf(F_, 0, 27, a0), G.pointOf(F_, 0, 27, a1), G.pointOf(F_, 0, 21, a1)].map(at), true)); } return `<path class="iso-fill" d="${q.join('')}" style="fill:#3e3e42"/>`; })(), 2, 28);
  // 3 four-point contact bearing
  put(g, off(3), S(G.ringBand(0, 8, 12, 26, F(3), P), { tone: 'hi' }) + Dt(G.dotsOf(Fe(3, 8), 0, 19, 16, P, { all: true, phase: t }), { size: 2, tone: 'mid' }), 3, 26);
  // 4 wave generator: elliptical cam + flexible ball bearing
  const ell = Array.from({ length: 40 }, (_, i) => { const a = i / 40 * 6.283; return [34 * Math.cos(a + t), 30 * Math.sin(a + t)]; });
  put(g, off(4), S(G.prismOf(F(4), ell.map(([u, v]) => [u * .98, v * .98]).map(([u, v]) => [u, v]), 0, 10, P), { tone: 'hi', lit: true }) + Dt(ell.filter((_, i) => i % 2 === 0).map(([u, v]) => at(G.add3(off(4), [10, u * 1.02, v * 1.02]))), { size: 1.8, tone: 'hi' }), 4, 36);
  // 5 flexspline: thin cup with external teeth
  const Fc = F(5);
  put(g, off(5), S(G.lathe([[0, 0], [0, 38], [24, 37], [26, 40], [32, 40], [32, 36], [4, 34], [4, 0]], Fc, P, { fill: 'hull' }), { tone: 'hi' }) + L(G.ribsOf(Fc, 26, 32, 40, 72, P, { phase: t * .5 }), { tone: 'mid' }), 5, 40);
  // 6 circular spline: rigid ring, internal teeth, bolt circle
  put(g, off(6), S(G.ringBand(0, 12, 41, 54, F(6), P), { tone: 'mid' }) + Dt(G.dotsOf(Fe(6, 12), 0, 48, 12, P, { all: true }), { size: 2.4, tone: 'hi' }) + L(G.spokesOf(Fe(6, 12), 0, 41, 44, 74, P), { tone: 'mid' }), 6, 54);
  // 7 crossed roller bearing
  const rollers = []; for (let i = 0; i < 22; i++) { const a = i / 22 * 6.283; const p = G.add3(off(7), [10, 44 * Math.cos(a), 44 * Math.sin(a)]); rollers.push(at(p)); }
  put(g, off(7), S(G.ringBand(0, 10, 32, 56, F(7), P), { tone: 'hi' }) + Dt(rollers, { size: 2.6, tone: 'mid' }), 7, 56);
  // 8 output flange
  put(g, off(8), S(G.disc(0, 10, 46, F(8), P, { bevel: .8 }), { tone: 'hi' }) + Dt(G.dotsOf(Fe(8, 10), 0, 34, 10, P, { all: true }), { size: 2.6, tone: 'hi' }) + S(G.disc(10, 18, 14, F(8), P), { ...BLK }), 8, 46);
  // 9 absolute encoder disc on the far end (behind housing, shown at -x)
  const oe = [HIP[0] - 40 - e * 30, HIP[1], HIP[2]];
  put(g, oe, S(G.disc(0, 3, 30, frX(oe), P), { tone: 'mid' }) + L(G.spokesOf(frX(ad(oe, [3, 0, 0])), 0, 18, 28, 48, P, { phase: t }), { tone: 'mid' }), -1, 30);
  // torque path: rotor → wave generator → flexspline → output
  put(g, off(8), L(k.pathOf([off(2), off(4), off(5), ad(off(8), [18, 0, 0]), ad(off(8), [18, 30 * Math.cos(t), 30 * Math.sin(t)])].map(at)), { tone: 'red', className: 'force' }), 60, 1);
  return ITEMS;
}

// ---- v6 hand: shaped phalanx shells, clevis knuckles, palm with thenar mass, fingertip pads ----
const LAT = [1, 0, 0];
const segFrame = (a, b) => { const ax = G.unit3(G.sub3(b, a)); const v = G.unit3(G.cross3(LAT, ax)); return G.frameOf(a, ax, LAT, v); };
const sup = (w, h, n = 20, p = 3) => Array.from({ length: n }, (_, i) => { const a = i / n * 6.283, c = Math.cos(a), s = Math.sin(a); return [w * Math.sign(c) * Math.abs(c) ** (2 / p), h * Math.sign(s) * Math.abs(s) ** (2 / p) + (s > 0 ? h * .12 : 0)]; });
const inF = (F, s, u, v) => G.add3(F.o, G.add3(mu(F.a, s), G.add3(mu(F.u, u), mu(F.v, v))));
function phalanx(g, a, b, r, last) {
  const F = segFrame(a, b), len = G.len3(G.sub3(b, a));
  const s0 = r * .55, s1 = len - (last ? 0 : r * .55), sEnd = last ? s1 - r * .6 : s1;
  const sec = sup(r * .86, r * .74, 24, 2.3);
  let svg = S(G.prismOf(F, sec, s0, sEnd, P), { tone: 'hi', inner: L(k.pathOf([[-r * .7, r * .9], [r * .7, r * .9]].map(([u, v]) => at(inF(F, (s0 + sEnd) / 2, u, v)))), { tone: 'faint' }) });
  if (last) {
    const tip = inF(F, sEnd, 0, 0);
    svg += S(G.solidOf([[0, r * .84], [r * .3, r * .8, 1], [r * .62, r * .5, 1], [r * .8, 0]], G.frameOf(tip, F.a, F.u, F.v), P), { tone: 'hi' });
    put(g, inF(F, len * .55, 0, -r * .6), S(G.sphereOf(inF(F, len * .55, 0, -r * .5), r * .64, P), { tone: 'mid', className: 'pad' }), -.3, r);
  }
  put(g, G.lerp3(a, b, .5), svg, .2, r);
}
function clevis(g, p, r) {
  let svg = '';
  for (const sx of [-1, 1]) svg += S(G.disc(-.9, .9, r * .62, frX(ad(p, [sx * r * .86, 0, 0])), P), { ...BLK });
  svg += S(G.disc(r * .9, r * 1.08, r * .24, frX(p), P), { tone: 'hi' }) + Dt([at(ad(p, [r * 1.08, 0, 0]))], { size: 1.1, tone: 'hi' });
  put(g, p, svg, .7, r);
}
function palm(g, w) {
  const F = frZ(ad(w, [0, 0, -13]));
  const out = [[-40, 6], [-46, 26], [-50, 44], [-46, 70], [-42, 92], [-24, 100], [0, 102], [22, 101], [40, 96], [46, 70], [46, 30], [42, 8], [20, 0], [-20, 0]];
  put(g + 'shell', ad(w, [0, 50, 0]), S(G.prismOf(F, out, 0, 26, P), { tone: 'hi', inner: L(k.pathOf([[-38, 86], [40, 86]].map(([x, y]) => at(ad(w, [x, y, 13.2])))), { tone: 'faint' }) }), 0, 52);
  put(g + 'shell', ad(w, [0, 50, 15]), S(G.prismOf(frZ(ad(w, [0, 0, 13])), out.map(([x, y]) => [x * .8, 12 + (y - 12) * .82]), 0, 5, P), { ...BLK }) + boltsAt([[-28, 24], [28, 24], [-28, 76], [28, 76]].map(([x, y]) => ad(w, [x, y, 18.4])), 1.8), .4, 44);
  put(g + 'shell', ad(w, [-30, 38, -16]), S(G.solidOf([[0, 4], [8, 13, 1], [30, 16, 1], [52, 9, 1], [58, 2]], G.frameOf(ad(w, [-34, 8, -16]), G.unit3([.25, 1, 0]), [0, 0, 1], G.unit3([1, -.25, 0])), P), { tone: 'hi' }), -.4, 20);
  put(g + 'shell', ad(w, [34, 50, -14]), S(G.solidOf([[0, 3], [8, 9, 1], [60, 9, 1], [70, 3]], G.frameOf(ad(w, [36, 18, -14]), [0, 1, 0], [0, 0, 1], [1, 0, 0]), P), { tone: 'hi' }), -.4, 12);
  put(g + 'shell', ad(w, [0, 2, 0]), S(G.disc(-2, 8, 30, frY(w), P, { bevel: .6 }), { ...BLK }), -.2, 30);
}
let HONLY = null;
function handItems(g, t, mode) {
  const w = WRIST;
  if (mode === 'hand.gripper') return gripperItems(g, Array.isArray(t) ? t.reduce((a, b) => a + b) / t.length : t);
  const H = handGeom(t, mode);
  if (HONLY == null || HONLY === 'palm') palm(g, w);
  if (HONLY === 'palm') return H;
  const chains = [...H.fingers, H.thumb].map((c, i) => (HONLY == null || HONLY === i ? c : null));
  if (mode === 'hand.geared') {
    chains.forEach((pts, fi) => { if (!pts) return; for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1], F = segFrame(a, b), len = G.len3(G.sub3(b, a)), r = fi === 4 ? 10 : 9 - i;
      put(g, G.lerp3(a, b, .5), S(G.prismOf(F, [[-r, -r * .8], [r, -r * .8], [r, r * .8], [-r, r * .8]], 3, len * .72, P), { ...BLK, inner: L(k.pathOf([[-r, r * .81], [r, r * .81]].map(([u, v]) => at(inF(F, len * .2, u, v)))), { tone: 'mid' }) }), .2, r);
      put(g, G.lerp3(a, b, .85), S(G.prismOf(F, [[-r - 2, -r * .5], [-r - .5, -r * .5], [-r - .5, r * .5], [-r - 2, r * .5]], len * .62, len + 2, P), { tone: 'hi' }) + S(G.prismOf(F, [[r + .5, -r * .5], [r + 2, -r * .5], [r + 2, r * .5], [r + .5, r * .5]], len * .62, len + 2, P), { tone: 'hi' }), .3, r);
      put(g, a, S(G.disc(r, r + 3, r * .62, frX(a), P), { tone: 'hi' }) + L(G.spokesOf(frX(ad(a, [r + 3, 0, 0])), 0, 1.5, r * .55, 4, P, { phase: (Array.isArray(t) ? t[fi] : t) * 3 }), { tone: 'mid' }), .8, r);
    } });
    return H;
  }
  if (mode === 'hand.linkage') {
    chains.forEach((pts, fi) => {
      if (!pts) return;
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1], F = segFrame(a, b), len = G.len3(G.sub3(b, a)), r = fi === 4 ? 9 : 8 - i * .8;
        put(g, G.lerp3(a, b, .5), S(G.prismOf(F, sup(r * .9, r * .55, 16, 4), r * .4, len - (i === pts.length - 2 ? 0 : r * .4), P), { tone: 'hi' }), .2, r);
        if (i < pts.length - 2) clevis(g, b, r);
      }
      clevis(g, pts[0], fi === 4 ? 10 : 9);
      const F1 = segFrame(pts[0], pts[1]), crank = inF(F1, -14, 0, -12), pin = G.add3(pts[1], G.add3(mu(F1.v, -9), mu(F1.a, -6)));
      const F2 = segFrame(pts[1], pts[2]), pin2 = G.add3(pts[1], mu(F2.v, 8)), pin3 = inF(F2, G.len3(G.sub3(pts[2], pts[1])) - 8, 0, 7);
      const sh = (p) => at(ad(p, [6, 0, 0]));
      put(g, G.lerp3(crank, pin, .5), L(k.pathOf([crank, pin].map(sh)) + k.pathOf([pin2, pin3].map(sh)), { tone: 'hi', className: 'link' }) + Dt([crank, pin, pin2, pin3].map(sh), { size: 2.4, tone: 'hi' }), 3, 10);
    });
    return H;
  }
  chains.forEach((pts, fi) => {
    if (!pts) return;
    const r0 = fi === 4 ? 9.5 : 8.2;
    for (let i = 0; i < pts.length - 1; i++) phalanx(g, pts[i], pts[i + 1], r0 - i * .9, i === pts.length - 2);
    for (let i = 0; i < pts.length - 1; i++) clevis(g, pts[i], r0 - i * .9 + .6);
  });
  return H;
}
const slabP = (pl, z, h) => G.prismOf(frZ([0, 0, z]), k.roundedPlan(pl, 4), 0, h, P);
function gripperItems(g, t) {
  const w = WRIST, gap = 52 - 38 * t;
  put(g, ad(w, [0, 4, 0]), S(G.disc(0, 14, 40, frY(w), P, { bevel: .8 }), { tone: 'hi' }) + Dt(G.dotsOf(frY(ad(w, [0, 14, 0])), 0, 32, 8, P, { all: true }), { size: 2.2, tone: 'hi' }), 0, 40);
  const hb = { x: w[0] - 70, y: w[1] + 14, w: 140, d: 46, r: 12 };
  put(g + 'shell', ad(w, [0, 37, 0]), S(slabP(hb, w[2] - 26, 52), { ...BLK }) + boltsAt([[-58, 18], [58, 18], [-58, 54], [58, 54]].map(([x, y]) => ad(w, [x, y, 26.5])), 2.2), 0, 70);
  put(g + 'shell', ad(w, [0, 64, 22]), S(slabP({ x: w[0] - 66, y: w[1] + 60, w: 132, d: 14, r: 3 }, w[2] + 10, 10), { tone: 'hi' }), 1, 66);
  put(g, ad(w, [0, 67, 0]), S(G.disc(-62, 62, 5, frX(ad(w, [0, 67, 0])), P), { tone: 'mid' }) + L(G.ribsOf(frX(ad(w, [-62, 67, 0])), 4, 60, 5, 18, P, { twist: 8 }) + G.ribsOf(frX(ad(w, [-62, 67, 0])), 64, 120, 5, 18, P, { twist: -8 }), { tone: 'hi' }), 2, 62);
  for (const sx of [-1, 1]) {
    const x0 = w[0] + sx * gap;
    put(g, [x0, w[1] + 66, w[2]], S(slabP({ x: x0 - 11, y: w[1] + 56, w: 22, d: 22, r: 3 }, w[2] - 18, 36), { tone: 'hi', lit: true }) + boltsAt([[x0 - 5, w[1] + 62, w[2] + 18], [x0 + 5, w[1] + 62, w[2] + 18]], 1.8), 3, 22);
    const tipX = x0 - sx * (4 + 10 * t), backX = x0 + sx * 18;
    const tri = [[x0 - w[0], 0], [tipX - w[0], 92], [backX - w[0], 0]];
    const Fz = G.frameOf([w[0], w[1] + 78, w[2] - 12], [0, 0, 1], [1, 0, 0], [0, 1, 0]);
    const bars = [.2, .4, .6, .8].map((q) => k.pathOf([[x0 + (tipX - x0) * q, 92 * q], [backX + (tipX - backX) * q * .92, 92 * q * .92]].map(([x, y]) => at([x, w[1] + 78 + y, w[2] + 12.3])))).join('');
    put(g, [x0, w[1] + 120, w[2]], S(G.prismOf(Fz, tri, 0, 24, P), { tone: 'hi', className: 'finray' }) + L(bars, { tone: 'mid' }), 4 + sx, 40);
  }
  return null;
}
export function forearmInner(sel, t) {
  ITEMS = [];
  const tA = t; if (Array.isArray(t)) t = t.reduce((a, b) => a + b) / t.length;
  const H = handGeom(tA, sel), g = 'inner';
  if (sel === 'hand.gripper') {
    const F = frY([LX, 120, 1110]);
    put(g, [LX, 160, 1110], S(G.disc(0, 70, 22, F, P), { ...BLK }) + L(G.ribsOf(F, 6, 64, 22, 18, P, { seams: true }), { tone: 'mid' }), 0, 24);
    put(g, [LX, 235, 1110], S(G.disc(70, 110, 16, F, P), { tone: 'mid' }) + L(G.ribsOf(F, 72, 108, 16, 30, P), { tone: 'hi' }) + S(G.disc(110, 170, 6, F, P), { tone: 'hi' }), 1, 18);
    put(g, [LX, 300, 1110], S(G.disc(-6, 6, 14, frY([LX, 304, 1110]), P), { tone: 'hi', lit: true }) + L(G.ribsOf(frY([LX, 298, 1110]), 0, 12, 14, 20, P), { tone: 'mid' }), 2, 14);
    put(g, [LX, 340, 1135], L(k.pathOf([[LX, 170, 1110], [LX, 367, 1110], [LX + 52 - 38 * t, 367, 1110]].map(at)) + k.pathOf([[LX, 367, 1110], [LX - 52 + 38 * t, 367, 1110]].map(at)), { tone: 'red', className: 'force' }), 8, 1);
    return ITEMS;
  }
  if (sel === 'hand.tendon') {
    [-18, 0, 18].forEach((dx, i) => {
      const F = frY([LX + dx, 70 + i * 22, 1104 + (i % 2) * 6]);
      put(g, [LX + dx, 110, 1104], S(G.disc(0, 64, 11, F, P), { ...BLK }) + L(G.ribsOf(F, 4, 60, 11, 10, P, { seams: true }), { tone: 'mid' }), i * .1, 12);
      put(g, [LX + dx, 190, 1104], S(G.disc(64, 70, 13, F, P), { tone: 'mid' }) + S(G.disc(70, 80, 15, F, P), { tone: 'hi', lit: true }) + L(G.spokesOf(frY([LX + dx, 70 + i * 22 + 80, 1104 + (i % 2) * 6]), 0, 4, 13, 6, P, { phase: t * 4 }), { tone: 'mid' }), 1, 15);
    });
    const lines = H.fingers.concat([H.thumb]).map((pts, i) => { const sp = [LX - 18 + (i % 3) * 18, 70 + (i % 3) * 22 + 75, 1104]; return k.pathOf([sp, [pts[0][0], 286, 1100], ...pts.map((p, j) => ad(p, [0, 0, -7 + j * .5]))].map(at)); }).join('');
    const ext = H.fingers.map((pts) => k.pathOf([[pts[0][0], 250, 1122], ...pts.map((p) => ad(p, [0, 0, 8]))].map(at))).join('');
    put(g, [LX, 330, 1150], L(lines, { tone: 'red', className: 'force' }) + L(ext, { tone: 'red', className: 'force thin' }), 50, 1);
    return ITEMS;
  }
  if (sel === 'hand.linkage') {
    H.fingers.concat([H.thumb]).forEach((pts, i) => {
      const x = pts[0][0], isT = i === 4, a = isT ? [LX - 30, 300, 1098] : [x, 290, 1100], dir = isT ? G.unit3([-.2, 1, 0]) : [0, 1, 0], F = fr(a, dir);
      const nut = 34 + 14 * t;
      put(g, ad(a, mu(dir, 18)), S(G.disc(0, 26, 6.5, F, P), { ...BLK }) + L(G.ribsOf(F, 2, 24, 6.5, 8, P, { seams: true }), { tone: 'mid' }), i * .1, 7);
      put(g, ad(a, mu(dir, 45)), S(G.disc(26, 62, 2.4, F, P), { tone: 'mid' }) + L(G.ribsOf(F, 27, 61, 2.4, 10, P, { twist: 6 }), { tone: 'hi' }), 1 + i * .1, 3);
      put(g, ad(a, mu(dir, nut)), S(G.disc(nut - 4, nut + 4, 5, F, P), { tone: 'hi', lit: true }), 2 + i * .1, 5);
      const F1 = segFrame(pts[0], pts[1]), crank = inF(F1, -14, 0, -12);
      put(g, crank, L(k.pathOf([ad(a, mu(dir, nut)), crank].map(at)), { tone: 'red', className: 'force' }), 40, 1);
    });
    return ITEMS;
  }
  // geared (LEAP-type): two wrist servos in the forearm (dark cases, horn + spline), a daisy-chained servo bus to every
  // knuckle servo, and the output spur-gear stage at the wrist; bus in thin vermilion, torque path in vermilion
  const servo = (o, dir, w, l, h, key) => { const F = fr(o, dir);
    put(g, o, S(G.prismOf(F, [[-w, -h], [w, -h], [w, h], [-w, h]].map(([u, v]) => [u, v]), 0, l, P), { ...BLK, inner: L(k.pathOf([[-w, h + .1], [w, h + .1]].map(([u, v]) => at(inF(F, l * .3, u, v)))), { tone: 'mid' }) }) +
      S(G.prismOf(F, [[-w - 2, -h * .5], [-w, -h * .5], [-w, h * .5], [-w - 2, h * .5]], l * .15, l * .85, P), { tone: 'mid' }) +
      boltsAt([[-w * .6, h + .2, l * .1], [w * .6, h + .2, l * .1], [-w * .6, h + .2, l * .9], [w * .6, h + .2, l * .9]].map(([u, v, s_]) => inF(F, s_, u, v)), 1.4), key, Math.max(w, l) / 2);
    const hub = inF(F, l * .78, 0, h); put(g, hub, S(G.disc(0, 3, w * .7, G.frameOf(hub, F.v, F.a, F.u), P), { tone: 'hi', lit: true }) + L(G.spokesOf(G.frameOf(G.add3(hub, mu(F.v, 3.2)), F.v, F.a, F.u), 0, 1.5, w * .62, 6, P, { phase: t * 3 }), { tone: 'mid' }), key + .5, w); };
  servo([LX - 22, 150, 1104], [0, 1, 0], 15, 46, 12, 0); servo([LX + 22, 196, 1104], [0, 1, 0], 15, 46, 12, .1);
  // spur stage: driver gear on servo 2, idler, output gear on the wrist yaw axis
  [[LX + 22, 246, 1122, 12, 16], [LX, 258, 1122, 8, 11], [LX - 18, 274, 1122, 15, 20]].forEach(([x, y, z, r, n], i) => { const F = frZ([x, y, z]); put(g, [x, y, z], S(G.disc(0, 6, r, F, P), { tone: i === 1 ? 'mid' : 'hi' }) + L(G.ribsOf(F, 0, 6, r, n, P), { tone: 'mid' }) + Dt([at([x, y, z + 6])], { size: 1.6, tone: 'hi' }), 3 + i * .2, r); });
  // knuckle servos: one per MCP (side-mounted, horn on the flexion axis)
  const bus = [[LX - 22, 140, 1118], [LX - 22, 198, 1120], [LX + 22, 244, 1120]];
  H.fingers.concat([H.thumb]).forEach((pts, i) => { const p0 = pts[0], dir = G.unit3(G.sub3(pts[1], pts[0])); servo(G.add3(p0, mu(dir, -26)), dir, 8, 22, 7, 4 + i * .1); bus.push(ad(G.add3(p0, mu(dir, -16)), [0, 0, 9])); });
  put(g, [LX, 260, 1150], L(k.pathOf(bus.map(at)), { tone: 'red', className: 'force thin' }) + Dt(bus.slice(3).map(at), { size: 2, tone: 'hi' }), 60, 1);
  put(g, [LX, 240, 1150], L(k.pathOf([[LX + 22, 246, 1130], [LX, 258, 1130], [LX - 18, 274, 1130], [LX - 18, 300, 1124]].map(at)), { tone: 'red', className: 'force' }), 61, 1);
  return ITEMS;
}

// ---- v6 perception routes ----
export function sensorInner(sel, t) {
  ITEMS = [];
  const g = 'inner';
  if (sel === 'perception.contact') {
    // vision-based tactile fingertip (GelSight-type), exploded along the pad normal:
    // tip shell (cut) → camera + flex → LED ring frame → acrylic window → elastomer gel with markers + reflective skin → contact object
    const H = handGeom(.25, 'hand.tendon'), a = H.fingers[1][2], b = H.fingers[1][3];
    const F = segFrame(a, b), len = G.len3(G.sub3(b, a)), n = mu(F.v, -1), base = inF(F, len * .5, 0, -6);
    const Fn = (d) => G.frameOf(G.add3(base, mu(n, d)), n, F.u, F.a);
    const gap = 13 + 4 * t; const L_ = (i) => i * gap;
    // 0: open tip housing (cup facing the pad), black interior
    put(g, G.add3(base, mu(n, L_(0))), S(G.lathe([[-8, 0], [-8, 9], [2, 9], [2, 7.6], [-6.5, 7.6], [-6.5, 0]], Fn(L_(0)), P, { fill: 'hull' }), { tone: 'hi' }) + S(G.disc(-6.4, -5, 7.4, Fn(L_(0)), P), { ...BLK }), 0, 10);
    // 1: camera module + lens + flex tail
    put(g, G.add3(base, mu(n, L_(1))), S(k.slabOf({ x: 0, y: 0, w: 1, d: 1, r: 0 }, 0, 0, P), { tone: 'hi' }).slice(0, 0) + S(G.disc(-1, 1, 6.5, Fn(L_(1)), P), { tone: 'mid', className: 'pcb' }) + S(G.solidOf([[1, 3.4], [4, 3.4, 1], [4.4, 2.3, 1], [6, 2.3]], Fn(L_(1)), P), { ...BLK, lit: true }) + L(G.circleOf(Fn(L_(1) + 6), 0, 1.3, P), { tone: 'hi' }), 1, 7);
    // 2: LED ring frame (R/G/B LEDs)
    const ledPts = []; for (let i = 0; i < 6; i++) ledPts.push(G.pointOf(Fn(L_(2) + 1.2), 0, 5.6, i / 6 * 6.283));
    put(g, G.add3(base, mu(n, L_(2))), S(G.ringBand(-1, 1.2, 4.6, 7.4, Fn(L_(2)), P), { tone: 'hi' }) + ledPts.map((q, i) => `<circle class="led led${i % 3}" cx="${at(q)[0].toFixed(1)}" cy="${at(q)[1].toFixed(1)}" r="1.5"/>`).join(''), 2, 8);
    // 3: acrylic window
    put(g, G.add3(base, mu(n, L_(3))), S(G.disc(-.8, .8, 7.2, Fn(L_(3)), P), { tone: 'hi', className: 'glass' }), 3, 8);
    // 4: gel + markers, dented by the object (press with t)
    const press = 2.2 * t, mk = [];
    for (let rI = 0; rI < 3; rI++) for (let i = 0; i < (rI ? 8 * rI : 1); i++) { const rr = rI * 2.4, ang = i / (8 * rI || 1) * 6.283; const dz = 3 - press * Math.max(0, 1 - rr / 5); mk.push(at(G.pointOf(Fn(L_(4)), dz + .05, rr, ang))); }
    put(g, G.add3(base, mu(n, L_(4))), S(G.solidOf([[0, 7.2], [1.4, 7.2, 1], [2.6, 6.2, 1], [3 - press * .2, 4.4, 1], [3 - press, 0]], Fn(L_(4)), P), { tone: 'mid', className: 'gel' }) + Dt(mk, { size: .8, tone: 'hi' }), 4, 8);
    // 5: contact object (sphere) and the force path through the stack to the phalanx
    const ob = G.add3(base, mu(n, L_(4) + 8.2 - press));
    put(g, ob, S(G.sphereOf(ob, 5, P), { tone: 'mid' }), 6, 6);
    put(g, ob, L(k.pathOf([G.add3(ob, mu(n, 16)), ob, G.add3(base, mu(n, L_(4))), base, inF(F, len * .5, 0, 0)].map(at)), { tone: 'red', className: 'force' }) + L(k.pathOf([G.add3(base, mu(n, L_(1))), base].map(at)) , { tone: 'mid', dashed: true }), 60, 1);
    // flex PCB back along the finger to the palm
    put(g, a, L(k.pathOf([G.add3(base, mu(n, L_(1))), a, H.fingers[1][1], H.fingers[1][0], ad(WRIST, [10, 90, 6])].map((p) => at(ad(p, [0, 0, -2])))), { tone: 'hi', className: 'link' }), 40, 1);
    return ITEMS;
  }
  if (sel === 'perception.proprioception') {
    // elbow joint-sensing stack exploded along +x: motor-side optical encoder (code disc + read-head PCB),
    // output-side magnetic encoder (multipole ring + Hall board) for dual-encoder absolute position,
    // spoked strain-gauge torque sensor with bridge amp, output flange; IMU board on the torso frame with vermilion axes
    const c0 = [LX + 50, 0, 1110], X = (i) => ad(c0, [18 + i * (34 + 10 * t), 0, 0]), Fx = (p, d = 0) => frX(ad(p, [d, 0, 0]));
    const chip = (x, y, z, w, d, h, o) => S(k.slabOf({ x, y, w, d, r: .6 }, z, h, P, 2, .3), o);
    // 0 motor rear cap / bearing
    put(g, X(0), S(G.ringBand(0, 8, 14, 42, Fx(X(0)), P), { ...BLK }) + Dt(G.dotsOf(Fx(X(0), 8), 0, 36, 8, P, { all: true }), { size: 1.8, tone: 'hi' }) + S(G.disc(0, 14, 9, Fx(X(0)), P), { tone: 'hi' }), 0, 42);
    // 1 optical code disc: 4 tracks (binary) + index
    let tracks = ''; for (let j = 0; j < 4; j++) tracks += L(G.spokesOf(Fx(X(1), 2.2), 0, 14 + j * 6, 18.5 + j * 6, 8 << j, P, { phase: t * 2 }), { tone: 'hi' });
    put(g, X(1), S(G.disc(0, 2, 40, Fx(X(1)), P), { tone: 'mid', className: 'glass' }) + tracks + L([14, 20, 26, 32, 38].map((rr) => G.circleOf(Fx(X(1), 2.2), 0, rr, P)).join(''), { tone: 'mid' }) + S(G.disc(-4, 4, 8, Fx(X(1)), P), { tone: 'hi' }), 1, 40);
    // 2 read-head PCB (annular) with LED + photodiode array straddling the tracks
    put(g, X(2), chip(X(2)[0], -14, 1110 + 18, 3, 28, 30, { tone: 'mid', className: 'pcb' }) + chip(X(2)[0] - 3, -6, 1110 + 24, 3, 12, 10, { ...BLK, lit: true }) + chip(X(2)[0] + 3, -8, 1110 + 38, 3, 16, 8, { ...BLK }), 2, 30);
    // 3 multipole magnet ring (alternating poles) + Hall sensor board
    const poles = []; for (let i = 0; i < 24; i++) { const a0 = i / 24 * 6.283, a1 = (i + 1) / 24 * 6.283, F_ = Fx(X(3), 6); if (i % 2) poles.push(k.pathOf([G.pointOf(F_, 0, 30, a0), G.pointOf(F_, 0, 40, a0), G.pointOf(F_, 0, 40, a1), G.pointOf(F_, 0, 30, a1)].map(at), true)); }
    put(g, X(3), S(G.ringBand(0, 6, 30, 40, Fx(X(3)), P), { tone: 'hi' }) + `<path class="iso-fill pole" d="${poles.join('')}" style="fill:#3e3e42"/>`, 3, 40);
    put(g, ad(X(3), [14, 0, 0]), chip(X(3)[0] + 12, -12, 1110 + 30, 3, 24, 22, { tone: 'mid', className: 'pcb' }) + chip(X(3)[0] + 9, -5, 1110 + 32, 3, 10, 8, { ...BLK }), 3.5, 26);
    // 4 torque sensor: hub + 4 flexure spokes + outer ring; strain gauges and bridge amp
    const ts = X(4.6);
    put(g, ts, S(G.ringBand(0, 10, 36, 46, frX(ts), P), { tone: 'hi' }) + S(G.disc(0, 10, 13, frX(ts), P), { tone: 'hi' }) + Dt(G.dotsOf(frX(ad(ts, [10, 0, 0])), 0, 41, 10, P, { all: true }), { size: 2, tone: 'hi' }) + Dt(G.dotsOf(frX(ad(ts, [10, 0, 0])), 0, 8, 4, P, { all: true }), { size: 1.6, tone: 'mid' }), 4, 46);
    const sp = []; for (let i = 0; i < 4; i++) { const a = i * 1.5708 + .785, c = Math.cos(a), s_ = Math.sin(a); sp.push(G.prismOf(frX(ts), [[13 * c - 3.5 * s_, 13 * s_ + 3.5 * c], [36 * c - 3.5 * s_, 36 * s_ + 3.5 * c], [36 * c + 3.5 * s_, 36 * s_ - 3.5 * c], [13 * c + 3.5 * s_, 13 * s_ - 3.5 * c]], 1, 9, P)); }
    put(g, ad(ts, [5, 0, 0]), sp.map((q) => S(q, { tone: 'mid' })).join('') + [0, 1, 2, 3].map((i) => { const a = i * 1.5708 + .785; const p = at(ad(ts, [9.5, 24 * Math.cos(a), 24 * Math.sin(a)])); return `<rect class="gauge" x="${(p[0] - 4).toFixed(1)}" y="${(p[1] - 2.5).toFixed(1)}" width="8" height="5"/>`; }).join(''), 5, 40);
    put(g, ad(ts, [6, 0, 50]), chip(ts[0] + 2, -8, 1110 + 46, 8, 16, 10, { tone: 'mid', className: 'pcb' }) + chip(ts[0] + 4, -4, 1110 + 56, 4, 8, 3, { ...BLK }), 5.5, 10);
    // 5 output flange
    const fo = X(6.2);
    put(g, fo, S(G.disc(0, 8, 42, frX(fo), P, { bevel: .8 }), { tone: 'hi' }) + Dt(G.dotsOf(frX(ad(fo, [8, 0, 0])), 0, 32, 8, P, { all: true }), { size: 2.2, tone: 'hi' }) + S(G.disc(8, 16, 12, frX(fo), P), { ...BLK }), 6, 42);
    // axis + explode guide, torque path, signal harness back to the joint controller
    put(g, X(3), L(k.pathOf([ad(c0, [-10, 0, 0]), ad(fo, [30, 0, 0])].map(at)), { tone: 'mid', dashed: true }), -1, 1);
    put(g, fo, L(k.pathOf([X(0), ts, ad(fo, [16, 0, 0]), ad(fo, [16, 30 * Math.cos(t * 2), 30 * Math.sin(t * 2)])].map(at)), { tone: 'red', className: 'force' }), 60, 1);
    // IMU board on the torso frame
    const im = [200, 70, 1190];
    put(g, im, S(k.slabOf({ x: im[0] - 22, y: im[1] - 16, w: 44, d: 32, r: 3 }, im[2], 3, P, 2, .3), { tone: 'mid', className: 'pcb' }) + S(k.slabOf({ x: im[0] - 7, y: im[1] - 7, w: 14, d: 14, r: 1.5 }, im[2] + 3, 4, P, 2, .3), { ...BLK, lit: true }) + chip(im[0] + 10, im[1] - 12, im[2] + 3, 8, 6, 2, { ...BLK }) + boltsAt([[im[0] - 18, im[1] - 12, im[2] + 3], [im[0] + 18, im[1] + 12, im[2] + 3]], 1.4), 6, 25);
    put(g, im, L(k.pathOf([ad(im, [0, 0, 8]), ad(im, [36, 0, 8])].map(at)) + k.pathOf([ad(im, [0, 0, 8]), ad(im, [0, 36, 8])].map(at)) + k.pathOf([ad(im, [0, 0, 8]), ad(im, [0, 0, 44])].map(at)), { tone: 'red', className: 'force' }), 70, 1);
    put(g, ts, L(k.pathOf([ad(X(2), [2, 0, 46]), [X(2)[0], 0, 1200], [im[0] + 20, im[1], im[2]]].map(at)) + k.pathOf([ad(ts, [6, 0, 56]), [ts[0], 0, 1214], [im[0] + 20, im[1], im[2]]].map(at)), { tone: 'red', className: 'force thin' }), 60, 1);
    return ITEMS;
  }
  return ITEMS;
}
// vision: depth-camera module behind the face plate — IR projector (dot pattern), two IR imagers, RGB camera, board, cooling; plus rays
export function headInner(sel, t = .6) {
  // depth-camera module pulled forward out of the visor and exploded along +y:
  // rear board (depth ASIC, LPDDR, FPC) → sensor board (2 IR imagers + RGB sensor dies) → lens barrels (IR, IR, RGB) + VCSEL projector with DOE
  // → IR-pass cover glass; plus a spinning lidar exploded above the crown (base+motor, rotor with emitter/receiver optics, cap)
  ITEMS = [];
  const g = 'inner', z0 = 1640, e = .4 + t, Y = (i) => 70 + i * 26 * e;
  const chip = (x, y, z, w, h, d, o) => S(k.slabOf({ x, y, w, d, r: .8 }, z, h, P, 2, .3), o);
  // 0 rear board
  put(g, [0, Y(0), z0], S(k.slabOf({ x: -66, y: Y(0) - 5, w: 132, d: 5, r: 3 }, z0 - 22, 44, P, 3, .4), { tone: 'mid', className: 'pcb' }) + chip(-14, Y(0), z0 - 12, 26, 24, 3, { ...BLK, lit: true }) + chip(18, Y(0), z0 - 10, 14, 10, 2.4, { ...BLK }) + chip(18, Y(0), z0 + 4, 14, 10, 2.4, { ...BLK }) + chip(-56, Y(0), z0 - 16, 28, 8, 1.4, { tone: 'hi', className: 'nickel' }) + boltsAt([[-60, Y(0), z0 + 16], [60, Y(0), z0 + 16]], 1.8), 0, 70);
  // 1 sensor board with three dies
  put(g, [0, Y(1), z0], S(k.slabOf({ x: -62, y: Y(1) - 4, w: 124, d: 4, r: 3 }, z0 - 18, 36, P, 3, .4), { tone: 'mid', className: 'pcb' }) + [[-42, 9], [42, 9], [16, 7]].map(([x, w]) => chip(x - w, Y(1), z0 - w, w * 2, w * 2, 1.6, { ...BLK }) + chip(x - w * .55, Y(1) + 1.6, z0 - w * .55, w * 1.1, w * 1.1, .6, { tone: 'mid', className: 'glass' })).join(''), 1, 64);
  // 2 lens barrels + projector
  const lens = (x, r) => { const o = [x, Y(2), z0], F = frY(o); put(g, ad(o, [0, 8, 0]), S(G.solidOf([[0, r + 3], [5, r + 3, 1], [6, r + 1, 1], [16, r + 1, 1], [17, r * .8]], F, P), { ...BLK }) + L(G.ribsOf(F, 7, 15, r + 1, 18, P), { tone: 'mid' }) + S(G.disc(17, 18.5, r * .78, F, P), { tone: 'mid', className: 'glass' }) + L(G.circleOf(frY(ad(o, [0, 18.6, 0])), 0, r * .4, P), { tone: 'hi' }), 2, r + 3); };
  lens(-42, 8); lens(42, 8); lens(16, 6.5);
  const pj = [-12, Y(2), z0];
  put(g, ad(pj, [0, 6, 0]), S(k.slabOf({ x: -22, y: Y(2), w: 20, d: 12, r: 2 }, z0 - 9, 18, P, 2, .4), { tone: 'hi' }) + S(k.slabOf({ x: -18, y: Y(2) + 12, w: 12, d: 1.5, r: 1 }, z0 - 5, 10, P, 2), { tone: 'mid', className: 'glass', lit: true }) + Dt([0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => at([-16 + (i % 3) * 4, Y(2) + 13.6, z0 - 3 + Math.floor(i / 3) * 3])), { size: .9, tone: 'hi' }), 2.5, 12);
  // 3 cover glass (IR-pass) in a frame
  put(g, [0, Y(3), z0], S(k.slabOf({ x: -64, y: Y(3), w: 128, d: 3, r: 6 }, z0 - 20, 40, P, 4, .4), { tone: 'mid', className: 'glass' }) + L(k.pathOf([[-58, Y(3) + 3, z0 + 16], [-30, Y(3) + 3, z0 + 6]].map(at)), { tone: 'hi' }), 3, 66);
  // explode guides
  put(g, [0, Y(1.5), z0], L([[-62, z0 - 18], [62, z0 - 18], [62, z0 + 18], [-62, z0 + 18]].map(([x, z]) => k.pathOf([[x, Y(0), z], [x, Y(3), z]].map(at))).join(''), { tone: 'mid', dashed: true }), -1, 1);
  // structured-light dots on a target + stereo rays
  const tgt = [10, Y(3) + 190, 1650]; const dots = []; for (let i = 0; i < 60; i++) dots.push(at(ad(tgt, [((i * 37) % 15 - 7) * 9, 0, ((i * 53) % 11 - 5) * 9])));
  put(g, ad(tgt, [0, -100, 0]), L(k.pathOf([[-42, Y(2) + 19, z0], tgt, [42, Y(2) + 19, z0]].map(at)), { tone: 'red', className: 'force', dashed: true }) + L(k.pathOf([[-12, Y(2) + 14, z0], ad(tgt, [-66, 0, 48])].map(at)) + k.pathOf([[-12, Y(2) + 14, z0], ad(tgt, [66, 0, -48])].map(at)), { tone: 'red', className: 'force thin' }) + Dt(dots, { size: 2.2, tone: 'hi' }) + L(k.pathOf([[-72, 0, -54], [72, 0, -54], [72, 0, 54], [-72, 0, 54]].map((q) => at(ad(tgt, q))), true), { tone: 'mid', dashed: true }), 80, 1);
  // lidar above the crown, exploded in z
  const lc = [0, 10, 1745], Z = (i) => lc[2] + i * 17 * e;
  put(g, [0, 10, Z(0)], S(G.disc(0, 14, 28, frZ([0, 10, Z(0)]), P, { bevel: .8 }), { ...BLK }) + S(G.ringBand(14, 20, 6, 16, frZ([0, 10, Z(0)]), P), { tone: 'hi' }) + L(G.spokesOf(frZ([0, 10, Z(0) + 20]), 0, 7, 15, 12, P), { tone: 'mid' }), 4, 28);
  put(g, [0, 10, Z(1)], S(G.disc(0, 6, 27, frZ([0, 10, Z(1) + 20]), P), { tone: 'mid', className: 'pcb' }) + chip(-14, -2, Z(1) + 26, 12, 14, 8, { tone: 'hi' }) + chip(4, -2, Z(1) + 26, 12, 14, 8, { tone: 'hi' }) + L(G.circleOf(frY([-8, -2.2, Z(1) + 33]), 0, 3.4, P) + G.circleOf(frY([10, -2.2, Z(1) + 33]), 0, 4.4, P), { tone: 'mid' }), 5, 28);
  put(g, [0, 10, Z(2.4)], S(G.lathe([[0, 28], [16, 28], [22, 22], [24, 0], [20, 0], [18, 20], [14, 24], [0, 24]], frZ([0, 10, Z(2.4) + 20]), P, { fill: 'hull' }), { tone: 'mid', className: 'glass' }), 6, 30);
  put(g, [0, 0, Z(1)], L(k.pathOf([[-8, 6, Z(1) + 33], [-70, 190, Z(1) + 33]].map(at)) + k.pathOf([[10, 6, Z(1) + 33], [-52, 196, Z(1) + 30]].map(at)), { tone: 'red', className: 'force thin', dashed: true }), 7, 1);
  return ITEMS;
}
export const BRAIN_C = [0, 0, 1660];
export function brainItems(lift) {
  ITEMS = [];
  const c = ad(BRAIN_C, [0, 0, lift]), g = 'brain', V = G.viewOf(P);
  const len = 176, ry = (s) => { const t = (s - len * .46) / (s < len * .46 ? len * .46 : len * .54); return 56 * Math.pow(Math.max(0, 1 - Math.abs(t) ** 2.3), 1 / 2.3); };
  const prof = []; for (let i = 0; i <= 28; i++) { const s = i * len / 28; prof.push([s, Math.max(.6, ry(s)), 1]); }
  let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (const sx of [-1, 1]) {
    const o = ad(c, [sx * 33, -len / 2, 0]), F = G.frameOf(o, [0, 1, 0], [1, 0, 0], [0, 0, 1]);
    const A = (ang) => (sx > 0 ? ang : Math.PI - ang);
    const P3 = (s, ang, dr = 0) => G.pointOf(F, s, Math.max(1, ry(s) + dr), A(ang));
    const vis = (s, ang) => { const p = A(ang); const nrm = [Math.cos(p), 0, Math.sin(p)]; return G.dot3(nrm, V) > .08; };
    const runs = (pts) => { const out = []; let cur = []; pts.forEach(([s, a]) => { if (s > 4 && s < len - 4 && vis(s, a)) cur.push([s, a]); else { if (cur.length > 1) out.push(cur); cur = []; } }); if (cur.length > 1) out.push(cur); return out; };
    let deep = '', rim = '', fis = '', fisR = '';
    for (let n = 0; n < 78; n++) { // meandering sulci: curvature-driven walks on the surface
      let s = 10 + rnd() * (len - 20), a = -1.15 + rnd() * 3.7, phi = rnd() * 6.283; const pts = [];
      const steps = 9 + Math.floor(rnd() * 9);
      for (let i = 0; i <= steps * 3; i++) { pts.push([s, a]); const r = Math.max(20, ry(s)); phi += .32 * Math.sin(i * .55 + n * 1.7) + (rnd() - .5) * .35; s += Math.cos(phi) * 2.2; a += Math.sin(phi) * 2.2 / r; }
      runs(pts).forEach((r) => { deep += k.pathOf(r.map(([s, a]) => at(P3(s, a, -.6)))); rim += k.pathOf(r.map(([s, a]) => at(P3(s + 1.8, a + .05, .2)))); });
    }
    // lobe boundaries: central sulcus and lateral fissure (deeper, heavier)
    const cen = Array.from({ length: 24 }, (_, i) => [len * (.55 - i * .006) + Math.sin(i * .9) * 2.5, 1.55 - i * .065]);
    const lat = Array.from({ length: 22 }, (_, i) => [len * (.18 + i * .022), -.05 + i * .02 + Math.sin(i) * .02]);
    const par = Array.from({ length: 14 }, (_, i) => [len * (.3 - i * .004) + Math.sin(i) * 2, 1.5 - i * .07]);
    [cen, lat, par].forEach((pp) => runs(pp).forEach((r) => { fis += k.pathOf(r.map(([s, a]) => at(P3(s, a, -1)))); fisR += k.pathOf(r.map(([s, a]) => at(P3(s + 2, a + .05, .3)))); }));
    // lobe tints: per-s visible angle band intersected with each lobe's (s, angle) box
    const lobes = [['f', .56, .97, -.02, 1.75], ['p', .3, .56, .1, 1.75], ['o', .03, .3, -.6, 1.75], ['t', .2, .7, -1.3, -.02]];
    let tint = '';
    lobes.forEach(([cl, s0, s1, a0, a1]) => { const lo = [], hi = [];
      for (let i = 0; i <= 24; i++) { const ss = len * (s0 + (s1 - s0) * i / 24); let mn = null, mx = null; for (let j = 0; j <= 40; j++) { const aa = a0 + (a1 - a0) * j / 40; if (vis(ss, aa)) { if (mn === null) mn = aa; mx = aa; } } if (mn !== null && mx - mn > .02) { lo.push(at(P3(ss, mn, .1))); hi.push(at(P3(ss, mx, .1))); } }
      if (lo.length > 2) tint += `<path class="lobe lobe-${cl}" d="${k.pathOf(lo.concat(hi.reverse()), true)}"/>`; });
    put(g, o, S(G.solidOf(prof, F, P, { steps: 120 }), { tone: 'hi', className: 'brainlobe', inner: tint + L(rim, { tone: 'faint' }) + L(deep, { tone: 'mid', className: 'sulcus' }) + L(fisR, { tone: 'faint' }) + L(fis, { tone: 'hi', className: 'fissure' }) }), sx * 2, 70);
  }
  // cerebellum: tucked under the occipital lobes, dropped 26 and shifted toward the camera side so its folia read; vermis ridge + dashed seat
  const cbo = ad(c, [6, -58, -64]);
  const Fc = G.frameOf(ad(cbo, [-62, 0, 0]), [1, 0, 0], [0, 1, 0], [0, 0, 1]);
  const cprof = [[0, 0], [6, 20, 1], [26, 32, 1], [52, 34, 1], [62, 30, 1], [72, 34, 1], [98, 32, 1], [118, 20, 1], [124, 0]];
  const folia = []; for (let i = 0; i < 30; i++) { const x = 6 + i * 3.9, r = Math.max(4, (() => { for (let j = 0; j < cprof.length - 1; j++) if (x >= cprof[j][0] && x <= cprof[j + 1][0]) return cprof[j][1] + (cprof[j + 1][1] - cprof[j][1]) * (x - cprof[j][0]) / (cprof[j + 1][0] - cprof[j][0]); return 4; })()); folia.push(G.arcOf(Fc, x, r + .3, P)); }
  put(g, cbo, S(G.solidOf(cprof, Fc, P, { steps: 90 }), { tone: 'mid', className: 'brainlobe cbl', inner: L(folia.join(''), { tone: 'hi', className: 'folia' }) + L(G.arcOf(Fc, 62, 31, P), { tone: 'hi', className: 'fissure' }) }), -10, 40);
  put(g, ad(c, [0, -30, -90]), S(G.solidOf([[0, 12], [20, 16, 1], [36, 19, 1], [52, 15, 1], [Math.min(lift, 110) + 70, 13]], frZ(ad(c, [0, -30, -60 - Math.min(lift, 110) - 70])), P), { tone: 'mid' }), -20, 20);
  // sagittal section, pulled out to the side: cortex layer (folded), white matter, callosum, thalamus, basal ganglia, cerebellar arbor, stem
  const xs = c[0] - 250, Q = (y, z) => at([xs, c[1] + y, c[2] + z]);
  const outline = (rr, wav, ph = 0) => Array.from({ length: 120 }, (_, i) => { const th = i / 120 * 6.283; const ex = Math.cos(th), ez = Math.sin(th); const R0 = Math.pow(Math.abs(ex) ** 2.4 + Math.abs(ez * 1.5) ** 2.4, -1 / 2.4); const r = (rr + wav * Math.sin(th * 18 + ph) + wav * .4 * Math.sin(th * 37 + ph * 2)) * R0; return Q(ex * r * 1.0, Math.max(-34, ez * r * .66) + 4); });
  const fold = k.pathOf(outline(90, 3.2), true), inner = k.pathOf(outline(81, 3.2, .35), true);
  let sec = `<path class="cortex" d="${fold}"/><path class="wm" d="${inner}"/>`;
  sec += `<path class="iso-line" data-tone="hi" d="${fold}"/><path class="iso-line" data-tone="mid" d="${inner}"/>`;
  const cc = k.pathOf([...Array(21)].map((_, i) => { const y = -52 + i * 5.2; return Q(y, 14 + 16 * Math.sin((i / 20) * Math.PI)); })) + k.pathOf([...Array(21)].map((_, i) => { const y = 48 - i * 5.2; return Q(y, 6 + 13 * Math.sin(((20 - i) / 20) * Math.PI)); }));
  sec += [87.5, 85.2, 83.1].map((rr, i) => `<path class="iso-line layer" data-tone="faint" d="${k.pathOf(outline(rr, 3.2, .1 + i * .08), true)}"/>`).join('');
  sec += `<path class="callosum" d="${cc}"/>`;
  sec += `<path class="ventricle" d="${k.pathOf([...Array(16)].map((_, i) => { const y = -40 + i * 5.4; return Q(y, 6 + 10 * Math.sin((i / 15) * Math.PI)); }).concat([...Array(16)].map((_, i) => { const y = 41 - i * 5.4; return Q(y, 1 + 6 * Math.sin(((15 - i) / 15) * Math.PI)); })), true)}"/>`;
  sec += `<path class="iso-line" data-tone="mid" d="${k.pathOf([...Array(14)].map((_, i) => { const th = i / 13 * 4.4; return Q(-36 + 10 * Math.cos(th) * (1 - i / 30), -26 + 7 * Math.sin(th)); }))}"/>`;
  sec += `<path class="wm" d="${k.pathOf([Q(-22, -54), Q(-2, -50), Q(4, -60), Q(-4, -70), Q(-22, -68)], true)}"/><path class="iso-line" data-tone="hi" d="${k.pathOf([Q(-22, -54), Q(-2, -50), Q(4, -60), Q(-4, -70), Q(-22, -68)], true)}"/>`;
  const ell = (y, z, a, b) => k.pathOf([...Array(28)].map((_, i) => { const th = i / 28 * 6.283; return Q(y + a * Math.cos(th), z + b * Math.sin(th)); }), true);
  sec += `<path class="nucleus" d="${ell(-6, -6, 18, 11)}"/><path class="nucleus n2" d="${ell(24, -2, 13, 9)}"/><path class="nucleus n2" d="${ell(-30, -14, 9, 6)}"/>`;
  const cb = ell(-74, -44, 26, 18); let arbor = ''; for (let i = 0; i < 7; i++) { const a = -2.6 + i * .55; arbor += k.pathOf([Q(-74, -44), Q(-74 + 20 * Math.cos(a), -44 + 14 * Math.sin(a))]) + k.pathOf([Q(-74 + 12 * Math.cos(a), -44 + 8 * Math.sin(a)), Q(-74 + 20 * Math.cos(a + .25), -44 + 14 * Math.sin(a + .25))]); }
  sec += `<path class="cortex" d="${cb}"/><path class="iso-line" data-tone="hi" d="${cb}"/><path class="iso-line" data-tone="mid" d="${arbor}"/>`;
  sec += `<path class="wm" d="${k.pathOf([Q(-16, -20), Q(-6, -20), Q(-2, -80), Q(-18, -80)], true)}"/><path class="iso-line" data-tone="hi" d="${k.pathOf([Q(-16, -20), Q(-18, -80)]) + k.pathOf([Q(-6, -20), Q(-2, -80)])}"/>`;
  // cut-plane frame + dashed guide back to the organ
  sec += L(k.pathOf([Q(-100, -90), Q(100, -90), Q(100, 70), Q(-100, 70)], true), { tone: 'faint', dashed: true }) + L(k.pathOf([Q(0, 70), at(ad(c, [-60, 0, 56]))]), { tone: 'mid', dashed: true });
  put(g, [xs, c[1], c[2]], `<g class="section">${sec}</g>`, -60, 1);
  return ITEMS;
}
// alternative body forms on the floor beside the robot (separate models, not a rescaled robot)
// ---- v6 body forms: each route is its own modelled machine on the floor beside the robot ----
const FO = [-860, 40];
function miniLeg(g, hip, knee, ankle, sx, s = .62) {
  drum(g, hip, 40 * s, 30 * s, sx);
  const th = shell(g, hip, knee, [[0, 52 * s], [.12, 66 * s], [.45, 60 * s], [.85, 44 * s], [1, 38 * s]], { seams: [.1, .85] });
  panel(g, th.F, th.len * .15, th.len * .6, 60 * s, 67 * s, Math.PI * .5 - .5, Math.PI * .5 + .5, { cls: 'blk', bias: 4 });
  drum(g, knee, 32 * s, 38 * s, sx);
  shell(g, knee, ankle, [[0, 32 * s], [.15, 46 * s], [.4, 42 * s], [.8, 26 * s], [1, 22 * s]], { seams: [.1, .6] });
  const up = G.unit3(G.sub3(knee, ankle));
  linAct(g, G.add3(G.lerp3(knee, ankle, .15), [0, -34 * s, 0]), G.add3(ankle, [0, -26 * s, 10 * s]), 11 * s, .5, { bias: -20 });
  put(g, ankle, S(G.disc(-22 * s, 22 * s, 16 * s, frX(ankle), P), { ...BLK }), .5, 20 * s);
  return up;
}
function miniFoot(g, ankle, s = .62) { footLoft(g, ankle[0], s, ankle[1], ankle[2] - 92 * s); }
function miniTorso(g, c, s = .62) {
  const poly = TORSO.map(([z, x]) => [(z - 1300) * s, x * s]);
  put(g, ad(c, [0, -30 * s, 0]), S(G.prismOf(frY(ad(c, [0, -88 * s, 0])), poly.map(([z, x]) => [z * .97, x * .97]), 0, 92 * s, P), { ...BLK }), -10, 190 * s);
  [[0, 50, 1], [50, 74, .94], [74, 90, .86]].forEach(([y0, y1, q], i) => put(g, ad(c, [0, y1 * s, 0]), S(G.prismOf(frY(ad(c, [0, y0 * s, 0])), poly.map(([z, x]) => [z * q, x * q]), 0, (y1 - y0) * s, P), { tone: 'hi' }), -9 + i, 190 * s));
}
export function formItems(sel, t) {
  ITEMS = [];
  const g = 'form', [ox, oy] = FO;
  put(g, [ox, oy, -10], `<path class="iso-halo" d="${k.haloOf({ x: ox - 260, y: oy - 220, w: 520, d: 440, r: 120 }, 0, 1, P)}"/>`, -1e4);
  if (sel === 'body.biped') {
    const s = .62, ph = t * Math.PI * 2, pelZ = 520 + 12 * Math.cos(2 * ph);
    const pel = [ox, oy, pelZ];
    for (const sx of [1, -1]) {
      const p = ph + (sx > 0 ? 0 : Math.PI), sw = Math.sin(p) * 70, lift = Math.max(0, Math.cos(p)) * 40;
      const hip = [ox + sx * 62, oy, pelZ - 20], an = [ox + sx * 62, oy + sw, 66 + lift], mid = G.lerp3(hip, an, .5);
      const L1 = 240, d = G.len3(G.sub3(an, hip)), bend = Math.sqrt(Math.max(0, L1 * L1 - (d / 2) ** 2));
      const knee = G.add3(mid, [0, bend, 0]);
      miniLeg(g, hip, knee, an, sx, s); miniFoot(g, an, s, lift);
    }
    const yoke = [[-70, -95], [-8, -110], [4, -80], [4, 80], [-8, 110], [-70, 95], [-82, 0]].map(([z, x]) => [z * .9, x * .9]);
    put(g, pel, S(G.prismOf(frY(ad(pel, [0, -45, 0])), yoke.map(([z, x]) => [z + 0, x]), 0, 90, P), { ...BLK }), 2, 100);
    const tc = ad(pel, [0, 0, 150]);
    put(g, ad(pel, [0, 0, 40]), S(G.solidOf([[0, 44], [8, 48, 1], [16, 44, 1], [24, 48, 1], [32, 44]], frZ(ad(pel, [0, 0, 8])), P), { ...BLK }), 1, 48);
    miniTorso(g, tc, s);
    // centre of mass and support: vermilion CoM plumb line to the floor, support polygon under the stance foot
    const com = ad(pel, [0, 10, 60]);
    put(g, com, L(k.pathOf([com, [com[0], com[1], 0]].map(at)), { tone: 'red', className: 'force', dashed: true }) + Dt([at(com)], { size: 7, tone: 'hi' }) + `<circle class="com" cx="${at(com)[0].toFixed(1)}" cy="${at(com)[1].toFixed(1)}" r="11"/>`, 80, 1);
    const st = Math.sin(ph) > 0 ? -1 : 1, sxp = ox + st * 62, syp = oy + Math.sin(ph + (st > 0 ? 0 : Math.PI)) * 70;
    put(g, [sxp, syp, 0], L(k.pathOf([[sxp - 30, syp - 50, 1], [sxp + 30, syp - 50, 1], [sxp + 30, syp + 110, 1], [sxp - 30, syp + 110, 1]].map(at), true), { tone: 'red', className: 'force thin' }), -500, 1);
    return ITEMS;
  }
  if (sel === 'body.wheeled') {
    // mobile manipulator base: bevelled chassis, two hub-motor drive wheels, casters, lidar, lift column, upper torso
    const ch = { x: ox - 170, y: oy - 150, w: 340, d: 300, r: 90 };
    put(g, [ox, oy, 90], S(k.slabOf(ch, 40, 110, P, 12, 2.2), { tone: 'hi', inner: L(k.sideSeam(ch, 110, P, 12), { tone: 'mid' }) }) + L(k.planOutline(k.insetPlan(ch, 24), 150, P, 12), { tone: 'faint' }), 0, 200);
    put(g, [ox, oy, 30], S(k.slabOf(k.insetPlan(ch, 10), 14, 28, P, 12, 1), { ...BLK }), -5, 190);
    for (const sx of [-1, 1]) { const c = [ox + sx * 178, oy, 80], F = frX(ad(c, [-sx * 26, 0, 0]), sx);
      put(g, c, S(G.solidOf([[0, 60], [4, 80, 1], [48, 80, 1], [52, 60]], F, P), { ...BLK, inner: L(G.ribsOf(F, 6, 46, 80, 40, P), { tone: 'mid' }) }) + S(G.disc(52, 58, 46, F, P), { tone: 'hi' }) + Dt(G.dotsOf(frX(ad(c, [sx * 32, 0, 0]), sx), 0, 34, 8, P, { all: true }), { size: 2.6, tone: 'hi' }), sx * 30, 80); }
    for (const sy of [-1, 1]) { const c = [ox, oy + sy * 120, 24]; put(g, c, S(G.disc(-12, 12, 22, frX(c), P), { ...BLK }) + S(k.cylinder(ox, oy + sy * 120 - 10, 14, 40, 20, P), { tone: 'mid' }), sy * 5, 24); }
    const lz = 150, Fl = frZ([ox, oy + 110, lz]);
    put(g, [ox, oy + 110, lz + 30], S(G.solidOf([[0, 34], [8, 36, 1], [44, 34, 1], [48, 26], [60, 26]], Fl, P), { ...BLK, inner: L(G.arcOf(Fl, 26, 35, P), { tone: 'mid' }) }), 10, 36);
    const top = 560 + 180 * t;
    put(g, [ox, oy - 20, 360], S(k.slabOf({ x: ox - 46, y: oy - 66, w: 92, d: 92, r: 18 }, 150, 260, P, 8, 1.4), { tone: 'hi' }), 1, 60);
    put(g, [ox, oy - 20, (410 + top) / 2], S(k.slabOf({ x: ox - 36, y: oy - 56, w: 72, d: 72, r: 14 }, 410, top - 410, P, 8, 1), { ...BLK }) + L(k.planOutline({ x: ox - 36, y: oy - 56, w: 72, d: 72, r: 14 }, 520, P, 8), { tone: 'mid' }), 2, 60);
    miniTorso(g, [ox, oy - 20, top + 100], .55);
    put(g, [ox, oy - 20, 300], L(k.pathOf([[ox, oy - 20, top], [ox, oy - 20, 150]].map(at)), { tone: 'red', className: 'force' }), 60, 1);
    return ITEMS;
  }
  if (sel === 'body.wheel_leg') {
    const s = .62, h = 520 - 160 * t;
    const body = { x: ox - 150, y: oy - 90, w: 300, d: 180, r: 50 };
    put(g, [ox, oy, h + 50], S(k.slabOf(body, h, 110, P, 10, 2), { tone: 'hi', inner: L(k.sideSeam(body, h + 55, P, 10), { tone: 'mid' }) }) + L(k.planOutline(k.insetPlan(body, 18), h + 110, P, 10), { tone: 'faint' }) + boltsAt(k.corners(body, 28).map(([x, y]) => [x, y, h + 110])), 0, 160);
    for (const sx of [-1, 1]) {
      const hip = [ox + sx * 170, oy + 20, h + 40], wh = [ox + sx * 180, oy, 90];
      const d = G.len3(G.sub3(wh, hip)), L1 = 260, mid = G.lerp3(hip, wh, .5), knee = G.add3(mid, [0, -Math.sqrt(Math.max(0, L1 * L1 - (d / 2) ** 2)), 0]);
      drum(g, hip, 46 * s * 1.2, 26, sx); limb(g, hip, knee, 36, 30); drum(g, knee, 32, 22, sx); limb(g, knee, wh, 30, 24);
      const F = frX(ad(wh, [sx * 10, 0, 0]), sx);
      put(g, ad(wh, [sx * 30, 0, 0]), S(G.solidOf([[0, 66], [4, 90, 1], [46, 90, 1], [50, 66]], F, P), { ...BLK, inner: L(G.ribsOf(F, 6, 44, 90, 44, P), { tone: 'mid' }) }) + S(G.disc(50, 56, 54, F, P), { tone: 'hi' }) + Dt(G.dotsOf(frX(ad(wh, [sx * 66, 0, 0]), sx), 0, 40, 10, P, { all: true }), { size: 2.6, tone: 'hi' }), sx * 40, 90);
    }
    put(g, [ox, oy, h], L(k.pathOf([[ox, oy, h + 50], [ox, oy, 0]].map(at)), { tone: 'red', className: 'force', dashed: true }), 60, 1);
    return ITEMS;
  }
  if (sel === 'body.fixed') {
    // work cell: guarded floor plate, pedestal-mounted 6-axis arm with parallel gripper, conveyor with parts, fixture, controller cabinet + pendant
    const plate = { x: ox - 280, y: oy - 240, w: 560, d: 480, r: 10 };
    put(g, [ox, oy, 6], S(k.slabOf(plate, 0, 12, P, 4, .8), { tone: 'mid' }) + L(k.planOutline(k.insetPlan(plate, 14), 12, P, 4), { tone: 'faint' }), -400, 300);
    // guard fence: posts + mesh panels on the two back sides
    const posts = [[ox - 270, oy + 230], [ox - 270, oy - 5], [ox - 270, oy - 230], [ox, oy - 230], [ox + 270, oy - 230]];
    let mesh = '';
    for (let i = 0; i < posts.length - 1; i++) { const [x0, y0] = posts[i], [x1, y1] = posts[i + 1]; for (let j = 1; j < 10; j++) { const f = j / 10; mesh += k.pathOf([[x0 + (x1 - x0) * f, y0 + (y1 - y0) * f, 40], [x0 + (x1 - x0) * f, y0 + (y1 - y0) * f, 520]].map(at)); } for (const z of [40, 160, 280, 400, 520]) mesh += k.pathOf([[x0, y0, z], [x1, y1, z]].map(at)); }
    put(g, [ox - 270, oy - 230, 300], L(mesh, { tone: 'faint' }), -300, 1);
    posts.forEach(([x, y]) => put(g, [x, y, 270], S(k.slabOf({ x: x - 7, y: y - 7, w: 14, d: 14, r: 2 }, 12, 530, P, 2), { tone: 'mid', className: 'blk' }), -250 + x * 1e-3, 10));
    // controller cabinet + teach pendant on a hook
    const cab = { x: ox + 150, y: oy - 210, w: 110, d: 80, r: 4 };
    put(g, [ox + 205, oy - 170, 180], S(k.slabOf(cab, 12, 330, P, 3, .8), { tone: 'hi', inner: L([60, 80, 100, 120].map((z) => k.pathOf([[ox + 160, oy - 130, z], [ox + 250, oy - 130, z]].map(at))).join('') + k.pathOf([[ox + 205, oy - 130, 20], [ox + 205, oy - 130, 330]].map(at)), { tone: 'mid' }) }) + S(k.slabOf({ x: ox + 168, y: oy - 132, w: 40, d: 3, r: 1 }, 260, 40, P, 2), { tone: 'mid', className: 'glass', lit: true }) + S(k.slabOf({ x: ox + 222, y: oy - 132, w: 20, d: 4, r: 1 }, 300, 10, P, 2), { ...BLK }), -40, 60);
    put(g, [ox + 140, oy - 120, 230], S(k.slabOf({ x: ox + 130, y: oy - 128, w: 16, d: 30, r: 3 }, 200, 50, P, 2, .6), { ...BLK, lit: true }) + L(k.pathOf([[ox + 138, oy - 113, 200], [ox + 130, oy - 100, 60], [ox + 160, oy - 128, 30]].map(at)), { tone: 'mid' }), -35, 20);
    // conveyor along the front edge: frame, belt, end rollers, legs, parts in flow
    const cy = oy + 170, cz = 240, belt = { x: ox - 260, y: cy - 45, w: 520, d: 90, r: 6 };
    for (const x of [ox - 220, ox + 220]) for (const y of [cy - 40, cy + 40]) put(g, [x, y, cz / 2], S(k.slabOf({ x: x - 8, y: y - 8, w: 16, d: 16, r: 2 }, 12, cz - 20, P, 2), { ...BLK }), 20 + y * 1e-3, 10);
    put(g, [ox, cy, cz - 10], S(k.slabOf({ x: ox - 262, y: cy - 50, w: 524, d: 100, r: 6 }, cz - 24, 18, P, 3, .6), { tone: 'hi' }) + S(k.slabOf(belt, cz - 6, 8, P, 3, .4), { ...BLK }) + L(Array.from({ length: 13 }, (_, i) => k.lineOnTop([ox - 240 + i * 40 + (t * 40) % 40, cy - 44], [ox - 240 + i * 40 + (t * 40) % 40, cy + 44], cz + 2.2, P)).join(''), { tone: 'mid' }), 30, 260);
    for (const x of [ox - 262, ox + 262]) put(g, [x, cy, cz - 6], S(G.disc(-48, 48, 12, frY([x, cy, cz - 8]), P), { tone: 'hi' }), 31, 14);
    const boxes = [[-180, 50], [-40, 40], [150, 46]]; boxes.forEach(([dx, w], i) => { const x = ox + dx + t * 60; put(g, [x, cy, cz + 20], S(k.slabOf({ x: x - w / 2, y: cy - 28, w, d: 56, r: 4 }, cz + 2, 36, P, 3, .8), { tone: i === 1 ? 'mid' : 'hi' }), 40 + i, 40); });
    // pedestal + 6-axis arm
    const base = [ox - 90, oy - 50, 12];
    put(g, ad(base, [0, 0, 120]), S(k.slabOf({ x: base[0] - 70, y: base[1] - 70, w: 140, d: 140, r: 8 }, 12, 20, P, 3, .8), { ...BLK }) + S(G.disc(32, 250, 52, frZ(base), P), { tone: 'hi' }) + boltsAt(k.corners({ x: base[0] - 70, y: base[1] - 70, w: 140, d: 140, r: 8 }, 14).map(([x, y]) => [x, y, 32]), 2.6), 0, 80);
    const j1 = ad(base, [0, 0, 260]);
    put(g, ad(j1, [0, 0, 40]), S(G.disc(0, 26, 66, frZ(j1), P, { bevel: 1 }), { ...BLK }) + S(G.solidOf([[26, 60], [34, 62, 1], [96, 54, 1], [110, 40]], frZ(j1), P), { tone: 'hi' }) + Dt(G.dotsOf(frZ(ad(j1, [0, 0, 26])), 0, 58, 12, P, { all: true }), { size: 2, tone: 'hi' }), 1, 70);
    const a1 = .32 + .35 * t, j2 = ad(j1, [0, 0, 130]), j3 = ad(j2, [0, Math.sin(a1) * 310, Math.cos(a1) * 310]), j4 = ad(j3, [0, 200, -40 - 90 * t]), j5 = ad(j4, [0, 46, -30]), tool = ad(j5, [0, 0, -86]);
    drum(g, j2, 66, 56, 1); shell(g, j2, j3, [[0, 50], [.12, 56], [.5, 48], [.9, 40], [1, 38]], { seams: [.14, .86] }); drum(g, j3, 48, 44, 1);
    shell(g, j3, j4, [[0, 38], [.15, 40], [.85, 28], [1, 26]], { seams: [.2, .8] });
    drum(g, j4, 28, 30, 1); shell(g, j4, j5, [[0, 24], [1, 22]], {}); drum(g, j5, 24, 26, 1);
    const Ft = fr(j5, [0, 0, -1]);
    put(g, ad(j5, [0, 0, -20]), S(G.disc(10, 30, 24, Ft, P), { ...BLK }) + S(G.disc(30, 36, 28, Ft, P), { tone: 'hi' }) + Dt(G.dotsOf(fr(ad(j5, [0, 0, -36]), [0, 0, -1]), 0, 20, 6, P, { all: true }), { size: 2, tone: 'hi' }), 4, 30);
    put(g, ad(tool, [0, 0, 20]), S(k.slabOf({ x: tool[0] - 40, y: tool[1] - 16, w: 80, d: 32, r: 4 }, tool[2] + 10, 30, P, 3, .8), { ...BLK }), 4.4, 40);
    const gap = 30 - 12 * t;
    for (const sx of [-1, 1]) put(g, ad(tool, [sx * gap, 0, -10]), S(k.slabOf({ x: tool[0] + sx * gap - 6, y: tool[1] - 12, w: 12, d: 24, r: 2 }, tool[2] - 40, 50, P, 2, .6), { tone: 'hi', lit: true }), 4.6, 14);
    // joint axes (thin dashed) and tool path to the part
    put(g, j4, L(k.pathOf([j1, j2, j3, j4, j5, tool].map(at)), { tone: 'red', className: 'force thin' }) + L(k.pathOf([ad(tool, [0, 0, -50]), [ox - 40 + t * 60, cy, cz + 40]].map(at)), { tone: 'red', className: 'force', dashed: true }), 60, 1);
    return ITEMS;
  }
  // system integration: the humanoid exploded into its subsystems — head + neck, torso shell, battery pack, compute/BMS stack, front plate,
  // shoulder actuators + arms + hands, pelvis + hip actuators, legs with knee linear actuators, feet; power/data harness in vermilion
  const s = .55, ex = 30 + 110 * t, pz = 440;
  const pel = [ox, oy, pz];
  // legs
  for (const sx of [1, -1]) {
    const hip = [ox + sx * (62 + ex * .5), oy, pz - 30 - ex * .4], knee = ad(hip, [0, 10, -180]), an = ad(hip, [0, 0, -330]);
    miniLeg(g, hip, knee, an, sx, s);
    miniFoot(g, ad(an, [0, 0, -ex * .4]), s);
  }
  // pelvis yoke + hip actuators
  const yoke = [[-60, -100], [-8, -112], [6, -80], [6, 80], [-8, 112], [-60, 100], [-74, 0]].map(([z, x]) => [z * .9, x * .9]);
  put(g, pel, S(G.prismOf(frY(ad(pel, [0, -40, 0])), yoke, 0, 80, P), { ...BLK }) + S(G.disc(0, 8, 22, frY(ad(pel, [0, 40, -30])), P), { tone: 'hi' }), 2, 100);
  // torso core (shell), exploded outward along +y: battery pack, compute + BMS stack, front plate
  const tz = pz + 170 + ex, tc = [ox, oy, tz];
  miniTorso(g, tc, s);
  const ox2 = ox + 210;
  const Y = (i) => oy + 70 + i * (36 + ex * .55);
  const pk = { x: ox2 - 70, y: Y(1) - 22, w: 140, d: 44, r: 8 };
  put(g, [ox2, Y(1), tz - 20], S(k.slabOf(pk, tz - 80, 110, P, 4, .8), { tone: 'mid' }) + L(Array.from({ length: 6 }, (_, i) => k.ring(ox2 - 50 + i * 20, Y(1), 9, tz + 30.5, P, 14)).join('') + Array.from({ length: 6 }, (_, i) => k.ring(ox2 - 50 + i * 20, Y(1) - 12, 9, tz + 30.5, P, 14)).join(''), { tone: 'mid' }) + L(k.pathOf([[ox2 - 70, Y(1) + 22, tz - 20], [ox2 + 70, Y(1) + 22, tz - 20]].map(at)), { tone: 'mid' }), 20, 80);
  const bd = { x: ox2 - 62, y: Y(2) - 4, w: 124, d: 8, r: 3 };
  put(g, [ox2, Y(2), tz], S(k.slabOf(bd, tz - 60, 120, P, 3, .5), { tone: 'mid', className: 'pcb', lit: true }) + S(k.slabOf({ x: ox2 - 30, y: Y(2) + 4, w: 40, d: 5, r: 2 }, tz - 10, 40, P, 2, .4), { ...BLK }) + S(k.slabOf({ x: ox2 + 20, y: Y(2) + 4, w: 30, d: 4, r: 2 }, tz - 50, 24, P, 2, .4), { ...BLK }) + Array.from({ length: 4 }, (_, i) => S(k.slabOf({ x: ox2 - 50 + i * 16, y: Y(2) + 4, w: 10, d: 4, r: 1 }, tz + 44, 8, P, 2), { tone: 'hi', className: 'nickel' })).join(''), 30, 70);
  const plate = scalePoly(TORSO.slice(0, 7).concat(TORSO.slice(10)), .86, 1290).map(([z, x]) => [(z - 1300) * s, x * s]);
  put(g, [ox2, Y(3), tz], S(G.prismOf(frY([ox2, Y(3), tz]), plate, 0, 10, P), { tone: 'hi' }) + boltsAt([[-60, 0], [60, 0], [-40, -80], [40, -80]].map(([x, z]) => [ox2 + x, Y(3) + 10.5, tz + z * .7]), 1.8), 40, 110);
  // head + neck actuator
  const hz = tz + 170 + ex * .9;
  put(g, [ox, oy, hz - 70], S(G.disc(0, 30, 22, frZ([ox, oy, hz - 90]), P), { ...BLK }) + L(G.ribsOf(frZ([ox, oy, hz - 90]), 4, 26, 22, 14, P), { tone: 'mid' }), 3, 24);
  put(g, [ox, oy, hz + 40], S(G.solidOf([[0, 34], [14, 54, 1], [60, 58, 1], [104, 46, 1], [126, 10]], frZ([ox, oy, hz - 30]), P), { tone: 'hi' }) + S(G.prismOf(frY([ox, oy + 30, 0]), [[hz + 10, -44], [hz + 10, 44], [hz + 44, 44], [hz + 44, -44]], 0, 26, P), { ...BLK }), 4, 60);
  // arms: shoulder actuator pulled out, upper arm, elbow, forearm, hand block with fingers
  for (const sx of [-1, 1]) {
    const sh = [ox + sx * (150 + ex * 1.1), oy - 30, tz + 60], el = ad(sh, [sx * 6, 0, -150]), wr = ad(el, [sx * 4, 30, -140]);
    drum(g, sh, 34, 22, sx); limb(g, ad(sh, [0, 0, -20]), el, 26, 22); drum(g, el, 22, 18, sx); limb(g, el, wr, 21, 17);
    const hd = ad(wr, [0, 4 + ex * .2, -40 - ex * .3]);
    put(g, hd, S(k.slabOf({ x: hd[0] - 18, y: hd[1] - 8, w: 36, d: 16, r: 5 }, hd[2] - 10, 44, P, 4, .8), { tone: 'hi' }) + Array.from({ length: 4 }, (_, i) => S(k.slabOf({ x: hd[0] - 16 + i * 9, y: hd[1] - 5, w: 7, d: 10, r: 2.5 }, hd[2] - 44, 34, P, 3, .4), { tone: 'hi' })).join('') + S(k.slabOf({ x: hd[0] + sx * 18 - 4, y: hd[1] - 2, w: 8, d: 10, r: 3 }, hd[2] - 22, 26, P, 3, .4), { tone: 'hi' }), 10 + sx, 30);
  }
  // explode guides
  put(g, [ox, oy, tz], L([[ox, oy, pz + 40], [ox, oy, hz - 90]].map((q, i, arr) => i ? k.pathOf([arr[0], q].map(at)) : '').join('') + [-1, 1].map((sx) => k.pathOf([[ox + sx * 110, oy, tz + 60], [ox + sx * (128 + ex * 1.1), oy - 30, tz + 60]].map(at))).join('') + k.pathOf([[ox, oy + 40, tz], [ox + 210, Y(3), tz]].map(at)), { tone: 'mid', dashed: true }), -300, 1);
  // power / data harness from the compute+BMS stack to every subsystem
  const hub = [ox + 250, Y(2) + 4, tz + 10];
  put(g, hub, L([[ox, oy, hz - 60], [ox - 150 - ex * 1.1, oy - 30, tz + 60], [ox + 150 + ex * 1.1, oy - 30, tz + 60], [ox, oy, pz], [ox + 62 + ex * .5, oy, pz - 60], [ox - 62 - ex * .5, oy, pz - 60]].map((q) => k.pathOf([hub, [hub[0], hub[1], q[2]], q].map(at))).join(''), { tone: 'red', className: 'force thin' }) + Dt([at(hub)], { size: 4, tone: 'hi' }), 70, 1);
  return ITEMS;
}

export function handItemsAt(t, mode) { ITEMS = []; handItems('hand', t, mode); return ITEMS; }
export const FOCUS = {
  brain: [0, 0, 1880], perception: [0, 60, 1620], hand: [LX, 300, 1110], actuation: [140, 0, 545], chest: [0, 80, 1290], body: [-560, 60, 300],
  'perception.contact': [LX + 10, 400, 1080], 'perception.proprioception': [LX + 40, 0, 1110], 'actuation.linear': [100, 0, 720],
};

/* ======================= v8 skeleton + posed renderer ======================= */
export const PIV = { spine: [0, 0, 1110], neck: [0, 0, 1490], shR: [LX, 0, 1420], shL: [-LX, 0, 1420], elR: [LX, 0, 1110], elL: [-LX, 0, 1110], wrR: WRIST, wrL: [-LX, 0, 846],
  hipR: [96, 0, 1000], hipL: [-96, 0, 1000], knR: [96, 0, 560], knL: [-96, 0, 560], anR: [96, 0, 92], anL: [-96, 0, 92] };
// degrees of freedom with joint limits (rad / mm). Rest geometry = 0 everywhere (right forearm authored at 90° elbow flex).
export const DOF = {
  'root.x': [-260, 260], 'root.y': [-400, 400], 'root.z': [-700, 200],
  'spine.f': [-.15, .4], 'spine.r': [-.15, .15], 'spine.y': [-.45, .45],
  'neck.f': [-.3, .35], 'neck.r': [-.25, .25], 'neck.y': [-.7, .7],
  'shR.f': [-.7, 2.6], 'shR.a': [0, 1.5], 'shL.f': [-.7, 2.6], 'shL.a': [0, 1.5],
  'elR': [-1.5, 1.0], 'elL': [0, 2.3],
  'wrR.p': [-1, .9], 'wrR.y': [-.45, .45], 'wrL.p': [-.9, .9], 'wrL.y': [-.45, .45],
  'hipR.f': [-.5, 1.7], 'hipR.a': [-.06, .6], 'hipL.f': [-.5, 1.7], 'hipL.a': [-.06, .6],
  'knR': [-2.2, 0], 'knL': [-2.2, 0],
  'anR.p': [-.6, .55], 'anR.r': [-.25, .25], 'anL.p': [-.6, .55], 'anL.r': [-.25, .25],
  f0: [0, 1], f1: [0, 1], f2: [0, 1], f3: [0, 1], f4: [0, 1],
};
export const restPose = () => Object.fromEntries(Object.keys(DOF).map((k_) => [k_, /^f\d/.test(k_) ? .3 : 0]));
export const clampDof = (k_, v) => Math.max(DOF[k_][0], Math.min(DOF[k_][1], v));
const I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];
const mm = (A, B) => [0, 1, 2].flatMap((r) => [0, 1, 2].map((c) => A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]));
const mv = (A, v) => [A[0] * v[0] + A[1] * v[1] + A[2] * v[2], A[3] * v[0] + A[4] * v[1] + A[5] * v[2], A[6] * v[0] + A[7] * v[1] + A[8] * v[2]];
const rx = (a) => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
const ry = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
const rz = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
const about = (p, R) => ({ R, t: G0.sub3(p, mv(R, p)), s: 1 });
const comp = (A, B) => ({ R: mm(A.R, B.R), t: G0.add3(mv(A.R, B.t), A.t), s: (A.s || 1) * (B.s || 1) });
export const xfPoint = (M, p) => G0.add3(mv(M.R, p), M.t);
export function jointsOf(q) {
  const J = {};
  J.root = { R: I3, t: [q['root.x'], q['root.y'], q['root.z']], s: 1 };
  J.spine = comp(J.root, about(PIV.spine, mm(rz(q['spine.y']), mm(ry(q['spine.r']), rx(-q['spine.f'])))));
  J.neck = comp(J.spine, about(PIV.neck, mm(rz(q['neck.y']), mm(ry(q['neck.r']), rx(-q['neck.f'])))));
  for (const [S_, sx] of [['R', 1], ['L', -1]]) {
    J['sh' + S_] = comp(J.spine, about(PIV['sh' + S_], mm(rx(q[`sh${S_}.f`]), ry(-sx * q[`sh${S_}.a`]))));
    J['el' + S_] = comp(J['sh' + S_], about(PIV['el' + S_], rx(q['el' + S_])));
    J['wr' + S_] = comp(J['el' + S_], about(PIV['wr' + S_], mm(rz(q[`wr${S_}.y`]), rx(q[`wr${S_}.p`]))));
    J['hip' + S_] = comp(J.root, about(PIV['hip' + S_], mm(rx(q[`hip${S_}.f`]), ry(-sx * q[`hip${S_}.a`]))));
    J['kn' + S_] = comp(J['hip' + S_], about(PIV['kn' + S_], rx(q['kn' + S_])));
    J['an' + S_] = comp(J['kn' + S_], about(PIV['an' + S_], mm(rx(q[`an${S_}.p`]), ry(q[`an${S_}.r`]))));
  }
  return J;
}
// leg kinematics: thigh 440, shin 468 (hip pivot 1000 → knee 560 → ankle 92)
export const LEG = [440, 468];
export function legIK(dy, D) { // ankle target relative to hip: dy forward, D down → [hipFlex, knee]
  const [a, b] = LEG; const d = Math.min(a + b - 1, Math.hypot(dy, D));
  const knee = -(Math.PI - Math.acos((a * a + b * b - d * d) / (2 * a * b)));
  const hip = Math.atan2(dy, D) + Math.acos((a * a + d * d - b * b) / (2 * a * d));
  return [hip, knee];
}
export const legH = (h, kn) => LEG[0] * Math.cos(h) + LEG[1] * Math.cos(h + kn);

/* segment table: builder, joint, pivot for scale-morphs */
export const SEGS = {
  pelvis: { j: 'root' }, torso: { j: 'spine' }, head: { j: 'neck' },
  uarmR: { j: 'shR' }, uarmL: { j: 'shL' }, farmR: { j: 'elR' }, farmL: { j: 'elL' }, handL: { j: 'wrL', piv: PIV.wrL },
  thighR: { j: 'hipR' }, thighL: { j: 'hipL' }, shinR: { j: 'knR' }, shinL: { j: 'knL' }, footR: { j: 'anR', piv: PIV.anR }, footL: { j: 'anL', piv: PIV.anL },
  handP: { j: 'wrR', piv: WRIST, dyn: true, alias: 'handR' }, ...Object.fromEntries([0, 1, 2, 3, 4].map((i) => ['handF' + i, { j: 'wrR', piv: WRIST, dyn: true, alias: 'handR' }])), gripR: { j: 'wrR', piv: WRIST, dyn: true }, chestPanel: { j: 'spine', dyn: true },
  wheelR: { j: 'knR', piv: PIV.anR, dyn: true }, wheelL: { j: 'knL', piv: PIV.anL, dyn: true }, base: { j: 'root', dyn: true }, pedestal: { j: 'root', dyn: true }, worktable: { j: null, dyn: true },
};
const hmode = (o) => (!o.handMode || o.handMode === 'hand.gripper' ? 'hand.tendon' : o.handMode);
const DYN = {
  handP: (o) => { HONLY = 'palm'; try { handItems('hand', o.curl, hmode(o)); } finally { HONLY = null; } },
  ...Object.fromEntries([0, 1, 2, 3, 4].map((i) => ['handF' + i, (o) => { HONLY = i; try { handItems('hand', o.curl, hmode(o)); } finally { HONLY = null; } }])),
  gripR: (o) => gripperItems('hand', o.grip ?? .3),
  chestPanel: (o) => { const dy = 120 * (o.panel || 0), F = frY([0, 88 + dy, 0]);
    put('chestpanel', [0, 96 + dy, 1300], S(G.prismOf(F, PLATE, 0, 14, P), { tone: 'hi' }) + boltsAt([[-120, 103 + dy, 1400], [120, 103 + dy, 1400], [-80, 103 + dy, 1180], [80, 103 + dy, 1180]], 2.6) + L(k.pathOf(scalePoly(PLATE, .9, 1290).map(([z, x]) => at([x, 102.5 + dy, z])), true), { tone: 'faint' }), 8, 170); },
  wheelR: (o) => legWheel(1, o.roll || 0), wheelL: (o) => legWheel(-1, o.roll || 0),
  base: (o) => wheelBase(o.roll || 0), pedestal: () => pedestalBase(), worktable: () => workTable(),
};
const wpt = (F, s_, r, t) => { const rd = G.radialOf(F, t); return [0, 1, 2].map((i) => F.o[i] + F.a[i] * s_ + r * rd[i]); };
// rolling marks: a hub spoke + a tyre tread mark at angle `roll`, so rotation reads even though the wheel is round
const rollMarks = (F, s_, rHub, rTyre, roll, sx) => { const t = -sx * roll; return L(k.pathOf([wpt(F, s_, 10, t), wpt(F, s_, rHub, t)].map(at)), { tone: 'red' }) + L(k.pathOf([wpt(F, s_ - 2, rTyre - 14, t), wpt(F, s_ - 2, rTyre - 1, t)].map(at)), { tone: 'red' }); };
function legWheel(sx, roll = 0) { // hub-motor wheel replacing the foot, axle on the ankle pivot
  const c = [sx * 96, 0, 92], F = frX(ad(c, [-sx * 34, 0, 0]), sx), g = 'wheel';
  put(g, c, S(G.solidOf([[0, 70], [4, 92, 1], [64, 92, 1], [68, 70]], F, P), { ...BLK, inner: L(G.ribsOf(F, 6, 62, 92, 44, P), { tone: 'mid' }) }) + S(G.disc(68, 74, 56, F, P), { tone: 'hi' }) + Dt(G.dotsOf(frX(ad(c, [sx * 40, 0, 0]), sx), 0, 42, 10, P, { all: true, phase: -sx * roll }), { size: 2.6, tone: 'hi' }) + S(G.disc(74, 82, 18, F, P), { ...BLK }) + rollMarks(F, 68.5, 54, 92, roll, sx), 2, 92);
  put(g, ad(c, [0, -20, 70]), S(G.prismOf(frX(ad(c, [-sx * 40, 0, 0]), sx), [[-26, 0], [26, 0], [16, 120], [-16, 120]].map(([y, z]) => [z * 0 + y, z]).map(([u, v]) => [v * 0 + u, v]), 0, 8, P), { tone: 'hi' }), 1, 60);
}
function wheelBase(roll0 = 0) { const roll = roll0 * 92 / 100; // mobile base under the pelvis: chassis, drive wheels, casters, lidar, lift column to the hip yoke
  const g = 'base', ch = { x: -200, y: -170, w: 400, d: 340, r: 100 };
  put(g, [0, 0, 120], S(K.slabOf(ch, 50, 130, P, 12, 2.2), { tone: 'hi', inner: L(K.sideSeam(ch, 130, P, 12), { tone: 'mid' }) }) + L(K.planOutline(k.insetPlan(ch, 26), 180, P, 12), { tone: 'faint' }), -20, 220);
  put(g, [0, 0, 36], S(K.slabOf(k.insetPlan(ch, 10), 18, 32, P, 12, 1), { ...BLK }), -25, 210);
  for (const sx of [-1, 1]) { const c = [sx * 206, 0, 100], F = frX(ad(c, [-sx * 30, 0, 0]), sx);
    put(g, c, S(G.solidOf([[0, 74], [4, 100, 1], [56, 100, 1], [60, 74]], F, P), { ...BLK, inner: L(G.ribsOf(F, 6, 54, 100, 44, P), { tone: 'mid' }) }) + S(G.disc(60, 66, 56, F, P), { tone: 'hi' }) + Dt(G.dotsOf(frX(ad(c, [sx * 36, 0, 0]), sx), 0, 42, 8, P, { all: true, phase: -sx * roll }), { size: 2.6, tone: 'hi' }) + rollMarks(F, 60.5, 54, 100, roll, sx), sx * 30, 100); }
  for (const sy of [-1, 1]) { const c = [0, sy * 136, 26]; put(g, c, S(G.disc(-14, 14, 24, frX(ad(c, [0, 0, 0])), P), { ...BLK }), sy * 5 - 22, 26); }
  const Fl = frZ([0, 120, 180]);
  put(g, [0, 120, 210], S(G.solidOf([[0, 36], [8, 38, 1], [46, 36, 1], [50, 28], [62, 28]], Fl, P), { ...BLK, inner: L(G.arcOf(Fl, 28, 37, P), { tone: 'mid' }) }), 10, 38);
  const Fc = frZ([0, -30, 180]);
  put(g, [0, -30, 560], S(G.disc(0, 260, 62, Fc, P), { tone: 'hi' }) + L(G.ribsOf(Fc, 10, 250, 62, 36, P, { least: .3 }), { tone: 'faint' }) + S(G.disc(260, 800, 46, Fc, P), { ...BLK }) + L(G.arcOf(Fc, 520, 46, P), { tone: 'mid' }), -10, 70);
}
function pedestalBase() { // fixed mount: floor plate, column, flange under the pelvis
  const g = 'base', pl = { x: -170, y: -170, w: 340, d: 340, r: 14 };
  put(g, [0, 0, 10], S(K.slabOf(pl, 0, 22, P, 4, .8), { tone: 'mid' }) + boltsAt(k.corners(pl, 22).map(([x, y]) => [x, y, 22.4]), 3), -30, 240);
  const F = frZ([0, -10, 22]);
  put(g, [0, -10, 500], S(G.solidOf([[0, 110], [30, 104, 1], [60, 80, 1], [900, 74, 1], [960, 96, 1], [980, 96]], F, P), { tone: 'hi', inner: L(G.arcOf(F, 120, 80, P) + G.arcOf(F, 880, 74, P), { tone: 'mid' }) }), -10, 110);
}
function workTable() { // fixture table beside the right hand with a part to pick
  const g = 'base', top = { x: 300, y: 120, w: 260, d: 300, r: 8 };
  for (const [x, y] of [[318, 138], [542, 138], [318, 402], [542, 402]]) put(g, [x, y, 420], S(K.slabOf({ x: x - 10, y: y - 10, w: 20, d: 20, r: 3 }, 0, 840, P, 2), { ...BLK }), y * 1e-3 - 5, 12);
  put(g, [430, 270, 852], S(K.slabOf(top, 840, 24, P, 3, .8), { tone: 'hi' }) + L(K.planOutline(k.insetPlan(top, 16), 864, P, 3), { tone: 'faint' }), -2, 160);
  put(g, [400, 300, 890], S(K.slabOf({ x: 376, y: 276, w: 48, d: 48, r: 4 }, 864, 46, P, 3, .8), { tone: 'mid' }), -1, 40);
}
/* posed build with a per-segment cache: geometry is rebuilt only when a segment's rotation/scale/args change;
   a pure translation re-uses the cached SVG with a 2-D offset (iso projection is linear). */
const CACHE = new Map();
export const rk = (M) => M.R.map((v) => v.toFixed(4)).join(',') + '|' + (M.s || 1).toFixed(3);
export let QSTEP = .04;
export const setQStep = (v) => { QSTEP = v; };
const isAng = (k_) => !k_.startsWith('root') && !/^f\d/.test(k_);
export const quantPose = (q) => Object.fromEntries(Object.entries(q).map(([k_, v]) => [k_, isAng(k_) ? Math.round(v / QSTEP) * QSTEP : v]));
export function segXF(J, name, mod, quant) {
  const sg = SEGS[name]; let M = sg.j ? J[sg.j] : { R: I3, t: [0, 0, 0], s: 1 };
  const m = mod?.[name] || (sg.alias && mod?.[sg.alias]);
  let sc = m?.sc; if (sc != null && quant) sc = Math.round(sc / .05) * .05;
  if (sc != null && Math.abs(sc - 1) > 1e-4) { const p = sg.piv || [0, 0, 0]; M = comp(M, { R: I3.map((v) => v * sc), t: G0.sub3(p, G0.mul3(p, sc)), s: sc }); }
  if (m?.off) M = { ...M, t: G0.add3(M.t, m.off) };
  return M;
}
// 2-D affine that best maps the projection of a segment posed by Mq onto its projection posed by M (least squares on 4 probe points)
export function affine2(Mq, M, piv) {
  const src = [], dst = [];
  for (const d of [[0, 0, 0], [120, 0, 0], [0, 120, 0], [0, 0, 120]]) { const x = G0.add3(piv, d); src.push(k.iso(xfPoint(Mq, x), P)); dst.push(k.iso(xfPoint(M, x), P)); }
  const N = [[0, 0, 0], [0, 0, 0], [0, 0, 0]], bx = [0, 0, 0], by = [0, 0, 0];
  for (let i = 0; i < 4; i++) { const v = [src[i][0], src[i][1], 1]; for (let r_ = 0; r_ < 3; r_++) { for (let c = 0; c < 3; c++) N[r_][c] += v[r_] * v[c]; bx[r_] += v[r_] * dst[i][0]; by[r_] += v[r_] * dst[i][1]; } }
  const solve = (A, b) => { const m = A.map((row, i) => [...row, b[i]]); for (let i = 0; i < 3; i++) { let p = i; for (let j = i + 1; j < 3; j++) if (Math.abs(m[j][i]) > Math.abs(m[p][i])) p = j; [m[i], m[p]] = [m[p], m[i]]; for (let j = 0; j < 3; j++) if (j !== i) { const f_ = m[j][i] / m[i][i]; for (let c = i; c < 4; c++) m[j][c] -= f_ * m[i][c]; } } return [m[0][3] / m[0][0], m[1][3] / m[1][1], m[2][3] / m[2][2]]; };
  const [a, c, e] = solve(N, bx), [b, d, f_] = solve(N, by);
  return [a, b, c, d, e, f_];
}
const invXF = (M) => { const s2 = (M.s || 1) ** 2, Rt = [M.R[0], M.R[3], M.R[6], M.R[1], M.R[4], M.R[7], M.R[2], M.R[5], M.R[8]].map((v) => v / s2); return { R: Rt, t: G0.mul3(mv(Rt, M.t), -1), s: 1 / (M.s || 1) }; };
export const HAND_SEGS = ['handP', 'handF0', 'handF1', 'handF2', 'handF3', 'handF4'];
const BYSEG = new Map(); // name|args -> [entries], name -> [entries]
function buildSeg(key, name, Mq, o) {
  ITEMS = []; XF = Mq;
  try { (DYN[name] || SEG[name])(o); } finally { XF = null; }
  const c = { key, items: ITEMS, M: Mq, name, args: key.slice(key.lastIndexOf('|') + 1) };
  CACHE.set(key, c);
  for (const bk of [name + '|' + c.args, name]) { let a = BYSEG.get(bk); if (!a) BYSEG.set(bk, (a = [])); a.push(c); }
  return c;
}
function nearest(name, args, Mq) {
  const a = BYSEG.get(name + '|' + args) || BYSEG.get(name); if (!a) return null;
  let best = null, bd = 1e9; const s = Mq.s || 1;
  for (const c of a) { let d = Math.abs((c.M.s || 1) - s) * 3; for (let i = 0; i < 9; i++) d += Math.abs(c.M.R[i] - Mq.R[i]); if (d < bd) { bd = d; best = c; } }
  // A 2-D warp cannot represent a substantially different 3-D rotation.
  // Build the real pose when no close keyframe exists, avoiding detached limbs on a cold cache.
  return bd <= .16 ? best : null;
}
const PEND = new Map();
export let onBuilt = null; export const setOnBuilt = (fn) => { onBuilt = fn; };
function queueBuild(key, name, Mq, o) {
  if (PEND.has(key)) return;
  PEND.set(key, { name, Mq, o: { handMode: o.handMode, curl: o.curl && o.curl.slice(), grip: o.grip, panel: o.panel, roll: o.roll } });
  if (PEND.size === 1) pumpBuild();
}
export const pendingBuilds = () => PEND.size;
function pumpBuild() {
  const ric = globalThis.requestIdleCallback || ((cb) => setTimeout(() => cb({ timeRemaining: () => 6 }), 16));
  ric((dl) => {
    const t0 = performance.now();
    for (const [key, j] of PEND) { if (!CACHE.has(key)) buildSeg(key, j.name, j.Mq, j.o); PEND.delete(key); if (performance.now() - t0 > Math.max(3, dl.timeRemaining() - 2)) break; }
    onBuilt && onBuilt();
    if (PEND.size) pumpBuild();
  }, { timeout: 120 });
}
export function warmPose(q, o) { return posedItems(q, { ...o, warm: true }) !== null; }
export function posedItems(q, o = {}) {
  const J = jointsOf(q), Jq = jointsOf(quantPose(q)), out = [], mod = o.mod || {}, t0 = performance.now();
  const list = ['pelvis', 'torso', 'head', 'uarmR', 'uarmL', 'farmR', 'farmL', 'handL', 'thighR', 'thighL', 'shinR', 'shinL', 'footR', 'footL', 'chestPanel', ...HAND_SEGS, 'gripR', 'wheelR', 'wheelL', 'base', 'pedestal', 'worktable'];
  for (const name of list) {
    const sg = SEGS[name], m = mod[name] || (sg.alias && mod[sg.alias]);
    const op = m?.op ?? (sg.dyn && !(sg.alias === 'handR' || name === 'chestPanel') ? 0 : 1);
    if (op <= .005) continue;
    const M = segXF(J, name, mod), Mq = segXF(Jq, name, mod, true);
    const fi = name.startsWith('handF') ? +name[5] : -1;
    const args = name === 'handP' ? hmode(o) : fi >= 0 ? hmode(o) + (o.curl?.[fi] ?? .3).toFixed(3) : name === 'gripR' ? (o.grip ?? .3).toFixed(3) : name === 'chestPanel' ? (o.panel || 0).toFixed(3) : (name === 'wheelR' || name === 'wheelL' || name === 'base') ? (o.roll || 0).toFixed(3) : '';
    const key = name + '|' + rk(Mq) + '|' + args;
    let c = CACHE.get(key);
    if (o.warm) { if (!c) { if (performance.now() - t0 > o.budget) return null; buildSeg(key, name, Mq, o); } continue; }
    if (!c && o.lazy) {
      // lazy: never build on the frame path when a nearby keyframe exists — draw the nearest cached
      // keyframe of this segment through the affine impostor, and build the exact one at idle time
      const near = nearest(name, args, Mq);
      if (near) { c = near; if (!(o.low && o.low(name, op))) queueBuild(key, name, Mq, o); }
    }
    if (!c) c = buildSeg(key, name, Mq, o);
    const piv = sg.piv || PIV[sg.j] || (sg.j === 'wrR' ? WRIST : [0, 0, 1000]);
    const A = affine2(c.M, M, piv), D = comp(M, invXF(c.M));
    const ident = Math.abs(A[0] - 1) + Math.abs(A[1]) + Math.abs(A[2]) + Math.abs(A[3] - 1) < 1e-6;
    c.items.forEach((it, i) => { const p = xfPoint(D, it.p); out.push({ id: name + ':' + i, seg: name, g: it.g, key: it.key + k.depthOf(p, P) - k.depthOf(it.p, P), svg: it.svg, A: ident ? null : A, dx: A[4], dy: A[5], op, p, r: it.r, ver: c.key }); });
  }
  return out;
}
export function staticItems() { return posedItems(restPose(), { handMode: 'hand.tendon', curl: [.3, .3, .3, .3, .3] }); }
export function poseItemsAt(q, o) { return posedItems(q, o); }

export const floorPath = k.haloOf({ x: -210, y: -130, w: 420, d: 320, r: 130 }, 0, 1, P);
export function inXF(M, fn) { const prev = XF; XF = M; try { return fn(); } finally { XF = prev; } }
export function __seg(n) { ITEMS = []; (DYN[n] || SEG[n])({ curl: [.3, .3, .3, .3, .3], handMode: 'hand.tendon' }); return ITEMS; }
export const __cache = () => CACHE;
