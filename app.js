/* Robot Anatomy Atlas v4 — the humanoid is a real iso-kit model (world mm, z up), fixed iso camera 45°/30°.
   Click a part → camera zooms (viewBox), the part opens in place; the model is never scaled. */
import * as RB from './robot.mjs';
import { ISO_CSS } from './kit/iso-kit.mjs';
const $ = (id) => document.getElementById(id);
const A = window.ATLAS, art = $('art'), card = $('card'), hot = $('hot'), world = $('world'), pop = $('pop'), sheet = $('sheet');
const TOP = Object.fromEntries(A.topics.map((t) => [t.id, t])), CO = Object.fromEntries(A.companies.map((c) => [c.id, c])), EN = Object.fromEntries(A.entries.map((e) => [e.id, e]));
const BY_TOPIC = {}; A.links.forEach((l) => (BY_TOPIC[l.topic_id] = BY_TOPIC[l.topic_id] || []).push(l));
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const SYSTEM_GROUP = A.company_groups.find(g => g.id === 'system');
const WHOLE = SYSTEM_GROUP.company_ids.map(id => CO[id]);
const WHOLE_IDS = new Set(WHOLE.map(c => c.id));
const SYSTEM_SUPPORT = SYSTEM_GROUP.supporting_company_ids.map(id => CO[id]);
const SYSTEM_IDS = new Set([...WHOLE, ...SYSTEM_SUPPORT].map(c => c.id));
const BRAIN_T = ['decision.task', 'decision.prediction', 'decision.policy', 'control.generation', 'control.coordination', 'learning.data', 'learning.methods', 'learning.validation', 'learning.deployment', 'compute.external'];
const st = document.createElement('style'); st.textContent = ISO_CSS; document.head.appendChild(st);
art.classList.add('iso-svg'); card.classList.add('iso'); card.dataset.theme = 'light';
art.setAttribute('preserveAspectRatio', 'xMidYMid meet');

const iso = (p) => RB.at(p);
const BRAIN_LIFT = 300;
// hit/c/cam are world points (mm); R = focus radius and span = camera height, both in viewBox units
const DET = [
  { id: 'brain', name: '虚拟大脑', sub: '任务 · 世界模型 · 策略 · 学习', hit: [0, 0, 1750], c: [0, 0, 1660 + BRAIN_LIFT], R: 340, cam: [-10, 0, 1950], span: 820, topics: BRAIN_T },
  { id: 'perception', name: '感知', sub: 'VISION · TOUCH · PROPRIOCEPTION', hit: [-10, 104, 1620], c: [0, 90, 1620], R: 150, cam: [0, 160, 1660], span: 820, camT: { 'perception.environment': [-20, 200, 1730], 'perception.contact': [240, 440, 1048], 'perception.proprioception': [300, 0, 1110] }, RT: { 'perception.contact': 55 }, spanT: { 'perception.environment': 680, 'perception.contact': 200, 'perception.proprioception': 760 }, cT: { 'perception.contact': [240, 440, 1048], 'perception.proprioception': [274, 0, 1110] }, topics: ['perception.environment', 'perception.contact', 'perception.proprioception'] },
  { id: 'hand', joint: 'wrR', name: '手与末端', sub: 'TENDON · LINKAGE · GEARED · GRIPPER', hit: [228, 400, 1110], c: [228, 330, 1100], R: 220, cam: [228, 330, 1090], span: 600, spanP: 480, topics: ['hand.tendon', 'hand.linkage', 'hand.geared', 'hand.gripper'] },
  { id: 'actuation', name: '关节与执行', sub: 'ROTARY · LINEAR', hit: [190, 0, 1030], c: [200, 0, 1030], R: 190, cam: [230, 0, 1030], span: 700, camT: { 'actuation.linear': [470, -40, 830] }, RT: { 'actuation.linear': 230, 'actuation.rotary': 250 }, TA: { 'actuation.linear': -40 }, spanT: { 'actuation.linear': 980 }, cT: { 'actuation.linear': [700, -40, 860] }, topics: ['actuation.rotary', 'actuation.linear'] },
  { id: 'chest', name: '计算 · 能源 · 驱动', sub: 'COMPUTE · POWER · DRIVE', hit: [0, 110, 1320], c: [0, 60, 1290], R: 300, cam: [0, 80, 1270], span: 1100, camT: { 'control.execution': [10, 50, 1300], 'power.supply': [0, 40, 1260] }, spanT: { 'control.execution': 640, 'power.supply': 760 }, capT: { 'power.supply': 140, 'control.execution': 70 }, topics: ['compute.edge', 'power.supply', 'control.execution'] },
  { id: 'body', name: '移动与作业形态', sub: 'BIPED · WHEELED · WHEEL-LEG · FIXED ARM', hit: [100, 0, 300], c: [0, 30, 860], R: 820, cam: [-60, 30, 830], span: 3900, camT: { 'body.fixed': [40, 120, 830] }, capT: { 'body.biped': 80, 'body.wheeled': 80, 'body.wheel_leg': 80, 'body.fixed': 80 }, topics: ['body.biped', 'body.wheeled', 'body.wheel_leg', 'body.fixed'] },
  { id: 'system', name: '整机厂商', sub: 'ROBOT MAKERS · SYSTEM INTEGRATION', hit: [-220, 0, 1250], c: [0, 30, 860], R: 820, cam: [-60, 30, 830], span: 3900, topics: ['body.integration'] },
];
const DETOF = {}; DET.forEach((d) => d.topics.forEach((t) => (DETOF[t] = d)));
const SHORT = { 'decision.task': '任务理解', 'decision.prediction': '世界模型', 'decision.policy': '动作策略', 'control.generation': '运动规划', 'control.coordination': '全身协调', 'learning.data': '经验数据', 'learning.methods': '技能学习', 'learning.validation': '仿真验证', 'learning.deployment': '实际作业', 'compute.external': '外部计算' };
// brain nodes: [x mm, z mm] on the frontal/lateral surface of the organ
const BN = { 'decision.task': [-70, 40], 'decision.prediction': [10, 58], 'decision.policy': [-20, 10], 'control.generation': [56, 24], 'control.coordination': [74, -14], 'learning.data': [-84, -6], 'learning.methods': [-44, -34], 'learning.validation': [14, -46], 'learning.deployment': [-80, -52], 'compute.external': [80, 62] };
const EXT = { 'perception.environment': [0, 104, 1620], 'perception.contact': [248, 420, 1080], 'perception.proprioception': [274, 0, 1110], 'control.execution': [72, 60, 1300], 'compute.edge': [-68, 60, 1330] };

const S = { view: 'over', sel: Object.fromEntries(DET.map((d) => [d.id, d.topics[0]])), t: {}, co: null, open: false, hist: [], emerge: 0, paused: matchMedia('(prefers-reduced-motion: reduce)').matches, demoTime: 0 };
DET.forEach((d) => d.topics.forEach((t) => (S.t[t] = t.startsWith('hand') ? .35 : .3)));

/* ---------- scene (v8: articulated, posed every frame, per-segment cached) ---------- */
const wrap = (items) => items.slice().sort((a, b) => a.key - b.key).map((i) => `<g data-g="${i.g}">${i.svg}</g>`).join('');
const GHOST = { brain: ['headshell', 'visor'], perception: ['headshell', 'visor'], chest: ['torsoshell'], actuation: ['hip', 'thigh1', 'pelvis', 'knee1', 'shin1', 'farmR', 'handL', 'hand'], hand: ['farmR', 'handL', 'farmL', 'thigh-1', 'thigh1', 'hip', 'pelvis', 'waist', 'knee-1', 'knee1', 'leg'] };
const SVGNS = 'http://www.w3.org/2000/svg';
const RM = matchMedia('(prefers-reduced-motion: reduce)');
const DK = Object.keys(RB.DOF);
const W0 = { grip: 0, wheeled: 0, wheel_leg: 0, fixed: 0, biped: 0 };
Object.assign(S, { q: RB.restPose(), qb: RB.restPose(), fing: [.35, .35, .35, .35, .35], fingC: [.35, .35, .35, .35, .35], w: { ...W0 }, tr: null, phase: 0, mod: {}, J: null, fps: [] });
function routeTarget() {
  const v = S.view, sel = v !== 'over' ? S.sel[v] : null, q = RB.restPose(), w = { ...W0 };
  if (v === 'hand') { Object.assign(q, { 'shR.f': .32, 'shR.a': .12, elR: .2 }); if (sel === 'hand.gripper') w.grip = 1; }
  if (v === 'brain') Object.assign(q, { 'neck.r': .08, 'neck.f': .12 });
  if (v === 'body') {
    if (sel === 'body.biped') w.biped = 1;
    if (sel === 'body.wheeled') w.wheeled = 1;
    if (sel === 'body.wheel_leg') { w.wheel_leg = 1; Object.assign(q, { 'shR.f': .36, 'shL.f': .16, elL: .2 }); }
    if (sel === 'body.fixed') { w.fixed = 1; Object.assign(q, { 'shR.f': .36, 'shR.a': .28, elR: -.56, 'wrR.p': -.2 }); }
  }
  return { q, w };
}
function startTr(dur = 950) {
  S.demoTime = 0;
  const t = S.sel[S.view];
  if (DEMOS[t]) S.t[t] = t === 'actuation.rotary' ? 0 : .06;
  if (S.view === 'hand') S.fing = Array(5).fill(.06);
  S.tr = { t0: performance.now(), dur, q0: { ...S.qb }, w0: { ...S.w } }; kick();
}
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const GAIT = 1.7; // s per cycle
// fixed work cell: reach-in / dwell / lift-out loop (6 s) instead of a bare sine — eased, continuous, no steps
const FIXED_T = 6;
// hand loops: 150 cached curl poses per 5 s loop (30 steps/s, was 96 → 19 steps/s and visibly stepped); all are pre-warmed
const HAND_STEPS = 150;
function fixedWave(time) { const p = time / FIXED_T % 1, a = smooth(0, .35, p) - smooth(.55, .9, p);
  return [a * .14, a * .2, -a * .12]; }
// wheeled / wheel-leg: forward speed (mm/s). The floor scrolls back at exactly this speed and the wheels
// turn at speed / radius, so tread marks never slip against the floor.
const ROLL_V = 280, WHEEL_R = 92, ROLL_Q = Math.PI * 2 / 120;
const STRIDE = 300 / .6; // floor travel per gait cycle — stance foot moves back at exactly this speed, so the floor moves with it (feet planted)
const HIPSG = (() => { const o = {}; for (const s_ of ['R', 'L']) { const q0 = RB.restPose(), q1 = { ...q0, [`hip${s_}.a`]: .02 }, a = RB.xfPoint(RB.jointsOf(q0)['an' + s_], RB.PIV['an' + s_]), b = RB.xfPoint(RB.jointsOf(q1)['an' + s_], RB.PIV['an' + s_]); o[s_] = Math.sign(b[0] - a[0]) || 1; } return o; })();
function floorMarks() {
  const wb0 = S.w?.biped || 0, wr = Math.max(S.w?.wheeled || 0, S.w?.wheel_leg || 0), wb = Math.max(wb0, wr); if (wb < .02) return '';
  const ph = S.phase, off = (wb0 >= wr ? STRIDE * ph : (S.travel || 0)) % 250; let s = '';
  if (wr > .02) { // tyre tracks under the wheels (wheel-leg x=±96, wheeled base x=±206) with short dashes that scroll with the floor
    const xs = (S.w.wheeled || 0) > (S.w.wheel_leg || 0) ? [-206, 206] : [-96, 96];
    for (const x of xs) for (let k = -6; k <= 6; k++) { const y0 = k * 125 - ((S.travel || 0) % 125), a = wr * Math.max(0, 1 - Math.abs(y0) / 900); if (a < .03) continue;
      s += `<path class="iso-line" d="M${P(iso([x, y0, 0]))}L${P(iso([x, y0 + 60, 0]))}" style="opacity:${f(a * .7)};stroke-width:2.2"/>`; } }
  for (let k = -4; k <= 4; k++) { const y = k * 250 - off, a = wb * Math.max(0, 1 - Math.abs(y) / 1050); if (a < .02) continue;
    s += `<path class="iso-line" d="M${P(iso([-330, y, 0]))}L${P(iso([330, y, 0]))}" style="opacity:${f(a * .55)}" stroke-dasharray="6 7"/>`; }
  for (const [s_, x, o] of [['R', 96, 0], ['L', -96, .5]]) { const p = (ph + o) % 1;
    for (let k = p < .6 ? 1 : 0; k < 4; k++) { const yc = 150 - STRIDE * (p + k) + 40, a = wb * (.75 - k * .18) * Math.max(0, 1 - Math.abs(yc) / 1000); if (a < .03) continue;
      const pts = [[x - 34, yc - 95], [x + 34, yc - 95], [x + 34, yc + 95], [x - 34, yc + 95]].map(([u, v]) => P(iso([u, v, 0])));
      s += `<path class="iso-line" d="M${pts.join('L')}Z" style="opacity:${f(a)};fill:rgba(40,40,44,.08)"/>`; } }
  return s;
}
function composeQ(qb, u, fingC, w, phase, T) {
  const q = {}; for (const k2 of DK) q[k2] = RB.clampDof(k2, qb[k2] + (u[k2] || 0));
  fingC.forEach((v, i) => (q['f' + i] = v));
  // wheeled / fixed: legs fold up as they fade
  for (const s_ of ['R', 'L']) { q[`hip${s_}.f`] += 1.2 * w.wheeled + .25 * w.fixed; q['kn' + s_] += -2.0 * w.wheeled - .4 * w.fixed; }
  // wheel-leg: a controlled ride-height cycle above the wheels
  if (w.wheel_leg > 0) { const c = .35 + .55 * (T['body.wheel_leg'] ?? .3), [h, kn] = RB.legIK(0, 905 - 300 * c);
    for (const s_ of ['R', 'L']) { q[`hip${s_}.f`] = lerp(q[`hip${s_}.f`], h, w.wheel_leg); q['kn' + s_] = lerp(q['kn' + s_], kn, w.wheel_leg); q[`an${s_}.p`] = lerp(q[`an${s_}.p`], -(h + kn), w.wheel_leg); } }
  // biped: gait cycle in place (stance foot slides back as on a treadmill), CoM sways over the stance foot
  if (w.biped > 0) {
    for (const [s_, off] of [['R', 0], ['L', .5]]) {
      const p = (phase + off) % 1, st = p < .6; const Sd = 300;
      const y = st ? Sd / 2 - Sd * (p / .6) : -Sd / 2 + Sd * smooth(0, 1, (p - .6) / .4), lift = st ? 0 : 70 * Math.sin(Math.PI * (p - .6) / .4);
      const [h, kn] = RB.legIK(y, 870 - lift);
      q[`hip${s_}.f`] = lerp(q[`hip${s_}.f`], h, w.biped); q['kn' + s_] = lerp(q['kn' + s_], kn, w.biped);
      q[`an${s_}.p`] = lerp(q[`an${s_}.p`], -(h + kn) + (st ? 0 : .15 * Math.sin(Math.PI * (p - .6) / .4)), w.biped);
    }
    const sway = 20 * Math.sin(2 * Math.PI * phase) * w.biped;
    q['root.x'] += sway;
    // foot lock (lateral): counter-rotate the hips so both feet stay on their tracks while the pelvis sways
    for (const s_ of ['R', 'L']) { const H = RB.legH(q[`hip${s_}.f`], q['kn' + s_]); q[`hip${s_}.a`] = RB.clampDof(`hip${s_}.a`, q[`hip${s_}.a`] - sway / (HIPSG[s_] * H)); }
    q['shL.f'] += -.28 * Math.sin(2 * Math.PI * phase) * w.biped;
  }
  // Morph and gait offsets must also respect limits, before computing ground contact.
  for (const k2 of DK) q[k2] = RB.clampDof(k2, q[k2]);
  // ground contact: lower the root so the lower foot / wheel stays on the floor
  const wIK = 1 - smooth(0, .25, Math.max(w.wheeled, w.fixed));
  const Hs = ['R', 'L'].map((s_) => RB.legH(q[`hip${s_}.f`], q['kn' + s_]) * Math.cos(q[`hip${s_}.a`]));
  q['root.z'] += wIK * (Math.max(...Hs) - 908);
  // morph modifiers
  const lo = 1 - Math.max(w.wheeled, w.fixed), mod = {};
  for (const s_ of ['R', 'L']) { mod['thigh' + s_] = { op: lo }; mod['shin' + s_] = { op: lo }; mod['foot' + s_] = { op: lo * (1 - w.wheel_leg), sc: 1 - .6 * w.wheel_leg }; mod['wheel' + s_] = { op: w.wheel_leg * lo, sc: .4 + .6 * w.wheel_leg }; }
  mod.base = { op: w.wheeled, off: [0, 0, -90 * (1 - w.wheeled)] }; mod.pedestal = { op: w.fixed, off: [0, 0, -90 * (1 - w.fixed)] }; mod.worktable = { op: w.fixed };
  mod.handR = { op: 1 - w.grip, sc: 1 - .65 * w.grip }; mod.gripR = { op: w.grip, sc: .35 + .65 * w.grip };
  return { q, mod };
}
// Curated, repeating motions use a finite set of poses rather than arbitrary dragging.
const DEMOS = {
  'hand.tendon': 5, 'hand.linkage': 5, 'hand.geared': 5, 'hand.gripper': 5,
  'actuation.rotary': 6, 'actuation.linear': 5,
  'perception.environment': 6, 'perception.contact': 5, 'perception.proprioception': 6,
  'body.wheeled': 4, 'body.wheel_leg': 6, 'body.fixed': 6, 'body.biped': 1.7,
  'control.execution': 4, 'power.supply': 4,
};
function demoRunning() { return !S.paused && !document.hidden && sheet.classList.contains('hide'); }
function demoFrame(dt) {
  const t = S.view === 'over' ? null : S.sel[S.view], duration = DEMOS[t];
  if (!duration || !demoRunning() || S.anim || S.tr) return false;
  if (t === 'control.execution' || t === 'power.supply') return false; // signal flow runs in CSS
  S.demoTime += dt;
  // Hand curls are cached per curl value, so they keep a finite pose set; every other demo runs on a
  // continuous phase (poses are already quantised inside the renderer, the affine warp fills the gap).
  // The old 96-step floor made 6 s loops advance at 16 steps/s, which read as stutter (arm work cell).
  const raw = S.demoTime / duration % 1, phase = S.view === 'hand' ? Math.floor(raw * HAND_STEPS) / HAND_STEPS : t.startsWith('body.') ? raw : Math.floor(raw * 240) / 240;
  const cycle = (1 - Math.cos(phase * Math.PI * 2)) / 2;
  const value = t === 'actuation.rotary' ? phase * 2 : .06 + .72 * cycle;
  S.t[t] = Number(value.toFixed(3));
  if (S.view === 'hand') { S.fing = Array(5).fill(S.t[t]); S.fingC = S.fing.slice(); }
  return true;
}
function togglePlayback() { S.paused = !S.paused; playbackUI(); kick(); }
function playbackUI() {
  playback.textContent = S.paused ? '▷ 播放演示' : 'Ⅱ 暂停演示';
  playback.setAttribute('aria-pressed', String(!S.paused));
  card.classList.toggle('demo-paused', !demoRunning());
}
function poseFrame(now, dt) {
  const playing = demoFrame(dt);
  const tg = routeTarget();
  if (S.view === 'body' && S.sel.body === 'body.fixed') { const wv = fixedWave(S.demoTime); tg.q['shR.f'] += wv[0]; tg.q.elR += wv[1]; tg.q['wrR.p'] += wv[2]; }
  if (S.tr) { const k_ = Math.min(1, (now - S.tr.t0) / S.tr.dur), e = easeIO(k_);
    for (const k2 of DK) S.qb[k2] = lerp(S.tr.q0[k2], tg.q[k2], e);
    for (const k2 in W0) S.w[k2] = lerp(S.tr.w0[k2], tg.w[k2], e);
    if (k_ >= 1) S.tr = null;
  } else { Object.assign(S.qb, tg.q); Object.assign(S.w, tg.w); }
  const damp = 1 - Math.exp(-dt * 11);
  let moving = !!S.tr || playing;
  for (let i = 0; i < 5; i++) { const d = S.fing[i] - S.fingC[i]; if (Math.abs(d) > 1e-4) { S.fingC[i] += d * damp; moving = true; } else S.fingC[i] = S.fing[i]; }
  if (S.w.biped > 0) { if (demoRunning() && !S.anim && !S.tr) { S.phase = (S.phase + dt / GAIT) % 1; moving = true; } }
  const wr = Math.max(S.w.wheeled, S.w.wheel_leg);
  if (wr > 0 && demoRunning() && !S.anim) { S.travel = ((S.travel || 0) + ROLL_V * dt * smooth(.6, 1, wr)) % 60000; moving = true; }
  S.rollQ = wr > 0 ? Math.round((((S.travel || 0) / WHEEL_R) % (Math.PI * 2)) / ROLL_Q) * ROLL_Q % (Math.PI * 2) : 0;
  const { q, mod } = composeQ(S.qb, {}, S.fingC, S.w, S.phase, S.t);
  // idle: breathing (chest rise) + weight shift — pure translations, so cached geometry is reused
  if (S.view === 'over' && demoRunning() && !RM.matches && !S.tr && !S.anim) {
    const t = now / 1000, br = 1.6 * Math.sin(t * 2 * Math.PI / 4.2), sw = 3 * Math.sin(t * 2 * Math.PI / 6.5);
    for (const n of ['pelvis', 'torso', 'head', 'uarmR', 'uarmL', 'farmR', 'farmL', 'handL', 'handR', 'gripR', 'chestPanel']) { mod[n] = mod[n] || {}; const o = mod[n].off || [0, 0, 0]; mod[n].off = [o[0] + sw, o[1], o[2] + (n === 'pelvis' ? 0 : br)]; }
    moving = true;
  }
  S.q = q; S.mod = mod; S.J = RB.jointsOf(q);
  // A transition can finish after demoFrame has already skipped this frame.
  // Keep one frame scheduled so the selected demonstration starts reliably.
  const demo = S.sel[S.view];
  if (!S.tr && !S.anim && DEMOS[demo] && demoRunning() && !['control.execution', 'power.supply'].includes(demo)) moving = true;
  return moving;
}
/* keyframe warm-up: during idle time, pre-build the segment keyframes every route transition / gait cycle will need */
const VC = new Map(); // parsed keyframe DOM cache
const WARM = []; const PARSEQ = new Map();
function queueWarm() {
  S.warmStarted = 1;
  const rest = RB.restPose(), T = { ...S.t };
  const order = ['hand.tendon', 'body.biped', 'body.wheeled', 'body.wheel_leg', 'body.fixed', 'hand.gripper', 'hand.linkage', 'hand.geared', 'decision.task'];
  const saveV = S.view, saveSel = { ...S.sel };
  for (const t of order) {
    const d = DETOF[t]; S.view = d.id; S.sel[d.id] = t; const tg = routeTarget();
    const steps = 100;
    for (let i = 1; i <= steps; i++) { const e = easeIO(i / steps), qb = {}, w = {};
      for (const k2 of DK) qb[k2] = lerp(rest[k2], tg.q[k2], e); for (const k2 in W0) w[k2] = lerp(0, tg.w[k2], e);
      WARM.push({ qb, w, hand: d.id === 'hand' ? t : 'hand.tendon', phase: 0, hv: d.id === 'hand', T }); }
    if (t === 'body.biped') for (let i = 0; i < 160; i++) WARM.push({ qb: tg.q, w: tg.w, hand: "hand.tendon", phase: i / 160, T });
    if (d.id === 'hand') for (let i = 0; i < HAND_STEPS; i++) { const c = Number((.06 + .72 * (1 - Math.cos(i / HAND_STEPS * Math.PI * 2)) / 2).toFixed(3)); WARM.push({ qb: tg.q, w: tg.w, hand: t, phase: 0, hv: true, T, curl: c, grip: c }); }
    if (t === 'body.fixed') for (let i = 0; i < 120; i++) { const wv = fixedWave(i / 120 * FIXED_T), qb = { ...tg.q }; qb['shR.f'] += wv[0]; qb.elR += wv[1]; qb['wrR.p'] += wv[2]; WARM.push({ qb, w: tg.w, hand: 'hand.tendon', phase: 0, T }); }
    if (t === 'body.wheel_leg') for (let i = 0; i < 60; i++) WARM.push({ qb: tg.q, w: tg.w, hand: 'hand.tendon', phase: 0, T: { ...T, 'body.wheel_leg': .06 + .72 * (1 - Math.cos(i / 60 * Math.PI * 2)) / 2 } });
    if (t === 'body.wheeled' || t === 'body.wheel_leg') for (let i = 0; i < 120; i++) WARM.push({ qb: tg.q, w: tg.w, hand: 'hand.tendon', phase: 0, T, roll: i * ROLL_Q });
  }
  S.view = saveV; S.sel = saveSel; Object.assign(S.sel, saveSel);
  pumpWarm();
}
function pumpWarm() {
  if (!WARM.length && !PARSEQ.size) return;
  const ric = window.requestIdleCallback || ((cb) => setTimeout(() => cb({ timeRemaining: () => 8 }), 30));
  ric((dl) => {
    const t0 = performance.now();
    while ((WARM.length || PARSEQ.size) && !S.tr && performance.now() - t0 < Math.max(3, Math.min(7, dl.timeRemaining() - 3))) {
      if (!WARM.length) { const [vk, svg] = PARSEQ.entries().next().value; PARSEQ.delete(vk); if (!VC.has(vk)) { const c = document.createElementNS(SVGNS, 'g'); c.innerHTML = svg; VC.set(vk, c); } continue; }
      const it = WARM[0], curl = Array(5).fill(it.curl ?? .06), r = composeQ(it.qb, {}, curl, it.w, it.phase, it.T);
      const q0 = { ...r.q, 'root.x': 0, 'root.y': 0, 'root.z': 0 }, o = { mod: r.mod, handMode: it.hand, curl, grip: it.grip ?? .06, budget: 3, roll: it.roll || 0 };
      const done = RB.warmPose(q0, o);
      if (done) { WARM.shift(); // also pre-parse the keyframe DOM so the first real transition does no HTML parsing
        for (const x of RB.posedItems(q0, o)) { const vk = x.id + '|' + x.ver; if (!VC.has(vk)) PARSEQ.set(vk, x.svg); } }
      while (PARSEQ.size && performance.now() - t0 < 5) { const [vk, svg] = PARSEQ.entries().next().value; PARSEQ.delete(vk); if (!VC.has(vk)) { const c = document.createElementNS(SVGNS, 'g'); c.innerHTML = svg; VC.set(vk, c); } }
    }
    pumpWarm();
  }, { timeout: 400 });
}
const NODES = new Map();
const COARSE = matchMedia('(pointer: coarse)').matches;
if (COARSE && RB.setQStep) RB.setQStep(.09);
const VC_ = 0; // parsed keyframe DOM, reused when a gait/transition keyframe comes back (no re-parse)
function syncRobot(items, opOf) {
  const root = $('robot'); items.sort((a, b) => a.key - b.key);
  const order = []; const seen = new Set();
  for (const it of items) {
    let n = NODES.get(it.id);
    if (!n) { n = document.createElementNS(SVGNS, 'g'); NODES.set(it.id, n); }
    if (n._v !== it.ver) { const vk = it.id + '|' + it.ver; let c = VC.get(vk); if (!c) { S.nParse = (S.nParse || 0) + 1; c = document.createElementNS(SVGNS, 'g'); c.innerHTML = it.svg; VC.set(vk, c); if (VC.size > 20000) VC.delete(VC.keys().next().value); } n.replaceChildren(c); n._v = it.ver; n.dataset.g = it.g; n.dataset.seg = it.seg; }
    const tr = it.A ? `matrix(${it.A.map((v, i) => (i < 4 ? v.toFixed(5) : f(v))).join(' ')})` : it.dx || it.dy ? `translate(${f(it.dx)} ${f(it.dy)})` : '';
    if (n._tr !== tr) { tr ? n.setAttribute('transform', tr) : n.removeAttribute('transform'); n._tr = tr; }
    const op = f(it.op * opOf(it)); if (n._op !== op) { n.style.opacity = op === '1' ? '' : op; n._op = op; }
    seen.add(it.id); order.push(n);
  }
  for (const [id, n] of NODES) if (!seen.has(id)) { n.remove(); NODES.delete(id); }
  // minimal reorder: keep the longest run already in order (LIS), move only the rest
  const cur = new Map(); let ci = 0; for (let c = root.firstChild; c; c = c.nextSibling) cur.set(c, ci++);
  const idx = order.map((n) => (cur.has(n) ? cur.get(n) : -1)), tails = [], tI = [], par = new Array(order.length).fill(-1);
  idx.forEach((v, i) => { if (v < 0) return; let lo = 0, hi = tails.length; while (lo < hi) { const m = (lo + hi) >> 1; if (tails[m] < v) lo = m + 1; else hi = m; } tails[lo] = v; tI[lo] = i; par[i] = lo ? tI[lo - 1] : -1; });
  const keep = new Set(); for (let i = tI[tails.length - 1] ?? -1; i >= 0; i = par[i]) keep.add(i);
  for (let i = order.length - 1; i >= 0; i--) { if (keep.has(i)) continue; const nx = i + 1 < order.length ? order[i + 1] : null; if (order[i].nextSibling !== nx || !order[i].parentNode) { root.insertBefore(order[i], nx); S.nMove = (S.nMove || 0) + 1; } }
}
let floorDone = false;
function brainNodes(lift, sel) {
  const c = [0, 64, 1660 + lift];
  let s = '';
  const pos = (id) => (BN[id] ? iso([BN[id][0], c[1], c[2] + BN[id][1]]) : EXT[id] ? iso(EXT[id]) : null);
  const rel = new Set(); A.flows.forEach((fl) => { if (fl.from_id === sel || fl.to_id === sel) rel.add(fl.id); });
  A.flows.forEach((fl) => { if (!BN[fl.from_id] || !BN[fl.to_id]) return; const a = pos(fl.from_id), b = pos(fl.to_id);
    const m = [(a[0] + b[0]) / 2 + (b[1] - a[1]) * .2, (a[1] + b[1]) / 2 - (b[0] - a[0]) * .2];
    s += `<path class="iso-line ${rel.has(fl.id) ? 'force' : 'bflow'}" data-tone="${rel.has(fl.id) ? 'red' : 'mid'}" d="M${P(a)}Q${P(m)} ${P(b)}"/>`; });
  const cx = iso(c)[0], cols = { L: [], R: [] };
  for (const id of BRAIN_T) { const p = pos(id); (BN[id][0] < 0 ? cols.L : cols.R).push({ id, p }); }
  for (const side of ['L', 'R']) {
    const list = cols[side].sort((a, b) => a.p[1] - b.p[1]); let y = -1e9;
    list.forEach((n) => { n.y = Math.max(n.p[1], y + 40); y = n.y; });
    const shift = (list[list.length - 1].y - list[list.length - 1].p[1]) / 2; list.forEach((n) => (n.y -= shift));
    list.forEach(({ id, p, y }) => { const lab = SHORT[id], w = lab.length * 15 + 26, L = side === 'L', x = L ? cx - 250 : cx + 335, bx = L ? x - w : x;
      s += `<g class="node ${id === sel ? 'on' : ''}" data-topic="${id}"><path class="iso-line" data-tone="mid" d="M${P(p)}L${f(L ? x + 6 : x - 6)},${f(y)}"/><rect class="hit" x="${f(bx)}" y="${f(y - 15)}" width="${w}" height="32" rx="2"/><circle class="nd" cx="${f(p[0])}" cy="${f(p[1])}" r="6"/><text class="lab" x="${f(bx + 10)}" y="${f(y + 2)}">${lab}</text><text class="cnt" x="${f(bx + 10)}" y="${f(y + 13)}">${(BY_TOPIC[id] || []).length} 家</text></g>`; });
  }
  return s;
}
const JP = (j, p) => iso(RB.xfPoint(S.J[j], p));
function overlaySVG(d) {
  // Vermilion annotations follow the biped: centre of mass and support polygon.
  let s = ''; const w = S.w;
  if (w.biped > .02) {
    const com = RB.xfPoint(S.J.root, [0, 10, 1060]), a = iso(com), b = iso([com[0], com[1], 0]);
    const stance = ((S.phase) % 1) < .6 ? 'R' : 'L', an = RB.xfPoint(S.J['an' + stance], RB.PIV['an' + stance]);
    const poly = [[-40, -80], [40, -80], [40, 170], [-40, 170]].map(([x, y]) => iso([an[0] + x, an[1] + y, 0]));
    s += `<g style="opacity:${f(w.biped)}"><path class="iso-line force" data-tone="red" stroke-dasharray="10 8" d="M${P(a)}L${P(b)}"/><path class="iso-line force thin" data-tone="red" d="M${poly.map(P).join('L')}Z"/><circle class="com" cx="${f(a[0])}" cy="${f(a[1])}" r="11"/><circle cx="${f(a[0])}" cy="${f(a[1])}" r="4" fill="#c4412a"/></g>`;
  }
  return s;
}
const FOCUSSEG = { hand: /^(farmR|handP|handF\d|gripR)$/, brain: /^head$/, perception: /^(head|farmR|handP|handF\d)$/, chest: /^(torso|chestPanel)$/, actuation: /^(thigh|shin|pelvis)/, body: /./, decision: /^head$/ };
RB.setOnBuilt && RB.setOnBuilt(() => { S.dirty = 1; kick(); });
function drawWorld() { S.dirty = 1; kick(); }
function paint() {
  const e = S.emerge, d = DET.find((x) => x.id === S.view);
  if (!floorDone) { floorDone = true; world.innerHTML = `<g id="floorG"><path class="iso-halo" d="${RB.floorPath}"/><g id="floorM"></g></g><g id="robot"></g><g id="live"></g><g id="ovl"></g>`; }
  const robot = $('robot');
  { const cn = (d && d.id !== 'system' && e > .01 ? 'focus' : '') + (S._mv ? ' mv' : ''); if (robot.className.baseVal !== cn) robot.className.baseVal = cn; }
  const GT = { 'perception.contact': ['farmR', 'thigh-1', 'thigh1', 'hip', 'pelvis', 'handL', 'farmL', 'waist', 'knee-1', 'knee1'], 'perception.proprioception': ['elbow1', 'farmR', 'uarm1', 'torsoshell'] };
  const sel = d ? S.sel[d.id] : null;
  const gh = d ? (GT[sel] || GHOST[d.id] || []) : [];
  const hlS = S.hl ? S.hl.segs : null;
  const handSemi = d && ((d.id === 'hand' && !['hand.geared', 'hand.gripper'].includes(sel)) || sel === 'perception.contact');
  const opOf = (it) => {
    if (hlS && !d) return hlS.has(it.seg) ? 1 : .2;
    if (gh.includes(it.g)) return 1 - (d.id === 'hand' ? (/^(handL|farmL)$/.test(it.g) ? 1 : .92) : .82) * e;
    if (handSemi && (it.g === 'hand' || it.g === 'handshell')) return 1 - .45 * e;
    return 1;
  };
  const _t0 = performance.now();
  // root translation goes on the #robot group (one transform) instead of every part: sway/bob no longer rewrites ~180 nodes per frame
  const RT = [S.q['root.x'], S.q['root.y'], S.q['root.z']], q0 = { ...S.q, 'root.x': 0, 'root.y': 0, 'root.z': 0 }, mod0 = { ...S.mod };
  if (mod0.worktable) { const o = mod0.worktable.off || [0, 0, 0]; mod0.worktable = { ...mod0.worktable, off: o.map((v, i) => v - RT[i]) }; }
  { const a = iso(RT), b = iso([0, 0, 0]), tr = `translate(${f(a[0] - b[0])} ${f(a[1] - b[1])})`; if (robot._tr !== tr) { robot.setAttribute('transform', tr); robot._tr = tr; } }
  const items = RB.posedItems(q0, { mod: mod0, handMode: d?.id === 'hand' ? sel : 'hand.tendon', curl: S.fingC, grip: S.view === 'hand' ? S.t['hand.gripper'] : .3, panel: d?.id === 'chest' ? e : 0, roll: S.rollQ || 0, lazy: true, low: (n) => !!(d && e > .5 && !(FOCUSSEG[d.id] || /^$/).test(n)) });
  const _t1 = performance.now(); syncRobot(items, opOf); const _t2 = performance.now();
  robot.querySelectorAll('[data-g]').forEach((g) => g.classList.toggle('hl', !!(hlS && hlS.has(g.dataset.seg))));
  const lv = focusSVG(d, e); const _t3 = performance.now(); if (lv !== liveLast) { $('live').innerHTML = lv; liveLast = lv; }
  (S.prof = S.prof || []).push([_t1 - _t0, _t2 - _t1, _t3 - _t2, performance.now() - _t3, items.length]); if (S.prof.length > 400) S.prof.shift();
  const fm = floorMarks(); if (fm !== S._fm) { $('floorM').innerHTML = fm; S._fm = fm; }
  const ov = overlaySVG(d) + (S.hl ? hlMarkers() : ''); if (ov !== S._ov) { $('ovl').innerHTML = ov; S._ov = ov; }
  world.classList.toggle('demo-flow', ['control.execution', 'power.supply'].includes(sel));
}
const FC = { key: null, html: '' };
let liveLast = '';
function focusSVG(d, e) {
  const id = d?.id, live = d && e > .01, sel = d ? S.sel[d.id] : null;
  const op = live ? clamp(e * 1.4) : 0;
  if (!live) return `<g id="focusG" data-det="${id || ''}" style="opacity:0"></g>`;
  const joint = id === 'hand' ? 'wrR' : id === 'chest' ? 'spine' : null;
  const Mq = joint ? RB.jointsOf(RB.quantPose(S.q))[joint] : null;
  const key = [id, sel, S.t[sel], id === 'brain' ? e.toFixed(3) : '', id === 'actuation' ? e.toFixed(3) : '', id === 'hand' ? S.fingC.map((v) => v.toFixed(3)).join() : '', Mq ? RB.rk(Mq) : ''].join('|');
  const sameBase = FC.key && FC.key.split('|').slice(0, 2).join('|') === key.split('|').slice(0, 2).join('|');
  if (key !== FC.key && !(S.tr && sameBase && joint && FC.Mq)) {
    let inner = [], over = '';
    if (id === 'brain') { inner = RB.brainItems(BRAIN_LIFT * e); over = brainNodes(BRAIN_LIFT * e, sel); }
    if (id === 'perception') inner = sel === 'perception.environment' ? RB.headInner(sel, S.t[sel]) : RB.sensorInner(sel, S.t[sel]);
    if (id === 'chest') inner = RB.inXF(Mq, () => RB.chestInner(sel));
    if (id === 'actuation') inner = RB.kneeInner(sel, e * (sel === 'actuation.rotary' ? 1 : 0), S.t[sel] * 6.283);
    if (id === 'hand') inner = RB.inXF(Mq, () => RB.forearmInner(sel, S.fingC));
    FC.key = key; FC.html = wrap(inner); FC.over = over; FC.Mq = Mq;
  }
  let tr = '';
  if (joint) { const A = RB.affine2(FC.Mq || Mq, S.J[joint], joint === 'wrR' ? RB.WRIST : RB.PIV.spine); tr = ` transform="matrix(${A.map((v, i) => (i < 4 ? v.toFixed(5) : f(v))).join(' ')})"`; }
  return `<g id="focusG" data-det="${id || ''}" style="opacity:${f(op)}"><g${tr}>${FC.html}</g>${FC.over || ''}</g>`;
}
function redrawFocus() { drawWorld(); }

/* ---------- camera ---------- */
let vb = [0, 0, 1, 1];
// card size is cached (reading clientWidth after DOM writes forced a synchronous layout on every call)
let CW = card.clientWidth, CH = card.clientHeight;
const _sz = () => { CW = card.clientWidth; CH = card.clientHeight; };
new ResizeObserver(() => { _sz(); typeof layout === 'function' && S.J && (S.dirty = 1); }).observe(card); addEventListener('resize', _sz);
function W() { return CW; } function H() { return CH; }
const land = () => W() > H() * 1.1;
// points of a detail that ride on a joint (the presented hand) are mapped through the target pose
function JT() { const tg = routeTarget(), q = {}; for (const k2 of DK) q[k2] = RB.clampDof(k2, tg.q[k2]); return RB.jointsOf(q); }
const onJ = (d, p, J) => (d.joint ? RB.xfPoint((J || JT())[d.joint], p) : p);
const camPt = (d) => onJ(d, (d.camT && d.camT[S.sel[d.id]]) || d.cam), cPt = (d) => onJ(d, (d.cT && d.cT[S.sel[d.id]]) || d.c, S.J);
function camFor(v) {
  if (v === 'system') { const b = camFor('over'); if (land()) return b; const f = 1.45, cx = b[0] + b[2]/2, cy = b[1] + b[3]/2; return [cx-b[2]*f/2, cy-b[3]*f*.35, b[2]*f, b[3]*f]; }
  const w = W(), h = H(), ar = w / h;
  if (v === 'over') { const b = land() ? [1560, 260, 1500, 3480] : [1940, 260, 1060, 3480]; if (b[2] / b[3] > ar) { const hh = b[2] / ar; return [b[0], b[1] - (hh - b[3]) / 2, b[2], hh]; } const ww = b[3] * ar; return [b[0] - (ww - b[2]) / 2, b[1], ww, b[3]]; }
  const d = DET.find((x) => x.id === v), c = iso(camPt(d));
  const spn = (d.spanT && d.spanT[S.sel[d.id]]) || d.span;
  if (land()) { const vh = spn, vw = vh * ar; return [c[0] - vw * .42, c[1] - vh / 2, vw, vh]; }
  const vw = (d.spanT && d.spanT[S.sel[d.id]]) ? spn * 1.2 : d.spanP || spn * 1.3, vh = vw / ar; return [c[0] - vw / 2, c[1] - vh * .34, vw, vh];
}
function setVB(v) { vb = v; art.setAttribute('viewBox', v.map(f).join(' ')); }
const tweens = []; const easeIO = (t) => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
function tween(dur, fn, done) { tweens.push({ t0: performance.now(), dur, fn, done }); kick(); }
let raf = 0, lastT = 0; function kick() { if (!raf) raf = requestAnimationFrame(loop); }
function loop(now) {
  { const mv = COARSE && !!S.tr; S._mv = mv; }
  raf = 0; const dt = lastT ? Math.min(.05, (now - lastT) / 1000) : 1 / 60; lastT = now;
  for (let i = tweens.length - 1; i >= 0; i--) {
    const t = tweens[i], k = Math.min(1, (now - t.t0) / t.dur);
    t.fn(easeIO(k));
    if (k >= 1) { tweens.splice(i, 1); t.done && t.done(); }
  }
  const c0 = performance.now(); const moving = poseFrame(now, dt); paint();
  layout(); S.fps.push(performance.now() - c0); (S.ft = S.ft || []).push(now); if (S.ft.length > 2000) S.ft.shift(); if (S.fps.length > 2000) S.fps.shift();
  if (tweens.length || moving) kick(); else lastT = 0;
}
function cancelNavigation() {
  tweens.length = 0; S.anim = false;
  art.style.transform = ''; art.style.willChange = ''; setVB(vb);
  down = null;
}
function fly(to, dur = 1100, done) {
  const a = vb.slice(), b = to; S.anim = true;
  tween(dur, (k) => {
    const w = Math.exp(lerp(Math.log(a[2]), Math.log(b[2]), k));
    const t = Math.abs(a[2] - b[2]) < 1 ? k : (a[2] - w) / (a[2] - b[2]);
    const cx = lerp(a[0] + a[2] / 2, b[0] + b[2] / 2, t), cy = lerp(a[1] + a[3] / 2, b[1] + b[3] / 2, t);
    const hh = w * (b[3] / b[2]), v = [cx - w / 2, cy - hh / 2, w, hh];
    // phone: the SVG keeps its start viewBox and the compositor scales/translates the raster (no SVG relayout per frame)
    if (COARSE) { vb = v; const sc = a[2] / v[2], k_ = W() / v[2]; art.style.transform = `translate(${f((a[0] - v[0]) * k_)}px,${f((a[1] - v[1]) * k_)}px) scale(${sc.toFixed(5)})`; }
    else setVB(v);
  }, () => { if (COARSE) { art.style.transform = ''; art.style.willChange = ''; setVB(b); } S.anim = false; done && done(); });
  if (COARSE) { art.style.transformOrigin = '0 0'; art.style.willChange = 'transform'; }
}
function toScreen(p) { const s = W() / vb[2]; return [(p[0] - vb[0]) * s, (p[1] - vb[1]) * s]; }

/* ---------- navigation with emerge ---------- */
function go(view, push = true) {
  if (view === S.view) return;
  if (push) S.hist.push(S.view);
  cancelNavigation();
  S.view = view;
  if (view === 'over') { S.fing = [.35, .35, .35, .35, .35]; }
  startTr(view === 'over' ? 1100 : 950);
  closePop(true);
  S.trayOpen = false;

  if (view === 'over') {
    // recede then settle overview camera
    const a = S.emerge;
    S.anim = true;
    tween(700, (k) => { S.emerge = lerp(a, 0, k); drawWorld(); }, () => {
      S.emerge = 0; drawWorld();
      fly(camFor('over'), 900, () => { S.anim = false; ui(); });
    });
  } else {
    // fly in + emerge together
    S.emerge = 0; drawWorld();
    fly(camFor(view), 1000);
    tween(900, (k) => { S.emerge = k; drawWorld(); }, () => { S.emerge = 1; drawWorld(); ui(); });
  }
  ui();
}
function pick(topic) {
  const d = DETOF[topic]; if (!d) return;
  if (S.view !== d.id) { S.sel[d.id] = topic; go(d.id); }
  if (S.sel[d.id] !== topic) { cancelNavigation(); S.sel[d.id] = topic; S.emerge = 1; startTr(); redrawFocus(); fly(camFor(d.id), 900); }
  ui();
}
function back() {
  if (!sheet.classList.contains('hide')) return closeSheet();
  if (S.co) return closePop();
  if (S.view !== 'over') { S.hist = []; go('over', false); }
}

/* ---------- overlay UI ---------- */
function btn(cls, html, on) {
  const b = document.createElement('button'); b.type = 'button'; b.className = cls; b.innerHTML = html;
  b.onclick = (e) => { e.stopPropagation(); on(); }; hot.appendChild(b); return b;
}
const OV = DET.map((d) => ({
  d,
  b: btn('hs part', `<i class="d"></i><span>${d.name}</span>`, () => go(d.id)),
}));
const TABS = {};
DET.forEach((d) => d.topics.forEach((t) => {
  if (d.id !== 'brain' && d.id !== 'system') TABS[t] = btn('hs', `<i class="d"></i><span>${esc(TOP[t].name)} <small>${(BY_TOPIC[t] || []).length}</small></span>`, () => pick(t));
}));
const cap = document.createElement('div'); cap.className = 'cap'; hot.appendChild(cap);
const tray = document.createElement('div'); tray.className = 'tray'; hot.appendChild(tray);
const playback = btn('playback', 'Ⅱ 暂停演示', togglePlayback);
playback.setAttribute('aria-label', '播放或暂停自动演示');
let trayKey = '';
function ui() {
  const v = S.view, d = DET.find((x) => x.id === v);
  $('fig').textContent = d ? `Fig 3.${DET.indexOf(d) + 1}` : 'Fig 3';
  $('title').textContent = d ? d.sub : 'HUMANOID · ROBOT ANATOMY ATLAS';
  $('back').textContent = v === 'over' ? '点击部位进入' : '← 整机';
  crumbs(); playbackUI();
  if (d) { const t = S.sel[d.id], T = TOP[t];
    cap.innerHTML = d.id === 'system' ? '<b>整机厂商</b><div class="ipo">整机研发、系统集成与应用交付</div>' : `<b>${esc(T.name)}</b><div class="ipo">${esc(T.input)}<i>→</i>${esc(T.process.join(' · '))}<i>→</i>${esc(T.output)}</div>`;
    const key = t + '|' + S.co + '|' + S.trayOpen;
    if (key !== trayKey) { trayKey = key; const ls = (BY_TOPIC[t] || []); const N = 5, show = S.trayOpen ? ls : ls.slice(0, N);
      tray.innerHTML = `<div class="ttl">${ls.length} 家公司</div>` + show.map((l) => `<span class="chip ${l.association !== 'capability' ? 'app' : ''} ${S.co === l.company_id ? 'on' : ''}" data-co="${l.company_id}">${esc(CO[l.company_id].name)}</span>`).join('') +
        (ls.length > N ? `<button class="more" data-more="1">${S.trayOpen ? '收起' : '+' + (ls.length - N) + ' 更多'}</button>` : '');
      if (d.id === 'system') {
        const chip = c => `<span class="chip ${S.co === c.id ? 'on' : ''}" data-co="${c.id}">${esc(c.name)}</span>`;
        const main = S.trayOpen ? WHOLE : WHOLE.slice(0, 8);
        tray.innerHTML = `<div class="ttl">${WHOLE.length} 家整机厂商</div>` + main.map(chip).join('') +
          (WHOLE.length > 8 ? `<button class="more" data-more="1">${S.trayOpen ? '收起' : '+' + (WHOLE.length - 8) + ' 更多'}</button>` : '') +
          `<div class="ttl support">系统集成与制造配套 · ${SYSTEM_SUPPORT.length}</div>` + SYSTEM_SUPPORT.map(chip).join('');
      }
    } }
  layout();
}
const SP = (p) => toScreen(iso(p));
const hitPt = (d) => (d.joint && S.J ? RB.xfPoint(S.J[d.joint], d.hit) : d.hit);
let _lsig = '';
function layout(force) {
  // skip when nothing that drives the HTML overlay positions changed (avoids forced layouts every animation frame)
  { const d0 = DET.find((x) => x.id === S.view), r = (p) => Math.round(p[0]) + ',' + Math.round(p[1]);
    const sig = [S.anim ? 'A' : vb.map((x) => x.toFixed(1)), S.view, !!S.anim, S.emerge > .85, JSON.stringify(S.sel), S.co, S.trayOpen, d0 ? r(SP(cPt(d0))) : OV.map(({ d: dd }) => r(SP(hitPt(dd)))).join(';'), CW, CH, tray.childElementCount, S.lang].join('|');
    if (!force && sig === _lsig) return; _lsig = sig; }
  const v = S.view, over = v === 'over', d = DET.find((x) => x.id === v), still = !S.anim && (over || S.emerge > 0.85);
  OV.forEach(({ d: dd, b }) => { const p = SP(hitPt(dd)); b.style.left = p[0] + 'px'; b.style.top = p[1] + 'px'; b.classList.toggle('hide', !over || !still); });
  for (const t in TABS) TABS[t].classList.add('hide');
  playback.classList.toggle('hide', !d || !still || !DEMOS[S.sel[d.id]]);
  [cap, tray].forEach((el) => el.classList.toggle('hide', !d || !still));
  if (!d) return;
  if (!still) return; // mid-camera-move: everything is hidden, skip measuring
  if (d.id === 'system') {
    tray.classList.toggle('cmp', land());
    cap.style.width = land() ? '280px' : (W()-28)+'px'; cap.style.left = (land() ? W()-170 : W()/2)+'px'; cap.style.top = (land() ? 90 : H()*.62)+'px';
    tray.style.left = (land() ? W()-310 : W()/2)+'px'; tray.style.width = land() ? '280px' : (W()-28)+'px';
    const y = land() ? 160 : H()*.62+66; tray.style.top = y+'px'; tray.style.maxHeight = Math.max(70,H()-y-62)+'px';
    return;
  }
  const sc = W() / vb[2], cs = SP(cPt(d)), rp = ((d.RT && d.RT[S.sel[d.id]]) || d.R) * sc;
  d.topics.forEach((t, i) => { const b = TABS[t]; if (!b) return; const n = d.topics.length;
    if (land()) { const a = (((d.TA && d.TA[S.sel[d.id]]) || -150) + (i - (n - 1) / 2) * 20) * D; const p = [cs[0] + Math.cos(a) * (rp + 16), cs[1] + Math.sin(a) * (rp + 16)]; b.style.left = p[0] + 'px'; b.style.top = p[1] + 'px'; b.classList.add('r'); }
    else { const colW = (W() - 16) / 2; b.classList.remove('r'); b.style.left = (8 + (i % 2) * colW) + 'px'; b.style.top = (44 + Math.floor(i / 2) * 26) + 'px'; }
    b.classList.toggle('on', S.sel[d.id] === t); b.classList.toggle('hide', !still); });
  if (land()) { tray.classList.add('cmp'); const tw = 230; let x = cs[0] + rp + 70; if (S.co) x = Math.min(x, W() - (pop.offsetWidth || 380) - tw - 40); x = Math.min(x, W() - tw - 16);
    tray.style.left = x + 'px'; tray.style.width = tw + 'px'; tray.style.top = Math.max(56, cs[1] - rp * .7) + 'px'; tray.style.maxHeight = S.trayOpen ? Math.min(320, H() - 120) + 'px' : 'none';
    cap.style.left = cs[0] + 'px'; cap.style.top = Math.min(H() - 90, cs[1] + rp + 16 + ((d.capT && d.capT[S.sel[d.id]]) || 0) * sc) + 'px'; if (d.id === 'brain' || d.id === 'body') { cap.style.left = (x + tw / 2) + 'px'; cap.style.top = (parseFloat(tray.style.top) + tray.offsetHeight + 16) + 'px'; } cap.style.width = (d.id === 'brain' || d.id === 'body' ? Math.min(360, 2 * (W() - x - tw / 2 - 16)) : Math.min(2 * rp + 160, W() * .6)) + 'px'; }
  else { tray.classList.remove('cmp'); cap.style.left = W() / 2 + 'px'; cap.style.top = Math.min(H() * .62, cs[1] + rp + 10) + 'px'; cap.style.width = W() - 20 + 'px';
    const ty = parseFloat(cap.style.top) + cap.offsetHeight + 6; tray.style.left = W() / 2 + 'px'; tray.style.width = W() - 20 + 'px'; tray.style.top = ty + 'px'; tray.style.maxHeight = Math.max(80, H() - ty - 44) + 'px'; }
}

/* ---------- breadcrumb: Region › Route › Company › Profile ---------- */
const crumb = document.createElement('nav'); crumb.className = 'crumb'; card.appendChild(crumb);
function crumbs() {
  const d = DET.find((x) => x.id === S.view), items = [['over', '整机']];
  if (d) { items.push(['region', d.name]); if (d.id !== 'system') items.push(['route', TOP[S.sel[d.id]].name]); }
  if (S.co) items.push(['co', CO[S.co].name]);
  if (!sheet.classList.contains('hide')) items.push(['sheet', sheet.dataset.kind === 'index' ? '公司索引' : '资料']);
  crumb.innerHTML = items.map(([k, t], i) => `<a data-c="${k}" class="${i === items.length - 1 ? 'cur' : ''}">${esc(t)}</a>`).join('<i>›</i>');
}
crumb.addEventListener('click', (e) => { const k = e.target.closest('[data-c]')?.dataset.c; if (!k) return;
  if (k === 'over') { closeSheet(); closePop(true); S.hist = []; go('over', false); }
  else if (k === 'region' || k === 'route') { closeSheet(); closePop(); }
  else if (k === 'co') closeSheet();
  crumbs(); });
/* ---------- company card ---------- */
function curTopic() { const d = DET.find((x) => x.id === S.view); return d ? S.sel[d.id] : null; }
function openCompany(id, nav = true) {
  const c = CO[id]; if (!c) return;
  if (nav) {
    const ct = curTopic();
    if ((!ct || !c.topics.includes(ct)) && !(S.view === 'system' && SYSTEM_IDS.has(id))) {
      const t = c.pe === 'system' ? 'body.integration' : c.topics.find((x) => TOP[x].entry_id === c.pe) || c.topics[0];
      pick(t);
    }
  }
  const wasOpen = !!S.co; S.co = id; S.open = false; renderPop(); if (!wasOpen) popFrom(S.origin); S.origin = null; trayKey = ''; setHL(id); ui(); location.hash = 'c=' + id;
}
/* ---------- company drill-down: technology → robot region → company card → dossier ---------- */
const HANDS = RB.HAND_SEGS;
const REG = {
  brain: { n: '大脑与模型', segs: ['head'], j: 'neck', p: [0, 0, 1720], ic: 'M6 14c-3 0-4-3-2-5-1-3 2-5 4-4 1-3 6-3 7 0 3-1 5 2 4 4 2 2 1 5-2 5zM12 14v6' },
  eye: { n: '视觉感知', segs: ['head'], j: 'neck', p: [0, 96, 1630], ic: 'M3 12c3-5 15-5 18 0-3 5-15 5-18 0zM12 9.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 1 0 0-5' },
  touch: { n: '触觉', segs: HANDS, j: 'wrR', p: [228, 440, 1096], ic: 'M9 21v-9a2 2 0 0 1 4 0v4M13 13a2 2 0 0 1 4 0v3c0 3-2 5-5 5M5 5l2 2M12 3v3M19 5l-2 2' },
  prop: { n: '本体感知', segs: ['uarmR', 'farmR'], j: 'elR', p: [270, 0, 1110], ic: 'M12 4a8 8 0 1 0 0 16 8 8 0 1 0 0-16M12 4v3M20 12h-3M12 20v-3M4 12h3M12 12l3-3' },
  hand: { n: '手与末端', segs: [...HANDS, 'gripR', 'farmR'], j: 'wrR', p: [228, 370, 1120], ic: 'M7 13V6a1.5 1.5 0 0 1 3 0v6M10 11V4a1.5 1.5 0 0 1 3 0v7M13 11V5a1.5 1.5 0 0 1 3 0v8M7 12l-2-2c-1-1-3 0-2 2l4 6c1 2 3 3 5 3h2c3 0 4-3 4-6v-3' },
  rot: { n: '旋转关节', segs: ['pelvis', 'thighR'], j: 'root', p: [190, 0, 1030], ic: 'M12 5a7 7 0 1 0 0 14 7 7 0 1 0 0-14M12 9a3 3 0 1 0 0 6 3 3 0 1 0 0-6M12 2v3M12 19v3M2 12h3M19 12h3' },
  lin: { n: '直线执行', segs: ['thighR', 'shinR'], j: 'hipR', p: [96, -64, 760], ic: 'M4 9h9v6H4zM13 11h7v2h-7M20 10v4' },
  chest: { n: '计算 · 能源 · 驱动', segs: ['torso', 'chestPanel'], j: 'spine', p: [0, 96, 1300], ic: 'M7 7h10v10H7zM10 10h4v4h-4M9 4v3M15 4v3M9 17v3M15 17v3M4 9h3M4 15h3M17 9h3M17 15h3' },
  legs: { n: '移动形态', segs: ['thighR', 'thighL', 'shinR', 'shinL', 'footR', 'footL', 'wheelR', 'wheelL', 'base', 'pedestal'], j: 'root', p: [0, 40, 520], ic: 'M10 3v8l-2 9h4M14 3v8l2 9h-4' },
  arm: { n: '机械臂 / 工作单元', segs: ['uarmR', 'farmR', ...HANDS, 'pedestal', 'worktable'], j: 'shR', p: [228, 0, 1330], ic: 'M5 20h8M9 20v-6l5-5 5 2M14 9l-2-4' },
  sys: { n: '整机厂商', segs: Object.keys(RB.SEGS), j: 'root', p: [0, 90, 1060], ic: 'M10 3h4v3h-4zM8 7h8v7H8zM6 8l-2 5M18 8l2 5M10 14v7M14 14v7' },
};
const T2R = (t) => (/^(decision|learning)\.|^control\.(generation|coordination)|^compute\.external/.test(t) ? 'brain' : t === 'perception.environment' ? 'eye' : t === 'perception.contact' ? 'touch' : t === 'perception.proprioception' ? 'prop' : t.startsWith('hand.') ? 'hand' : t === 'actuation.rotary' ? 'rot' : t === 'actuation.linear' ? 'lin' : /^(compute\.edge|power\.supply|control\.execution)$/.test(t) ? 'chest' : t === 'body.fixed' ? 'arm' : t === 'body.integration' ? 'sys' : t.startsWith('body.') ? 'legs' : 'sys');
function regionsOf(c) { const out = []; for (const t of [...new Set([...c.topics, ...(WHOLE_IDS.has(c.id) ? ['body.integration'] : [])])]) { const r = T2R(t); let m = out.find((x) => x.r === r); if (!m) out.push((m = { r, topics: [] })); m.topics.push(t); } return out.map((m, i) => ({ ...m, n: i + 1 })); }
function setHL(id) {
  if (!id) { S.hl = null; drawWorld(); return; }
  const c = CO[id], regs = regionsOf(c), segs = new Set();
  regs.forEach((m) => REG[m.r].segs.forEach((g) => segs.add(g)));
  S.hl = { co: id, segs, regs }; drawWorld();
}
function hlMarkers() {
  if (!S.hl || !S.J) return '';
  const sc = W() / vb[2], r = 11 / sc;
  return S.hl.regs.map((m) => { const R_ = REG[m.r], p = JP(R_.j, R_.p), lx = p[0] + r * 1.7, w = (R_.n.length * 12 + 14) / sc;
    return `<g class="hlm" data-topic="${m.topics[0]}"><line x1="${f(p[0])}" y1="${f(p[1])}" x2="${f(lx)}" y2="${f(p[1])}" stroke-width="${f(1 / sc)}"/><circle cx="${f(p[0])}" cy="${f(p[1])}" r="${f(r)}" stroke-width="${f(1.4 / sc)}"/><text x="${f(p[0])}" y="${f(p[1] + 4 / sc)}" font-size="${f(11 / sc)}">${m.n}</text><rect x="${f(lx)}" y="${f(p[1] - 9 / sc)}" width="${f(w)}" height="${f(18 / sc)}" stroke-width="${f(.8 / sc)}"/><text class="t" x="${f(lx + 7 / sc)}" y="${f(p[1] + 4 / sc)}" font-size="${f(11 / sc)}">${esc(R_.n)}</text></g>`; }).join('');
}
const LOGO = window.LOGOS || {};
const initials = (c) => { const n = (c.aliases?.find((a) => /^[A-Za-z]/.test(a)) || c.name).replace(/[^A-Za-z0-9\u4e00-\u9fff ]/g, ' ').trim(); const w = n.split(/\s+/); return /[\u4e00-\u9fff]/.test(n[0]) ? n.slice(0, 2) : (w.length > 1 ? w[0][0] + w[1][0] : n.slice(0, 2)).toUpperCase(); };
const logoHTML = (c, cls = '') => (LOGO[c.id] ? `<span class="logo ${cls}"><img src="${LOGO[c.id]}" alt="" loading="lazy"></span>` : `<span class="logo mono ${cls}"><b>${esc(initials(c))}</b></span>`);
const iconSVG = (r) => `<svg viewBox="0 0 24 24" class="ic"><path d="${REG[r].ic}"/></svg>`;
function productsOf(c) { return (c.products || []).map((p) => typeof p === 'string' ? p : p.name).filter(Boolean); }
function renderPop() {
  const c = CO[S.co]; if (!c) return; const ct = curTopic(), regs = regionsOf(c);
  const prods = productsOf(c);
  const reg = c.profile?.basic_info?.country_or_region || '';
  pop.innerHTML = `<button class="x" data-act="close" aria-label="关闭">✕</button>
  <div class="cc-head">${logoHTML(c)}<div><div class="rl">${esc(reg)}${reg ? ' · ' : ''}${esc(c.role)}</div><h2>${esc(c.name)}${c.aliases?.length ? `<small>${esc(c.aliases.join(' / '))}</small>` : ''}</h2></div></div>
  <p class="one">${esc(c.one)}</p>
  <div class="caps">${regs.map((m) => `<button class="cap-i ${m.topics.includes(ct) ? 'cur' : ''}" data-topic="${m.topics[0]}" title="${esc(m.topics.map((t) => TOP[t].name).join(' · '))}"><i>${m.n}</i>${iconSVG(m.r)}<span>${esc(REG[m.r].n)}</span><small>${esc(m.topics.map((t) => TOP[t].name).join(' · '))}</small></button>`).join('')}</div>
  <h4>技术路线</h4><p>${esc(c.route)}</p>
  <h4>关键技术方法</h4><p>${esc(c.how)}</p>
  ${c.char ? `<h4>特点</h4><p>${esc(c.char)}</p>` : ''}
  ${prods.length ? `<h4>相关型号 / 产品</h4><div class="c3 prod">${prods.map((x) => `<span>${esc(x)}</span>`).join('')}</div>` : ''}
  <div class="acts"><button class="bt k" data-act="full">完整资料 ›</button></div>`;
  pop.classList.remove('hide'); placePop();
}
function placePop(origin) {
  const w = pop.offsetWidth, h = pop.offsetHeight;
  if (land()) {
    const tr = tray.getBoundingClientRect(), cr = card.getBoundingClientRect();
    let x = tr.right - cr.left + 12; if (x + w > W() - 16) x = Math.max(16, W() - w - 16);
    const y = Math.max(56, Math.min(H() - h - 44, tr.top - cr.top - 10));
    pop.style.left = x + 'px'; pop.style.top = y + 'px'; pop.style.bottom = 'auto'; pop.classList.remove('sheetm');
    if (origin) pop.style.transformOrigin = `${f(origin[0] - x)}px ${f(origin[1] - y)}px`;
  } else { pop.classList.add('sheetm'); pop.style.left = '0px'; pop.style.top = 'auto'; pop.style.bottom = '0px'; pop.style.transformOrigin = '50% 100%'; }
}
function keepCo(co) { if (!co) return; const was = !!S.co; S.co = co; renderPop(); if (!was) popFrom(); setHL(co); trayKey = ''; ui(); location.hash = 'c=' + co; }
function popFrom(origin) { pop.classList.add('from'); placePop(origin); requestAnimationFrame(() => requestAnimationFrame(() => pop.classList.remove('from'))); }
function closePop(silent) {
  S.co = null; pop.classList.add('hide'); trayKey = ''; if (S.hl) { S.hl = null; drawWorld(); }
  if (!silent) ui();
  history.replaceState(null, '', location.pathname + location.search);
}
pop.addEventListener('click', (e) => {
  const a = e.target.closest('[data-act]'), tp = e.target.closest('[data-topic]');
  if (tp && tp.classList.contains('cap-i')) { const t = tp.dataset.topic, co = S.co; pick(t); keepCo(co); return; }
  if (a?.dataset.act === 'close') closePop();
  else if (a?.dataset.act === 'more') { S.open = !S.open; renderPop(); }
  else if (a?.dataset.act === 'full') openSheet(S.co);
  else if (tp) { pick(tp.dataset.topic); renderPop(); }
});
tray.addEventListener('click', (e) => { if (e.target.closest('[data-more]')) { S.trayOpen = !S.trayOpen; ui(); return; } const c = e.target.closest('[data-co]'); if (c) { const r = c.getBoundingClientRect(), cr = card.getBoundingClientRect(); S.origin = [r.left - cr.left + r.width / 2, r.top - cr.top + r.height / 2]; openCompany(c.dataset.co, false); } });
tray.addEventListener('mouseover', (e) => { const c = e.target.closest('[data-co]'); if (c && S.hl?.co !== c.dataset.co) setHL(c.dataset.co); });
tray.addEventListener('mouseleave', () => { if ((S.hl?.co || null) !== (S.co || null)) setHL(S.co); });

/* ---------- full profile + index ---------- */
function kv(rows) { rows = rows.filter((r) => r[1]); return rows.length ? `<table>${rows.map((r) => `<tr><td>${esc(r[0])}</td><td>${esc(r[1])}</td></tr>`).join('')}</table>` : ''; }
function openSheet(id) {
  const c = CO[id], p = c.profile || {}, b = p.basic_info || {}, regs = regionsOf(c);
  const sec = (k, t, body) => `<section id="s-${k}"><h3>${t}</h3>${body}</section>`;
  const tab = (rows) => (rows.length ? `<table>${rows.map((r) => `<tr><td>${esc(r[0])}</td><td>${esc(r[1])}</td></tr>`).join('')}</table>` : '');
  const parts = [
    ['basic', '基本信息', kv([['成立', b.founded], ['总部', b.headquarters], ['创始人', b.founders], ['团队', b.team], ['国家/地区', b.country_or_region], ['上市', b.listing], ['类别', (p.categories || []).join(' · ')], ['资料时点', p.profile_as_of]])],
    ['tech', '技术能力', `<p class="lead">${esc(c.route)}</p><p>${esc(c.how)}</p><p>${esc(c.char)}</p><div class="caps flat">${regs.map((m) => `<span class="cap-i" data-topic="${m.topics[0]}"><i>${m.n}</i>${iconSVG(m.r)}<span>${esc(REG[m.r].n)}</span><small>${esc(m.topics.map((t) => TOP[t].name).join(' · '))}</small></span>`).join('')}</div>` +
      c.mech.map((m) => `<div class="ipo3 sm"><div class="in"><em>${esc(TOP[m.route_id]?.name || '')}</em>${esc(m.input)}</div><i>→</i><ol class="pr">${m.process.map((x) => `<li>${esc(x)}</li>`).join('')}</ol><i>→</i><div class="out"><em>输出</em>${esc(m.output)}</div></div>`).join('')],
    ['prod', '相关型号 / 产品', (() => { const pr = productsOf(c); return pr.length ? `<div class="c3 prod">${pr.map((x) => `<span>${esc(x)}</span>`).join('')}</div>` : ''; })()],
    ['biz', '业务', p.business?.length ? `<ul>${p.business.map((x) => `<li>${esc(typeof x === 'string' ? x : x.text || x.description || JSON.stringify(x))}</li>`).join('')}</ul>` : ''],
    ['fin', '财务与融资', tab((p.finance || []).map((x) => [x.label, `${x.value}${x.as_of ? '（' + x.as_of + '）' : ''}`]))],
    ['scale', '规模', tab((p.scale || []).map((x) => [x.label, `${x.value}${x.as_of ? '（' + x.as_of + '）' : ''}`]))],
    ['rel', '关系', tab((p.relationships || []).map((x) => [`${x.company} · ${x.type}`, x.description || '']))],
    ['news', '近期进展', tab((p.recent_updates || []).map((x) => [x.date, x.text]))],
  ].filter((x) => x[2]);
  sheet.innerHTML = `<button class="x" data-act="close">返回 ✕</button><div class="dos-head">${logoHTML(c, 'lg')}<div><div class="fig">COMPANY FILE · ${esc(c.id.toUpperCase())}</div><h1>${esc(c.name)}</h1><p>${esc(p.summary || c.one)}</p></div></div>
    <nav class="dos-nav">${parts.map(([k, t]) => `<a data-jump="s-${k}">${t}</a>`).join('')}</nav>` + parts.map(([k, t, body]) => sec(k, t, body)).join('');
  sheet.dataset.kind = 'profile'; sheet.dataset.co = id; sheet.scrollTop = 0; sheet.classList.remove('hide'); crumbs(); playbackUI();
}
const IX = { q: '', region: '', entry: '', group: 'cap' };
function openIndex() {
  // The index highlights all of a company's regions; always frame the whole robot.
  if (sheet.dataset.kind !== 'index' || sheet.classList.contains('hide')) { go('over'); closePop(); }
  const regions = [...new Set(A.companies.map((c) => c.profile?.basic_info?.country_or_region || '其他'))].sort((a, b) => A.companies.filter((c) => (c.profile?.basic_info?.country_or_region || '其他') === b).length - A.companies.filter((c) => (c.profile?.basic_info?.country_or_region || '其他') === a).length);
  sheet.innerHTML = `<button class="x" data-act="close">关闭 ✕</button><div class="fig">INDEX · ${A.companies.length} COMPANIES</div><h1>公司索引</h1>
    <input id="q" placeholder="搜索公司、别名或技术…" autocomplete="off" value="${esc(IX.q)}">
    <div class="ixf"><span class="lab">地区</span><button class="f ${IX.region ? '' : 'on'}" data-reg="">全部</button>${regions.map((r) => `<button class="f ${IX.region === r ? 'on' : ''}" data-reg="${esc(r)}">${esc(r)}</button>`).join('')}</div>
    <div class="ixf"><span class="lab">路线</span><button class="f ${IX.entry ? '' : 'on'}" data-ent="">全部</button>${A.entries.map((e) => `<button class="f ${IX.entry === e.id ? 'on' : ''}" data-ent="${e.id}">${esc(e.name)}</button>`).join('')}</div>
    <div class="ixf"><span class="lab">分组</span>${[['cap', '按能力'], ['region', '按地区'], ['az', '按名称']].map(([k, t]) => `<button class="f ${IX.group === k ? 'on' : ''}" data-grp="${k}">${t}</button>`).join('')}</div><div id="ixl"></div>`;
  sheet.dataset.kind = 'index'; delete sheet.dataset.co; sheet.scrollTop = 0; sheet.classList.remove('hide');
  renderIndex(); crumbs(); playbackUI();
  $('q').oninput = (e) => { IX.q = e.target.value.trim().toLowerCase(); renderIndex(); };
}
function renderIndex() {
  const ok = (c) => (!IX.region || (c.profile?.basic_info?.country_or_region || '其他') === IX.region) && (!IX.entry || c.entries.includes(IX.entry)) &&
    (!IX.q || (c.name + ' ' + c.aliases.join(' ') + ' ' + c.topics.map((t) => TOP[t].name).join(' ') + ' ' + c.route).toLowerCase().includes(IX.q));
  const cs = A.companies.filter(ok); let groups;
  if (IX.group === 'cap') groups = A.entries.map((e) => [e.name, cs.filter((c) => c.pe === e.id)]);
  else if (IX.group === 'region') { const m = {}; cs.forEach((c) => (m[c.profile?.basic_info?.country_or_region || '其他'] ||= []).push(c)); groups = Object.entries(m).sort((a, b) => b[1].length - a[1].length); }
  else groups = [['A–Z', cs.slice().sort((a, b) => a.name.localeCompare(b.name, 'zh'))]];
  $('ixl').innerHTML = `<div class="ixn">${cs.length} 家</div>` + groups.filter((g) => g[1].length).map(([n, list]) => `<div class="grp"><h5>${esc(n)} · ${list.length}</h5><div class="reg">${list.map((c) => `<span class="tp co" data-co="${c.id}">${logoHTML(c, 'xs')}${esc(c.name)}</span>`).join('')}</div></div>`).join('');
}
function closeSheet() { sheet.classList.add('hide'); playbackUI(); kick(); if (sheet.dataset.kind === 'index' && S.hl && S.hl.co !== S.co) setHL(S.co); crumbs(); }
sheet.addEventListener('mouseleave', () => { if (sheet.dataset.kind === 'index' && S.hl && !S.co) setHL(null); });
sheet.addEventListener('mouseover', (e) => { const co = e.target.closest('.co[data-co]'); if (co && S.hl?.co !== co.dataset.co) { S.hl = null; setHL(co.dataset.co); } });
sheet.addEventListener('click', (e) => {
  const f_ = e.target.closest('.f'); if (f_) { if ('reg' in f_.dataset) IX.region = f_.dataset.reg; if ('ent' in f_.dataset) IX.entry = f_.dataset.ent; if ('grp' in f_.dataset) IX.group = f_.dataset.grp; openIndex(); return; }
  const j = e.target.closest('[data-jump]'); if (j) { sheet.querySelector('#' + j.dataset.jump)?.scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
  const a = e.target.closest('[data-act]'), co = e.target.closest('.co[data-co]'), tp = e.target.closest('[data-topic]');
  if (a) closeSheet();
  else if (co) { closeSheet(); openCompany(co.dataset.co); }
  else if (tp) { const co = S.co; closeSheet(); pick(tp.dataset.topic); keepCo(co); }
});
$('idxBtn').onclick = openIndex; $('back').onclick = back;
addEventListener('keydown', (e) => e.key === 'Escape' && back());

/* ---------- selection only: gestures never pose the model ---------- */
let down = null;
art.addEventListener('pointerdown', e => { down = { x:e.clientX, y:e.clientY, node:e.target.closest('.node')?.dataset.topic, marker:e.target.closest('.hlm')?.dataset.topic }; });
art.addEventListener('pointerup', e => {
  const d = down; down = null;
  if (!d || Math.hypot(e.clientX-d.x,e.clientY-d.y)>5) return;
  const topic = d.marker || d.node;
  if (topic) { const co = S.co; pick(topic); if (co) keepCo(co); }
});
art.addEventListener('pointercancel', () => { down=null; });
document.addEventListener('visibilitychange', () => { playbackUI(); lastT=0; kick(); });
addEventListener('resize', () => { cancelNavigation(); S.emerge = S.view === 'over' ? 0 : 1; setVB(camFor(S.view)); layout(true); if (S.co) placePop(); });

poseFrame(performance.now(), 0); paint(); setVB(camFor('over')); ui(); kick(); setTimeout(queueWarm, 600);
function syncCompanyHash() {
  const m = location.hash.match(/^#c=([\w.-]+)$/), id = m && m[1];
  if (id && CO[id]) { if (S.co !== id) { closeSheet(); openCompany(id); } }
  else if (S.co) { closeSheet(); closePop(); }
}
addEventListener('hashchange', syncCompanyHash);
setTimeout(syncCompanyHash, 50);
window.atlas = { S, go, pick, openCompany, openSheet, openIndex, back, closePop, togglePlayback, busy: () => tweens.length > 0 || !!S.anim || !!S.tr, warmLeft: () => (S.warmStarted ? WARM.length + PARSEQ.size : -1), RB, DEMOS, WHOLE_IDS, SYSTEM_IDS, toScreen, iso, DET, A, drawWorld };
