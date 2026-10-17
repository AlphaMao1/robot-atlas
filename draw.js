/* Robot Anatomy · Fig 2 — SVG-first schematic. Units: mm, y down, ground at y=0. */
const D = Math.PI / 180;
const f = (n) => (Math.round(n * 100) / 100).toString();
const P = (p) => `${f(p[0])},${f(p[1])}`;
const add = (a, b) => [a[0] + b[0], a[1] + b[1]], sub = (a, b) => [a[0] - b[0], a[1] - b[1]], mul = (a, k) => [a[0] * k, a[1] * k];
const len = (a) => Math.hypot(a[0], a[1]), nrm = (a) => mul(a, 1 / (len(a) || 1)), perp = (a) => [-a[1], a[0]];
const rot = (v, a) => [v[0] * Math.cos(a) - v[1] * Math.sin(a), v[0] * Math.sin(a) + v[1] * Math.cos(a)];
const lerp = (a, b, t) => a + (b - a) * t, clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));

/* ---------- drawing primitives ---------- */
function capPath(a, b, r1, r2) {
  const d = nrm(sub(b, a)), n = perp(d);
  return `M${P(add(a, mul(n, r1)))}L${P(add(b, mul(n, r2)))}A${f(r2)} ${f(r2)} 0 0 0 ${P(sub(b, mul(n, r2)))}L${P(sub(a, mul(n, r1)))}A${f(r1)} ${f(r1)} 0 0 0 ${P(add(a, mul(n, r1)))}Z`;
}
// limb: assemblable housing — faceted shell, side shade, panel, bolts slots
function limb(a, b, r1, r2, o = {}) {
  const d = nrm(sub(b, a)), n = perp(d);
  const side = n[0] >= 0 ? 1 : -1;
  const q = (tt, r) => add(a, add(mul(sub(b, a), tt), mul(n, side * r)));
  // faceted trapezoid (not smooth capsule) — flat faces read as stamped panels
  const A1 = add(a, mul(n, r1)), A2 = sub(a, mul(n, r1));
  const B1 = add(b, mul(n, r2)), B2 = sub(b, mul(n, r2));
  // slight bevel corners
  const bevel = (p, toward, amt) => add(p, mul(nrm(sub(toward, p)), amt));
  const path = `M${P(A1)}L${P(B1)}L${P(B2)}L${P(A2)}Z`;
  let s = `<path class="w" d="${path}"/>`;
  // shade band (light from upper-left)
  s += `<path class="s2" d="M${P(add(a, mul(n, side * r1 * 0.35)))}L${P(add(b, mul(n, side * r2 * 0.35)))}L${P(B1)}L${P(A1)}Z"/>`;
  s += `<path class="s1" d="M${P(add(a, mul(n, -side * r1 * 0.95)))}L${P(add(b, mul(n, -side * r2 * 0.95)))}L${P(add(b, mul(n, -side * r2 * 0.72)))}L${P(add(a, mul(n, -side * r1 * 0.72)))}Z"/>`;
  // center seam
  s += `<path class="l" d="M${P(a)}L${P(b)}"/>`;
  if (o.seam) s += `<path class="lm" d="M${P(q(o.seam[0], 0))}L${P(q(o.seam[1], 0))}"/>`;
  if (o.ribs) {
    const [t0, t1, k] = o.ribs;
    for (let i = 0; i < k; i++) {
      const tt = lerp(t0, t1, i / (k - 1)), r = lerp(r1, r2, tt) * 0.88;
      s += `<path class="l" d="M${P(q(tt, -r))}L${P(q(tt, r))}"/>`;
    }
  }
  if (o.panel) {
    const [t0, t1] = o.panel;
    const rr = (tt) => lerp(r1, r2, tt) * 0.55;
    s += `<path class="lm" d="M${P(q(t0, -rr(t0)))}L${P(q(t1, -rr(t1)))}L${P(q(t1, rr(t1)))}L${P(q(t0, rr(t0)))}Z"/>`;
    // four corner bolts on panel
    for (const [tt, sgn] of [[t0 + 0.04, -1], [t0 + 0.04, 1], [t1 - 0.04, -1], [t1 - 0.04, 1]]) {
      const bp = q(tt, sgn * rr(tt) * 0.72);
      s += bolt(bp, 2.2);
    }
  }
  s += `<path class="o" d="${path}"/>`;
  if (!o.nocap && r1 > 14) { const ang = Math.atan2(n[1], n[0]) / D, ry = r1 * 0.32;
    s += `<g transform="translate(${f(a[0])},${f(a[1])}) rotate(${f(ang)})"><ellipse rx="${f(r1)}" ry="${f(ry)}" class="s3"/><ellipse rx="${f(r1 * .8)}" ry="${f(ry * .8)}" class="w"/><ellipse rx="${f(r1)}" ry="${f(ry)}" class="o"/><ellipse rx="${f(r1 * .8)}" ry="${f(ry * .8)}" class="lm"/><ellipse rx="${f(r1 * .3)}" ry="${f(ry * .3)}" class="kf2"/><ellipse rx="${f(r1 * .3)}" ry="${f(ry * .3)}" class="k"/></g>`; }
  // end rings (housing lips)
  s += `<path class="lm" d="M${P(A1)}L${P(A2)}"/><path class="lm" d="M${P(B1)}L${P(B2)}"/>`;
  return s;
}
function clevis(c, r, ang = 0) {
  // U-fork joint housing — looks assemblable
  let s = '';
  const arm = (sgn) => {
    const p0 = add(c, rot([r * 0.15, sgn * r * 0.95], ang));
    const p1 = add(c, rot([-r * 1.1, sgn * r * 0.95], ang));
    const p2 = add(c, rot([-r * 1.1, sgn * r * 0.45], ang));
    const p3 = add(c, rot([r * 0.15, sgn * r * 0.45], ang));
    return `<path class="kf2" d="M${P(p0)}L${P(p1)}L${P(p2)}L${P(p3)}Z"/><path class="k" d="M${P(p0)}L${P(p1)}L${P(p2)}L${P(p3)}Z"/>`;
  };
  s += arm(1) + arm(-1);
  s += circ(add(c,[r*.12,-r*.08]), r * 0.78, 'kf2') + circ(add(c,[r*.12,-r*.08]), r * 0.78, 'k');
  s += circ(c, r * 0.76, 'w') + circ(c, r * 0.76, 's1') + circ(c, r * 0.76, 'o') + circ(c, r * 0.56, 'lm');
  for (let i = 0; i < 6; i++) s += bolt(add(c, rot([r * .66, 0], i * Math.PI / 3 + .3)), Math.max(1.4, r * .07));
  s += circ(c, r * 0.3, 'kf') + circ(c, r * 0.3, 'k') + bolt(c, r * 0.16);
  return s;
}
const circ = (c, r, cls = 'o') => `<circle cx="${f(c[0])}" cy="${f(c[1])}" r="${f(r)}" class="${cls}"/>`;
function bolt(c, r = 2) { let h = ''; for (let i = 0; i < 6; i++) { const a = (i * 60 + 30) * D; h += (i ? 'L' : 'M') + P(add(c, [Math.cos(a) * r * 0.62, Math.sin(a) * r * 0.62])); } return `<g class="fine">${circ(c, r, 'w')}${circ(c, r, 'lm')}<path class="l" d="${h}Z"/></g>`; }
function joint(c, r, a = 0) { return circ(c, r, 'w') + circ(c, r, 's2') + circ(c, r, 'o') + circ(c, r * 0.7, 'lm') + circ(c, r * 0.45, 'l') + bolt(c, r * 0.28); }
function poly(pts, cls) { return `<path class="${cls}" d="M${pts.map(P).join('L')}"/>`; }
function line(a, b, cls = 'l') { return `<path class="${cls}" d="M${P(a)}L${P(b)}"/>`; }
function rrect(x, y, w, h, r, cls) { return `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" rx="${f(r)}" class="${cls}"/>`; }
function gear(c, r, teeth, ang, cls = 'o') {
  let d = ''; const n = teeth * 4;
  for (let i = 0; i <= n; i++) { const a = ang + (i / n) * Math.PI * 2; const k = i % 4; const rr = k === 1 || k === 2 ? r + 1.6 : r - 0.6; d += (i ? 'L' : 'M') + P(add(c, [Math.cos(a) * rr, Math.sin(a) * rr])); }
  let sp = ''; for (let i = 0; i < 4; i++) { const a = ang + i * Math.PI / 2; sp += line(add(c, rot([r * 0.32, 0], a)), add(c, rot([r * 0.7, 0], a))); }
  return `<path class="w" d="${d}Z"/><path class="${cls}" d="${d}Z"/>${circ(c, r * 0.75, 'l')}${sp}${circ(c, r * 0.3, 'w')}${circ(c, r * 0.3, 'lm')}${bolt(c, r * 0.14)}`;
}
function spring(a, b, coils = 7, amp = 2.2) { const d = sub(b, a), n = nrm(perp(d)); let pts = [a]; for (let i = 1; i < coils * 2; i++) pts.push(add(add(a, mul(d, i / (coils * 2))), mul(n, i % 2 ? amp : -amp))); pts.push(b); return poly(pts, 'lm'); }
function motor(x, y, w, h, label = true) { // side view of a can motor with fins and end cap
  let s = rrect(x, y, w, h, 2.5, 'w') + `<rect x="${f(x)}" y="${f(y + h * 0.62)}" width="${f(w)}" height="${f(h * 0.38)}" class="s2"/>`;
  for (let i = 1; i < 8; i++) s += line([x + w * 0.18 + (w * 0.64 * i) / 8, y + 1], [x + w * 0.18 + (w * 0.64 * i) / 8, y + h - 1], 'l');
  s += rrect(x, y, w * 0.16, h, 2, 'w') + rrect(x, y, w * 0.16, h, 2, 'o') + rrect(x, y, w, h, 2.5, 'o');
  s += line([x + w, y + h / 2 - 1.6], [x + w + 4, y + h / 2 - 1.6], 'lm') + line([x + w, y + h / 2 + 1.6], [x + w + 4, y + h / 2 + 1.6], 'lm');
  return s;
}
/* ---------- body (front elevation) — refined, assemblable ---------- */
function body() {
  let s = '';
  // feet + lower legs + thighs
  for (const k of [-1, 1]) {
    const x = k * 92;
    // thigh housing
    s += limb([x, -985], [k * 90, -560], 62, 48, { ribs: [0.68, 0.88, 5], panel: [0.1, 0.58] });
    // calf
    s += limb([k * 90, -540], [k * 84, -112], 50, 32, { panel: [0.08, 0.52], ribs: [0.62, 0.82, 4] });
    // knee housing — side covers + clevis look
    s += `<path class="w" d="M${k * 90 - 38},-568 C${k * 90 - 42},-520 ${k * 90 + 42},-520 ${k * 90 + 38},-568 C${k * 90 + 34},-610 ${k * 90 - 34},-610 ${k * 90 - 38},-568Z"/>`;
    s += `<path class="s2" d="M${k * 90 + 8},-605 C${k * 90 + 28},-598 ${k * 90 + 40},-560 ${k * 90 + 38},-530 C${k * 90 + 30},-518 ${k * 90 + 18},-522 ${k * 90 + 10},-528 C${k * 90 + 22},-560 ${k * 90 + 16},-590 ${k * 90 + 8},-605Z"/>`;
    s += `<path class="o" d="M${k * 90 - 38},-568 C${k * 90 - 42},-520 ${k * 90 + 42},-520 ${k * 90 + 38},-568 C${k * 90 + 34},-610 ${k * 90 - 34},-610 ${k * 90 - 38},-568Z"/>`;
    s += `<path class="l" d="M${k * 90 - 28},-575 C${k * 90 - 20},-545 ${k * 90 + 20},-545 ${k * 90 + 28},-575"/>`;
    s += bolt([k * 90 - 22, -560], 3.6) + bolt([k * 90 + 22, -560], 3.6) + bolt([k * 90, -590], 3);
    // ankle joint housing
    s += clevis([k * 84, -96], 22);
    s += rrect(k * 84 - 18, -118, 36, 10, 2, 'kf2') + rrect(k * 84 - 18, -118, 36, 10, 2, 'k');
    // foot plate with sole ribs
    const fx = k * 86;
    const foot = `M${fx - 60},-2 L${fx - 54},-48 C${fx - 48},-72 ${fx + 48},-72 ${fx + 54},-48 L${fx + 62},-2 Z`;
    s += `<path class="w" d="${foot}"/><path class="s2" d="M${fx + 18},-2 L${fx + 28},-60 C${fx + 42},-64 ${fx + 52},-56 ${fx + 54},-48 L${fx + 62},-2Z"/><path class="o" d="${foot}"/>`;
    s += line([fx - 58, -14], [fx + 60, -14], 'lm') + line([fx - 50, -28], [fx + 48, -28], 'l') + line([fx - 40, -42], [fx + 36, -42], 'l');
    for (const bx of [-36, -12, 12, 36]) s += bolt([fx + bx, -14], 2.4);
  }
  // pelvis — structural shell with hip mounts
  const pel = 'M-156,-1066 C-164,-1012 -152,-970 -122,-944 C-82,-926 -40,-922 0,-920 C40,-922 82,-926 122,-944 C152,-970 164,-1012 156,-1066 Z';
  s += `<path class="w" d="${pel}"/><path class="s2" d="M74,-1066 L156,-1066 C164,-1012 152,-970 122,-944 C106,-936 90,-930 76,-928Z"/><path class="o" d="${pel}"/>`;
  s += `<path class="l" d="M-64,-1066 C-58,-992 -28,-948 0,-942 C28,-948 58,-992 64,-1066"/>`;
  s += `<path class="lm" d="M-100,-1000 C-40,-990 40,-990 100,-1000"/>`;
  for (const k of [-1, 1]) {
    s += clevis([k * 98, -990], 34);
    // hip side cover
    s += `<path class="kf2" d="M${k * 98 - 14},-1020 L${k * 98 + 14},-1020 L${k * 98 + 18},-960 L${k * 98 - 18},-960Z"/><path class="k" d="M${k * 98 - 14},-1020 L${k * 98 + 14},-1020 L${k * 98 + 18},-960 L${k * 98 - 18},-960Z"/>`;
    s += bolt([k * 98, -1005], 3.2) + bolt([k * 98, -975], 3.2);
  }
  // waist bellows — clearer rings
  s += `<path class="w" d="M-100,-1154 L100,-1154 L108,-1066 L-108,-1066Z"/>`;
  for (let i = 0; i <= 7; i++) { const y = -1154 + i * 12.5, w = 100 + i * 1.1; s += `<path class="${i % 2 ? 'l' : 'lm'}" d="M${-w},${y} C${-w * 0.45},${y + 4} ${w * 0.45},${y + 4} ${w},${y}"/>`; }
  s += `<path class="o" d="M-100,-1154 L-108,-1066 M100,-1154 L108,-1066"/><path class="o" d="M-100,-1154 L100,-1154"/>`;
  // torso shell
  const tor = 'M-152,-1498 C-62,-1516 62,-1516 152,-1498 C178,-1488 186,-1450 178,-1398 C166,-1296 130,-1196 106,-1144 C40,-1134 -40,-1134 -106,-1144 C-130,-1196 -166,-1296 -178,-1398 C-186,-1450 -178,-1488 -152,-1498 Z';
  s += `<path class="w" d="${tor}"/><path class="s2" d="M120,-1502 C152,-1494 184,-1476 178,-1398 C166,-1296 130,-1196 106,-1144 C98,-1143 90,-1142 84,-1141 C104,-1220 134,-1330 132,-1420 C130,-1462 126,-1490 120,-1502Z"/>`;
  s += `<path class="s1" d="M-152,-1498 C-178,-1488 -186,-1450 -178,-1398 C-170,-1336 -156,-1286 -144,-1246 C-152,-1320 -162,-1420 -152,-1498Z"/>`;
  // chest plate — bevel + center seam + vents
  const cp = 'M-120,-1472 C-42,-1486 42,-1486 120,-1472 C132,-1420 122,-1338 96,-1296 C40,-1280 -40,-1280 -96,-1296 C-122,-1338 -132,-1420 -120,-1472Z';
  s += `<path class="w" d="${cp}"/><path class="o" d="${cp}"/><path class="l" d="${cp}" transform="translate(0,-1378) scale(.92) translate(0,1378)"/>`;
  s += line([0, -1482], [0, -1288], 'lm');
  // vent slots
  for (let i = 0; i < 6; i++) s += `<path class="k" d="M${-70 + i * 24},-1264 L${-64 + i * 22},-1188"/>`;
  s += `<path class="lm" d="M-102,-1260 C-40,-1248 40,-1248 102,-1260"/><path class="l" d="M-82,-1192 C-30,-1184 30,-1184 82,-1192"/>`;
  for (const p of [[-106, -1460], [106, -1460], [-94, -1310], [94, -1310], [-70, -1390], [70, -1390]]) s += bolt(p, 3.8);
  // status LED
  s += circ([0, -1314], 5.5, 'w') + circ([0, -1314], 5.5, 'k') + circ([0, -1314], 2.4, 'redf');
  s += `<path class="o" d="${tor}"/>`;
  // side torso covers (assemblable panels)
  for (const k of [-1, 1]) {
    s += `<path class="l" d="M${k * 150},-1420 C${k * 168},-1380 ${k * 160},-1280 ${k * 130},-1200"/>`;
    s += bolt([k * 148, -1360], 3) + bolt([k * 136, -1260], 3);
  }
  // neck bellows
  s += rrect(-32, -1550, 64, 56, 5, 'w');
  for (let i = 0; i < 6; i++) s += line([-32, -1542 + i * 9], [32, -1542 + i * 9], 'lm');
  s += rrect(-32, -1550, 64, 56, 5, 'o');
  for (const k of [-1, 1]) s += bolt([k * 22, -1522], 2.6);
  // head shell — faceted, with camera bay
  const hd = 'M-82,-1656 C-84,-1742 84,-1742 82,-1656 L78,-1592 C74,-1548 42,-1534 0,-1534 C-42,-1534 -74,-1548 -78,-1592 Z';
  s += `<path class="w" d="${hd}"/><path class="s2" d="M54,-1724 C72,-1710 84,-1690 82,-1656 L78,-1592 C75,-1560 60,-1544 44,-1538 C58,-1580 64,-1662 54,-1724Z"/>`;
  // stereo camera visor bay
  const vis = 'M-66,-1664 C-32,-1672 32,-1672 66,-1664 L62,-1618 C32,-1610 -32,-1610 -62,-1618 Z';
  s += `<path class="s3" d="${vis}"/><path class="o" d="${vis}"/>`;
  s += `<path class="k" d="M-56,-1654 C-22,-1660 22,-1660 56,-1654"/>`;
  // dual lens housings inside visor
  for (const k of [-1, 1]) {
    s += circ([k * 28, -1640], 10, 'kf') + circ([k * 28, -1640], 10, 'k') + circ([k * 28, -1640], 5.5, 'kf2') + circ([k * 28, -1640], 5.5, 'k') + circ([k * 28, -1640], 2.2, 'kl');
  }
  s += `<path class="l" d="M-72,-1694 C-30,-1706 30,-1706 72,-1694"/><path class="lm" d="M0,-1730 L0,-1696"/>`;
  s += line([-28, -1568], [28, -1568], 'lm') + line([-18, -1558], [18, -1558], 'l');
  s += `<path class="o" d="${hd}"/>`;
  // ear / side sensor modules
  for (const k of [-1, 1]) {
    s += rrect(k * 82 - 8, -1654, 16, 50, 5, 'w') + rrect(k * 82 - 8, -1654, 16, 50, 5, 'o');
    s += `<rect x="${k * 82 - 5}" y="-1646" width="10" height="34" class="s2"/>`;
    s += bolt([k * 82, -1630], 3.2) + circ([k * 82, -1610], 3.5, 'kf') + circ([k * 82, -1610], 3.5, 'k');
  }
  // crown seam bolts
  for (const x of [-40, 0, 40]) s += bolt([x, -1710], 2.8);
  // right arm (viewer left), relaxed at side
  s += limb([-214, -1430], [-234, -1148], 44, 36, { panel: [0.12, 0.68], ribs: [0.78, 0.92, 3] });
  // elbow housing with side cover
  s += `<path class="w" d="M${-234 - 36},-1148 C${-234 - 40},-1108 ${-234 + 40},-1108 ${-234 + 36},-1148 C${-234 + 30},-1188 ${-234 - 30},-1188 ${-234 - 36},-1148Z"/>`;
  s += `<path class="o" d="M${-234 - 36},-1148 C${-234 - 40},-1108 ${-234 + 40},-1108 ${-234 + 36},-1148 C${-234 + 30},-1188 ${-234 - 30},-1188 ${-234 - 36},-1148Z"/>`;
  s += clevis([-234, -1148], 32);
  s += limb([-234, -1148], [-240, -878], 36, 28, { panel: [0.1, 0.7], ribs: [0.78, 0.9, 3] });
  s += clevis([-240, -866], 20);
  // relaxed hand
  const rh = 'M-270,-854 C-274,-818 -272,-778 -264,-756 L-214,-756 C-208,-788 -208,-828 -212,-854 Z';
  s += `<path class="w" d="${rh}"/><path class="s2" d="M-230,-854 L-214,-756 L-230,-756Z"/><path class="o" d="${rh}"/>`;
  for (let i = 0; i < 4; i++) { const x = -260 + i * 13; s += limb([x, -758], [x + 1, -682 + (i === 3 ? 12 : i === 0 ? 6 : 0)], 6, 5); s += line([x - 5, -734], [x + 6, -734], 'l') + line([x - 5, -710], [x + 6, -710], 'l'); }
  s += limb([-216, -828], [-206, -768], 7, 5.5);
  // shoulders
  for (const k of [-1, 1]) {
    const c = [k * 208, -1442];
    s += `<path class="w" d="M${c[0] - 60},${c[1] + 20} C${c[0] - 64},${c[1] - 54} ${c[0] + 64},${c[1] - 54} ${c[0] + 60},${c[1] + 20} C${c[0] + 42},${c[1] + 36} ${c[0] - 42},${c[1] + 36} ${c[0] - 60},${c[1] + 20}Z"/>`;
    s += `<path class="s2" d="M${c[0] + 22},${c[1] - 42} C${c[0] + 52},${c[1] - 30} ${c[0] + 64},${c[1] - 4} ${c[0] + 60},${c[1] + 20} C${c[0] + 50},${c[1] + 28} ${c[0] + 36},${c[1] + 32} ${c[0] + 28},${c[1] + 32} C${c[0] + 40},${c[1]} ${c[0] + 34},${c[1] - 24} ${c[0] + 22},${c[1] - 42}Z"/>`;
    s += `<path class="o" d="M${c[0] - 60},${c[1] + 20} C${c[0] - 64},${c[1] - 54} ${c[0] + 64},${c[1] - 54} ${c[0] + 60},${c[1] + 20} C${c[0] + 42},${c[1] + 36} ${c[0] - 42},${c[1] + 36} ${c[0] - 60},${c[1] + 20}Z"/>`;
    s += `<path class="lm" d="M${c[0] - 46},${c[1] + 4} C${c[0] - 32},${c[1] - 36} ${c[0] + 32},${c[1] - 36} ${c[0] + 46},${c[1] + 4}"/>`;
    s += bolt([c[0], c[1] - 20], 4.2) + bolt([c[0] - 28, c[1] + 8], 2.8) + bolt([c[0] + 28, c[1] + 8], 2.8);
    // pitch axis pin
    s += circ([c[0], c[1] + 6], 8, 'kf2') + circ([c[0], c[1] + 6], 8, 'k') + circ([c[0], c[1] + 6], 3, 'kl');
  }
  // left arm (viewer right), reaching out to present the hand
  s += limb([214, -1426], [358, -1204], 44, 36, { panel: [0.14, 0.7], ribs: [0.76, 0.9, 3] });
  s += clevis([364, -1190], 32);
  s += `<path class="kf2" d="M348,-1210 L380,-1210 L380,-1170 L348,-1170Z"/><path class="k" d="M348,-1210 L380,-1210 L380,-1170 L348,-1170Z"/>`;
  s += limb([364, -1190], [592, -1188], 35, 28, { panel: [0.12, 0.64], ribs: [0.72, 0.88, 4] });
  s += clevis([600, -1188], 20);
    // joint actuator packs (assemblable motor+reducer housings)
  for (const k of [-1, 1]) {
    const c = [k * 208, -1442];
    s += rrect(c[0] - 22, c[1] + 22, 44, 28, 3, 'kf') + rrect(c[0] - 22, c[1] + 22, 44, 28, 3, 'k');
    s += rrect(c[0] - 16, c[1] + 28, 18, 16, 2, 'kf2') + rrect(c[0] - 16, c[1] + 28, 18, 16, 2, 'k');
    s += circ([c[0] + 10, c[1] + 36], 7, 'kf2') + circ([c[0] + 10, c[1] + 36], 7, 'k') + bolt([c[0] + 10, c[1] + 36], 2.4);
  }
  // elbow pack on hanging arm
  s += rrect(-258, -1168, 36, 40, 3, 'kf') + rrect(-258, -1168, 36, 40, 3, 'k');
  s += circ([-240, -1148], 10, 'kf2') + circ([-240, -1148], 10, 'k');
  // chest harness ports
  for (const x of [-40, 40]) s += rrect(x - 8, -1288, 16, 10, 2, 'kf2') + rrect(x - 8, -1288, 16, 10, 2, 'k');
    // force-path hint (style-1c vermilion) along presenting arm harness
  s += `<path class="red" d="M208,-1440 C280,-1380 340,-1240 364,-1190" style="stroke-width:1.4;stroke-opacity:.55"/>`;
  s += `<path class="red" d="M364,-1190 C480,-1186 560,-1186 600,-1188" style="stroke-width:1.4;stroke-opacity:.55"/>`;
  s += circ([280, -1360], 2.2, 'redf') + circ([480, -1188], 2.2, 'redf');
  return s;
}
function ground() {
  let s = `<ellipse cx="0" cy="4" rx="230" ry="26" fill="#8a8a80" opacity=".28" filter="url(#blur)"/>`;
  s += `<path class="l" d="M-380,2 L380,2"/>`;
  for (let i = 0; i <= 38; i++) { const x = -380 + i * 20; s += line([x, 2], [x, 2 + (i % 5 ? 7 : 14)], 'l fine'); }
  return s;
}
/* ---------- hands (ported from v3-2d; local: wrist 0,0; fingers +x) ---------- */
const HS = { cover: 0 };
const J0 = [97, -3];
function chain(base, a0, Ls, angs) { const pts = [base], dirs = []; let a = a0, p = base; Ls.forEach((L, i) => { a += angs[i]; dirs.push(a); p = add(p, rot([L, 0], a)); pts.push(p); }); return { pts, dirs }; }
function finger(c, radii, ghost) {
  let s = '';
  for (let i = 0; i < c.dirs.length; i++) { const a = c.pts[i], b = c.pts[i + 1], last = i === c.dirs.length - 1;
    s += limb(a, last ? sub(b, rot([radii[i + 1] * 0.6, 0], c.dirs[i])) : b, radii[i], radii[i + 1], { panel: ghost ? null : [0.25, last ? 0.6 : 0.72] }); }
  for (let i = 0; i < c.dirs.length; i++) s += ghost ? circ(c.pts[i], radii[i] * 0.7, 'w') + circ(c.pts[i], radii[i] * 0.7, 'o') : joint(c.pts[i], radii[i] * 0.52);
  return ghost ? `<g class="ghost">${s}</g>` : s;
}
// cutaway shell: semi-transparent ghost (style-1c) instead of disappearing
function shellG(d, c) { return `<g opacity="${f(1 - c * 0.62)}"><path class="w" d="${d}"/><path class="s2" d="${d}" opacity=".5"/></g><path class="${c > .5 ? 'gh' : 'o'}" d="${d}" style="fill:none"/>`; }
const PALM = 'M2,-17 L84,-18 C95,-18 101,-11 101,-2 C101,8 95,16 84,17 L2,18 Z';
const GPALM = 'M2,-30 L62,-30 C68,-30 72,-26 72,-20 L72,20 C72,26 68,30 62,30 L2,30 Z';
function flange() { let s = rrect(-9, -23, 9, 46, 2, 'w') + `<rect x="-9" y="9" width="9" height="14" class="s2"/>` + rrect(-9, -23, 9, 46, 2, 'o'); for (const y of [-16, 0, 16]) s += bolt([-4.5, y], 1.8); return s; }
function sectionWalls(g) { return g ? `<path class="hatch" d="M2,-30 L72,-30 L72,-26 L2,-26Z M2,26 L72,26 L72,30 L2,30Z"/><path class="lm" d="M2,-30 L72,-30 L72,-26 L2,-26 M2,26 L72,26 L72,30 L2,30"/>` : `<path class="hatch" d="M2,-17 L90,-17.6 L90,-14 L2,-13.6Z M2,14 L90,13.4 L90,17 L2,18Z"/><path class="lm" d="M2,-17 L90,-17.6 M2,-13.6 L90,-14 M2,14 L90,13.4 M2,18 L90,17"/>`; }
function kmotor(x, y, w, h) { let s = rrect(x, y, w, h, 2, 'kf') + `<rect x="${f(x)}" y="${f(y + h * .62)}" width="${f(w)}" height="${f(h * .38)}" class="kf2"/>`; for (let i = 1; i < 7; i++) s += line([x + w * .2 + w * .6 * i / 7, y + 1], [x + w * .2 + w * .6 * i / 7, y + h - 1], 'kl'); return s + rrect(x, y, w * .16, h, 1.5, 'kf2') + rrect(x, y, w, h, 2, 'k'); }
function kgear(c, r, teeth, ang) { let d = ''; const n = teeth * 4; for (let i = 0; i <= n; i++) { const a = ang + i / n * Math.PI * 2, k = i % 4, rr = k === 1 || k === 2 ? r + r * .14 : r - r * .06; d += (i ? 'L' : 'M') + P(add(c, [Math.cos(a) * rr, Math.sin(a) * rr])); } return `<path class="kf" d="${d}Z"/><path class="k" d="${d}Z"/>${circ(c, r * .7, 'kl')}${circ(c, r * .22, 'kf2')}${circ(c, r * .22, 'k')}${line(c, add(c, rot([r * .65, 0], ang)), 'kl')}`; }
function rbox(a, ang, L, h, cls) { const q = (x, y) => add(a, rot([x, y], ang)); return `<path class="${cls}" d="M${P(q(0, -h / 2))}L${P(q(L, -h / 2))}L${P(q(L, h / 2))}L${P(q(0, h / 2))}Z"/>`; }

function tendonHand(s) {
  const k = s, open = HS.cover > .3; let out = '', inner = '';
  const ang = [72 * k * D, 92 * k * D, 62 * k * D];
  [[-1.2, -3, 1.06], [-2.4, -5.6, 1.0], [-3.6, -8, 0.84]].reverse().forEach(([dx, dy, m]) => { out += finger(chain(add(J0, [dx, dy]), 0, [44 * m, 26 * m, 21 * m], ang.map((a) => a * (0.96 + 0.04 * m))), [7.6, 7, 6.3, 5.4], true); });
  const idx = chain(J0, 0, [44, 26, 21], ang);
  const sp = [50, 0];
  inner += sectionWalls() + kmotor(10, -8, 30, 16) + kgear(sp, 7.5, 12, k * 5.2);
  const pal = (i) => { const a0 = i === 0 ? 0 : idx.dirs[i - 1], a1 = idx.dirs[i] ?? a0; return add(idx.pts[i], rot([0, 7.2], (a0 + a1) / 2)); };
  const tip = add(idx.pts[2], rot([12, 3.6], idx.dirs[2]));
  const route = [[sp[0], sp[1] + 7.5], [86, 8], pal(0), add(idx.pts[0], rot([22, 6.4], idx.dirs[0])), pal(1), add(idx.pts[1], rot([13, 5.4], idx.dirs[1])), pal(2), tip];
  // antagonist (extensor) tendon on the dorsal side: paired pull paths, not just a spring
  const dor = (i) => { const a0 = i === 0 ? 0 : idx.dirs[i - 1], a1 = idx.dirs[i] ?? a0; return add(idx.pts[i], rot([0, -7.2], (a0 + a1) / 2)); };
  const route2 = [[sp[0], sp[1] - 7.5], [86, -10], dor(0), dor(1), dor(2), add(idx.pts[2], rot([10, -3.4], idx.dirs[2]))];
  const tend = poly(route, 'red') + `<path class="redd" style="stroke-dashoffset:${f(-k * 117)};stroke:#fbfbfa;stroke-width:.7" d="M${route.map(P).join('L')}"/>` + route.slice(2).map((q) => circ(q, 1.3, 'w') + circ(q, 1.3, 'kl')).join('') + poly(route2, 'red') ;
  inner += circ([86, 5], 3, 'kf') + circ([86, 5], 3, 'k') + circ([86, -8], 3, 'kf') + circ([86, -8], 3, 'k');
  const th = chain([30, 13], 42 * D, [34, 28], [-34 * k * D, -36 * k * D]);
  inner += poly([[sp[0] - 2, sp[1] + 7.3], [36, 11], add(th.pts[0], rot([10, -5], th.dirs[0])), add(th.pts[1], rot([14, -4.5], th.dirs[1]))], 'red');
  return { out, inner, front: finger(idx, [7.8, 7.1, 6.4, 5.5], false), thumb: finger(th, [8, 7.2, 6.2], open), over: `<g opacity="${f(.25 + .75 * HS.cover)}">${tend}</g>`, palm: PALM };
}
function screwHand(s) {
  const k = s; let out = '', inner = '';
  const t1 = 74 * k * D, t2 = 82 * k * D;
  [[-1.2, -3, 1.06], [-2.4, -5.6, 1.0], [-3.6, -8, 0.84]].reverse().forEach(([dx, dy, m]) => { out += finger(chain(add(J0, [dx, dy]), 0, [46 * m, 40 * m], [t1, t2]), [8.6, 7.6, 6.4], true); });
  const idx = chain(J0, 0, [46, 40], [t1, t2]);
  inner += sectionWalls() + kmotor(5, -9, 22, 14) + rrect(27, -9.5, 6, 15, 1, 'kf2') + rrect(27, -9.5, 6, 15, 1, 'k');
  const sy = -2; inner += rrect(33, sy - 2.2, 46, 4.4, 1, 'kf');
  const tw = k * 26; for (let x = 34; x < 78; x += 1.7) { const xx = x + ((tw * 1.7) % 1.7); if (xx < 78.5) inner += line([xx - .8, sy - 2.1], [xx + .8, sy + 2.1], 'kl'); }
  inner += rrect(33, sy - 2.2, 46, 4.4, 1, 'k') + rrect(78, sy - 4.5, 4, 9, 1, 'kf2') + rrect(78, sy - 4.5, 4, 9, 1, 'k');
  const P1 = add(J0, rot([0, 10.5], t1)); const NY = 7.5, L = 38; const NX = P1[0] - Math.sqrt(L * L - (P1[1] - NY) ** 2);
  inner += rrect(NX - 7, sy - 6, 14, 10.5, 1.5, 'kf') + rrect(NX - 7, sy - 6, 14, 10.5, 1.5, 'k');
  inner += `<path class="redf" d="M${f(NX-7)},${f(sy-6)}h14v10.5h-14z" opacity=".5"/>`;
  const A = [86, -12.5], B = add(idx.pts[1], rot([5, -6.5], idx.dirs[1]));
  const kl = (a, b, r) => `<path class="kf" d="${capPath(a, b, r, r)}"/><path class="k" d="${capPath(a, b, r, r)}"/>` + circ(a, r * .5, 'k') + circ(b, r * .5, 'k');
  const th = chain([30, 13], 42 * D, [36, 30], [-30 * k * D, -40 * k * D]);
  return { out, inner: inner + kl([NX, NY], P1, 2.3), front: finger(idx, [8, 7.2, 6.2], false) + kl(J0, P1, 3.2) + kl(A, B, 1.9), thumb: finger(th, [8, 7.2, 6.2], HS.cover > .5), palm: PALM };
}
function gearedHand(s) {
  // LEAP V1-style: each joint is a servo module (motor + spur reduction + position feedback); housing fixed to the proximal link, output horn drives the next link's bracket
  const k = s; let out = '', inner = '', front = '';
  const ang = [70 * k * D, 85 * k * D, 55 * k * D];
  [[-1.4, -3.4, 1.04], [-2.8, -6.4, 1], [-4.2, -9.2, .9]].reverse().forEach(([dx, dy, m]) => { out += finger(chain(add(J0, [dx, dy]), 0, [42 * m, 34 * m, 24 * m], ang), [9, 8.4, 7.6, 6], true); });
  const c = chain(J0, 0, [42, 34, 24], ang);
  inner += sectionWalls();
  const servo = (axis, dir, L, show) => { // housing extends proximally from its own output axis
    const back = add(axis, rot([-L, 0], dir)); let g = rbox(back, dir, L + 5, 17, 'kf') + rbox(back, dir, L + 5, 17, 'k');
    if (show) { const q = (x, y) => add(back, rot([x, y], dir)); g += rbox(q(2, 0), dir, 13, 12, 'kf2') + rbox(q(2, 0), dir, 13, 12, 'k');
      g += kgear(q(19, 2.5), 3.2, 10, k * 9) + kgear(q(24.5, -2), 3.6, 11, -k * 4) + kgear(q(L - 1, 1.5), 5.6, 16, k * 1.2) + circ(q(19, -4.6), 1.6, 'kl'); }
    return g; };
  const show = HS.cover > .3;
  inner += servo(J0, 0, 34, show);
  // brackets + next servo along each link
  const link = (i) => { const a = c.pts[i], b = c.pts[i + 1], d = c.dirs[i]; let g = '';
    const br = (sgn) => rbox(add(a, rot([0, sgn * 6], d)), d, 13, 2.4, 'kf2') + rbox(add(a, rot([0, sgn * 6], d)), d, 13, 2.4, 'k');
    g += circ(a, 6.2, 'kf') + circ(a, 6.2, 'k') + br(1) + br(-1);
    for (let j = 0; j < 4; j++) g += circ(add(a, rot([4.2, 0], d + j * Math.PI / 2 + k)), .7, 'kl');
    if (i < 2) g += servo(b, d, c.dirs.length && i === 0 ? 26 : 22, show); else g += `<path class="w" d="${capPath(add(a, rot([10, 0], d)), add(b, rot([-3, 0], d)), 7.4, 6)}"/><path class="o" d="${capPath(add(a, rot([10, 0], d)), add(b, rot([-3, 0], d)), 7.4, 6)}"/>`;
    return g; };
  for (let i = 0; i < 3; i++) front += link(i);
  front += circ(J0, 2.2, 'k');
  return { out, inner, front, thumb: '', palm: PALM };
}
function gripperHand(s) {
  const k = s; let inner = '', out = '';
  const g = lerp(24, 5, k), dl = 24 - g, c = [44, 0], r = 9;
  inner += sectionWalls(1) + `<circle cx="44" cy="0" r="17" class="dash"/>`;
  const rack = (x, y0, h, dir) => { let s = rrect(x - 2.6, y0, 5.2, h, .8, 'kf') + rrect(x - 2.6, y0, 5.2, h, .8, 'k'); for (let y = y0 + 1.5; y < y0 + h - 1; y += 2.4) s += line([x + dir * 2.6, y], [x + dir * 4, y + 1.2], 'k'); return s; };
  inner += rack(c[0] - r - 3.9, -27 + dl, 30, 1) + rack(c[0] + r + 3.9, -3 - dl, 30, -1) + kgear(c, r, 12, -dl / r);
  inner += rrect(c[0] - r - 6, -g - 10, 40, 4, 1, 'kf2') + rrect(c[0] - r - 6, -g - 10, 40, 4, 1, 'k') + rrect(c[0] + r + 1, g + 6, 24, 4, 1, 'kf2') + rrect(c[0] + r + 1, g + 6, 24, 4, 1, 'k');
  out += rrect(72, -40, 6, 80, 1.5, 'w') + `<rect x="75" y="-40" width="3" height="80" class="s2"/>` + rrect(72, -40, 6, 80, 1.5, 'o');
  const jaw = (y, dir) => { const top = dir < 0 ? y - 12 : y; let s = rrect(68, top - (dir < 0 ? 2 : 0), 16, 14, 2, 'w') + rrect(68, top - (dir < 0 ? 2 : 0), 16, 14, 2, 'o');
    const fy = dir < 0 ? y - 9 : y, d = `M82,${fy} L132,${fy + (dir < 0 ? 2 : 0)} C134,${fy + 2} 134,${fy + 7} 132,${fy + 9 - (dir < 0 ? 0 : 2)} L82,${fy + 9}Z`;
    s += `<path class="w" d="${d}"/><rect x="84" y="${f(fy + (dir < 0 ? 5 : .5))}" width="46" height="3.6" class="s2"/><path class="o" d="${d}"/>`;
    const py = dir < 0 ? y - 1.6 : y; s += `<rect x="96" y="${f(py)}" width="32" height="1.6" class="hatch"/>`; return s; };
  out += jaw(-g, -1) + jaw(g, 1);
  return { out, inner, front: '', thumb: '', palm: GPALM, ex: `<path class="dash" d="M118,${f(-g)}v${f(2*g)}" />` };
}
function handPlate(fn, t) {
  const h = fn(t), c = HS.cover;
  let s = h.out + flange() + h.inner + shellG(h.palm, c) + h.front + h.thumb + (h.over || '') + (h.ex || '');
  return `<g transform="translate(-82,0) scale(.9)">${s}</g>`;
}

/* ---------- other mechanisms (local coords, detail circle r=100) ---------- */
const DRAW = {};
DRAW['hand.tendon'] = (t) => handPlate(tendonHand, t);
DRAW['hand.linkage'] = (t) => handPlate(screwHand, t);
DRAW['hand.geared'] = (t) => handPlate(gearedHand, t);
DRAW['hand.gripper'] = (t) => handPlate(gripperHand, t);
DRAW['actuation.rotary'] = (t) => { // harmonic drive, front section: circular spline fixed, wave generator input, flexspline output
  const th = t * Math.PI * 4, ZC = 62, ZF = 60, out = -th * (ZC - ZF) / ZF, R = 56, e = 3.4; let s = '';
  // housing
  s += circ([0, 0], 82, 'w') + `<circle cx="0" cy="0" r="82" class="s1"/>` + circ([0, 0], 82, 'o') + circ([0, 0], 74, 'l');
  for (let i = 0; i < 8; i++) s += bolt(rot([78, 0], i * Math.PI / 4 + .2), 2.4);
  // circular spline (fixed): hatched ring with internal teeth
  let cs = ''; for (let i = 0; i <= ZC * 2; i++) { const a = i / (ZC * 2) * Math.PI * 2, rr = i % 2 ? R + 1.6 : R + 4.4; cs += (i ? 'L' : 'M') + P([Math.cos(a) * rr, Math.sin(a) * rr]); }
  s += `<path class="hatchk" fill-rule="evenodd" d="${cs}Z M70,0 A70 70 0 1 0 -70,0 A70 70 0 1 0 70,0Z"/><path class="k" d="${cs}Z"/>` + circ([0, 0], 70, 'k');
  // flexspline: thin elastic cup, elliptical, external teeth
  const rf = (a) => R - 1.2 + e * Math.cos(2 * (a - th)); let fs = '', fi = '';
  for (let i = 0; i <= ZF * 2; i++) { const a = i / (ZF * 2) * Math.PI * 2 + out, rr = rf(a) + (i % 2 ? -1.6 : 1.2); fs += (i ? 'L' : 'M') + P([Math.cos(a) * rr, Math.sin(a) * rr]); }
  for (let i = 0; i <= 120; i++) { const a = i / 120 * Math.PI * 2, rr = rf(a) - 5.2; fi += (i ? 'L' : 'M') + P([Math.cos(a) * rr, Math.sin(a) * rr]); }
  s += `<path class="kf" fill-rule="evenodd" d="${fs}Z ${fi}Z"/><path class="k" d="${fs}Z"/><path class="kl" d="${fi}Z"/>`;
  // wave generator: elliptical cam + thin-race ball bearing
  let wg = '', wb = ''; const rw = (a, off) => R - 6.6 - off + e * Math.cos(2 * (a - th));
  for (let i = 0; i <= 120; i++) { const a = i / 120 * Math.PI * 2; wg += (i ? 'L' : 'M') + P([Math.cos(a) * rw(a, 8), Math.sin(a) * rw(a, 8)]); wb += (i ? 'L' : 'M') + P([Math.cos(a) * rw(a, 0), Math.sin(a) * rw(a, 0)]); }
  s += `<path class="w" d="${wb}Z"/><path class="k" d="${wb}Z"/>`;
  for (let i = 0; i < 26; i++) { const a = i / 26 * Math.PI * 2 + th * .5; const rr = rw(a, 4); s += circ([Math.cos(a) * rr, Math.sin(a) * rr], 2.6, 'kf') + circ([Math.cos(a) * rr, Math.sin(a) * rr], 2.6, 'kl'); }
  s += `<path class="kf2" d="${wg}Z"/><path class="k" d="${wg}Z"/>` + circ([0, 0], 10, 'w') + circ([0, 0], 10, 'k') + `<path class="kf" d="M-3,-10h6v4h-6z"/>`;
  s += line(rot([12, 0], th), rot([38, 0], th), 'red') + circ(rot([38, 0], th), 2, 'redf');
  // output marker on flexspline
  const m = rot([R - 3, 0], out - Math.PI / 2); s += circ(m, 3, 'redf') + `<path class="red" d="M${P(rot([R - 14, 0], out - Math.PI / 2))}L${P(m)}"/>`;
  // engagement zones
  for (const a of [th, th + Math.PI]) { const q = rot([R + 1, 0], a); s += `<circle cx="${f(q[0])}" cy="${f(q[1])}" r="9" class="dash"/>`; }
  return s;
};
DRAW['actuation.linear'] = (t) => { // motor → coupling → ball screw → nut carried push tube → rod end; section view
  let s = ''; const st = t * 46, y = 0;
  s += rrect(-92, -22, 184, 44, 4, 'w') + `<rect x="-92" y="8" width="184" height="14" class="s2"/>`;
  s += `<path class="hatch" d="M-40,-22h120v5h-120z M-40,17h120v5h-120z"/>` + rrect(-92, -22, 184, 44, 4, 'o');
  s += kmotor(-88, -15, 40, 30) + rrect(-48, -6, 8, 12, 1, 'kf2') + rrect(-48, -6, 8, 12, 1, 'k');
  // bearings
  for (const x of [-40, -34]) s += rrect(x, -10, 5, 20, 1, 'w') + rrect(x, -10, 5, 20, 1, 'k') + circ([x + 2.5, -7], 1.6, 'kl') + circ([x + 2.5, 7], 1.6, 'kl');
  s += rrect(-29, -3.4, 100, 6.8, 1, 'kf'); for (let x = -28; x < 70; x += 2.6) s += line([x + (t * 30 % 2.6), -3.3], [x + 1.4 + (t * 30 % 2.6), 3.3], 'kl'); s += rrect(-29, -3.4, 100, 6.8, 1, 'k');
  const nx = -20 + st; s += rrect(nx, -11, 20, 22, 2, 'kf2') + rrect(nx, -11, 20, 22, 2, 'k');
  for (let i = 0; i < 5; i++) { s += circ([nx + 2.5 + i * 3.8, -5], 1.4, 'w') + circ([nx + 2.5 + i * 3.8, -5], 1.4, 'kl') + circ([nx + 2.5 + i * 3.8, 5], 1.4, 'w') + circ([nx + 2.5 + i * 3.8, 5], 1.4, 'kl'); }
  // push tube attached to nut, sliding through front bushing
  s += `<path class="w" d="M${f(nx + 20)},-8H${f(nx + 120)}V8H${f(nx + 20)}Z"/><path class="o" d="M${f(nx + 20)},-8H${f(nx + 120)}V8H${f(nx + 20)}Z"/>`;
  s += rrect(84, -12, 8, 24, 1, 'kf2') + rrect(84, -12, 8, 24, 1, 'k');
  s += circ([nx + 128, 0], 8, 'w') + circ([nx + 128, 0], 8, 'o') + circ([nx + 128, 0], 3.4, 'k');
  s += `<path class="red" d="M${f(nx + 10)},-16V-30M-20,-30H${f(nx + 10)}"/><path class="dash" d="M-20,-34v8"/>`;
  return `<g transform="translate(-14,0) scale(.86)">${s}</g>`;
};
DRAW['perception.environment'] = (t) => { // stereo bar: dual cameras + IR projector, disparity geometry
  let s = ''; const B = 72, Z = lerp(36, 140, t), Px = 10;
  // mounting bar housing
  s += rrect(-B / 2 - 28, 44, B + 56, 34, 4, 'kf') + `<rect x="${-B/2-28}" y="66" width="${B+56}" height="12" class="kf2"/>` + rrect(-B / 2 - 28, 44, B + 56, 34, 4, 'k');
  // cooling / PCB vents
  for (let i = 0; i < 5; i++) s += line([-B/2 - 18 + i * 8, 48], [-B/2 - 18 + i * 8, 58], 'kl');
  // dual camera modules
  const cam = (cx) => {
    let g = rrect(cx - 14, 48, 28, 22, 2, 'w') + rrect(cx - 14, 48, 28, 22, 2, 'k');
    g += circ([cx, 59], 8.5, 'kf2') + circ([cx, 59], 8.5, 'k') + circ([cx, 59], 5, 'kf') + circ([cx, 59], 5, 'k') + circ([cx, 59], 2, 'kl');
    g += bolt([cx - 10, 50], 1.4) + bolt([cx + 10, 50], 1.4);
    return g;
  };
  s += cam(-B / 2) + cam(B / 2);
  // IR projector in center
  s += rrect(-8, 50, 16, 14, 1.5, 'kf2') + rrect(-8, 50, 16, 14, 1.5, 'k') + circ([0, 57], 4, 'w') + circ([0, 57], 4, 'k');
  // object point
  const p = [Px, 40 - Z]; s += circ(p, 3.5, 'redf') + `<path class="ghl" d="M-90,${f(p[1])}H90"/>`;
  // projection rays
  for (const cx of [-B / 2, B / 2]) {
    const h = [cx + (cx - p[0]) * 0.22, 74];
    s += `<path class="red" d="M${P(p)}L${P([cx, 59])}L${P(h)}"/>` + circ(h, 1.8, 'redf');
  }
  // image planes + disparity brace
  s += `<path class="k" d="M-90,88H90"/>`;
  s += `<path class="lm" d="M${f(-B/2)},82v12M${f(B/2)},82v12"/><path class="k" d="M${f(-B/2)},90H${f(B/2)}"/>`;
  const mid = 0; s += `<path class="redd" d="M${f(-B/2)},96H${f(B/2)}"/><path class="red" d="M${f(-B/4)},96v6M${f(B/4)},96v6"/>`;
  // baseline label ticks
  s += bolt([-B/2, 90], 2) + bolt([B/2, 90], 2);
  // depth axis
  s += `<path class="lm" d="M-86,${f(p[1])}V44"/><path class="kl" d="M-90,${f(p[1])}h8M-90,44h8"/>`;
  // background texture points
  for (let i = 0; i < 10; i++) s += circ([-78 + i * 17, -92 + (i % 3) * 5], 1.3, 'l');
  return s;
};

DRAW['perception.contact'] = (t) => { // optical tactile: elastomer dome + reflective skin, acrylic, LEDs, camera
  let s = ''; const dz = t * 10;
  // housing
  s += rrect(-74, -36, 148, 112, 5, 'w') + `<path class="s2" d="M-74,48 H74 V76 H-74Z"/>` + rrect(-74, -36, 148, 112, 5, 'o');
  for (const p of [[-66, -28], [66, -28], [-66, 68], [66, 68]]) s += bolt(p, 2.6);
  // acrylic support plate
  s += `<rect x="-62" y="-28" width="124" height="14" fill="#e8eef2" stroke="#3a3a3e" stroke-width=".85"/>`;
  s += line([-62, -21], [62, -21], 'l');
  // elastomer with indentation
  let gel = 'M-62,-28 ', skin = '';
  for (let i = 0; i <= 62; i++) {
    const x = -62 + i * 2, ind = dz * Math.exp(-((x - 4) ** 2) / 240);
    gel += `L${f(x)},${f(-48 + ind)} `; skin += (i ? 'L' : 'M') + `${f(x)},${f(-48 + ind)}`;
  }
  s += `<path class="s2" d="${gel}L62,-28Z"/><path class="k" d="${skin}" style="stroke-width:1.5"/>`;
  // painted skin markers (dots)
  for (let i = 0; i < 9; i++) {
    const x = -40 + i * 10, ind = dz * Math.exp(-((x - 4) ** 2) / 240);
    s += circ([x, -48 + ind], 1.2, 'kl');
  }
  // pressing sphere
  s += circ([4, -48 - 24 + dz], 24, 'gh') + `<path class="red" d="M4,${f(-104 + dz)}v16"/><path d="M1,${f(-90+dz)}l3,5l3,-5" class="red"/>`;
  // side RGB LEDs angled in
  for (const k of [-1, 1]) {
    s += rrect(k * 66 - 6, -20, 12, 8, 1.5, 'kf') + rrect(k * 66 - 6, -20, 12, 8, 1.5, 'k');
    s += circ([k * 66, -16], 2.5, 'redf');
    s += `<path class="redd" d="M${k * 60},-16 L${-k * 8},${f(-46 + dz * .7)}"/>`;
  }
  // camera below looking up
  s += rrect(-18, 28, 36, 26, 2, 'kf') + rrect(-18, 28, 36, 26, 2, 'k');
  s += `<path class="kf2" d="M-10,28 L-6,18 L6,18 L10,28Z"/><path class="k" d="M-10,28 L-6,18 L6,18 L10,28Z"/>`;
  s += circ([0, 40], 5, 'w') + circ([0, 40], 5, 'k');
  s += `<path class="dash" d="M-8,18 L-44,-16 M8,18 L44,-16"/>`;
  // flex PCB
  s += rrect(-54, 58, 108, 10, 1.5, 'kf2') + rrect(-54, 58, 108, 10, 1.5, 'k');
  for (let i = 0; i < 8; i++) s += line([-46 + i * 12, 60], [-46 + i * 12, 66], 'kl');
  return s;
};

DRAW['perception.proprioception'] = (t) => { // joint axial section: motor encoder, reducer, output encoder, torque flexure; IMU
  let s = ''; const a = t * Math.PI * 3;
  s += rrect(-88, -40, 150, 80, 6, 'w') + `<rect x="-88" y="20" width="150" height="20" class="s2"/>` + `<path class="hatch" d="M-88,-40h150v5h-150z M-88,35h150v5h-150z"/>` + rrect(-88, -40, 150, 80, 6, 'o');
  s += rrect(-84, -12, 12, 24, 1, 'kf') + rrect(-84, -12, 12, 24, 1, 'k'); // motor-side encoder disc (edge-on)
  for (let i = 0; i < 6; i++) s += line([-80 + (i * 2 + a * 3) % 8, -12], [-80 + (i * 2 + a * 3) % 8, 12], 'kl');
  s += rrect(-70, -30, 4, 8, .5, 'redf');
  s += kmotor(-66, -24, 48, 48) + rrect(-16, -30, 26, 60, 2, 'kf2') + rrect(-16, -30, 26, 60, 2, 'k');
  s += line([-16, -12], [10, -12], 'kl') + line([-16, 12], [10, 12], 'kl');
  s += rrect(12, -34, 12, 68, 1, 'kf') + rrect(12, -34, 12, 68, 1, 'k'); // output encoder ring
  s += rrect(26, -26, 14, 52, 1, 'w') + rrect(26, -26, 14, 52, 1, 'k'); // torque flexure
  for (const y of [-18, -6, 6, 18]) s += `<rect x="29" y="${y - 2}" width="8" height="4" class="redf"/>`;
  s += rrect(62, -30, 26, 60, 3, 'w') + rrect(62, -30, 26, 60, 3, 'o') + line([62, 0], [88, 0], 'l');
  // IMU chip (torso), small inset
  s += rrect(-30, 58, 30, 22, 2, 'kf') + rrect(-30, 58, 30, 22, 2, 'k') + `<path class="red" d="M-15,69 l14,0 M-15,69 l0,-12 M-15,69 l-8,8"/>`;
  return s;
};
DRAW['compute.edge'] = (t) => {
  let s = '';
  // PCB outline with edge connector
  s += rrect(-88, -60, 176, 120, 4, 'w') + `<path class="s1" d="M-88,-60 H88 V-52 H-88Z"/>` + rrect(-88, -60, 176, 120, 4, 'o');
  // mounting holes
  for (const p of [[-80, -52], [80, -52], [-80, 52], [80, 52]]) s += circ(p, 3, 'w') + circ(p, 3, 'k');
  // SoC package
  s += rrect(-30, -30, 60, 60, 2, 'kf') + rrect(-30, -30, 60, 60, 2, 'k');
  s += rrect(-20, -20, 40, 40, 1.5, 'kf2') + rrect(-20, -20, 40, 40, 1.5, 'k');
  s += circ([0, 0], 6, 'kl') + bolt([0, 0], 2.5);
  // pin grid under SoC
  for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) s += circ([-12 + c * 8, -12 + r * 8], 1.1, 'kl');
  // DRAM chips
  for (const [x, y] of [[-72, -42], [-72, 8], [42, -42], [42, 8]]) {
    s += rrect(x, y, 26, 34, 1.5, 'kf') + rrect(x, y, 26, 34, 1.5, 'k');
    s += rrect(x + 4, y + 6, 18, 22, 1, 'kf2') + rrect(x + 4, y + 6, 18, 22, 1, 'k');
    for (let i = 0; i < 5; i++) s += line([x + 2, y + 4 + i * 6], [x + 24, y + 4 + i * 6], 'kl');
  }
  // power stages / connectors along bottom
  for (let i = 0; i < 7; i++) s += rrect(-70 + i * 22, 48, 16, 12, 1.5, 'kf2') + rrect(-70 + i * 22, 48, 16, 12, 1.5, 'k');
  // traces (force path glow for data)
  const d = (t * 140) % 50;
  for (const x of [-58, -28, 18]) s += circ([x, 48 - d * .55], 1.8, 'redf');
  s += `<path class="redd" d="M-58,20 V48 M-28,20 V48 M18,20 V48"/>`;
  // heatsink fins on top edge
  for (let i = 0; i < 9; i++) s += line([-60 + i * 14, -58], [-60 + i * 14, -50], 'k');
  // USB / ethernet jacks
  s += rrect(62, -20, 18, 14, 1, 'kf') + rrect(62, -20, 18, 14, 1, 'k');
  s += rrect(62, 4, 18, 14, 1, 'kf') + rrect(62, 4, 18, 14, 1, 'k');
  return s;
};

DRAW['power.supply'] = (t) => {
  let s = '';
  // pack shell with section hatch
  s += rrect(-86, -64, 172, 128, 5, 'w') + `<path class="hatch" d="M-86,-64h172v6h-172z M-86,58h172v6h-172z"/>` + rrect(-86, -64, 172, 128, 5, 'o');
  for (const p of [[-78, -56], [78, -56], [-78, 56], [78, 56]]) s += bolt(p, 2.8);
  // cell grid — cylindrical cells with deep ink
  for (let r = 0; r < 5; r++) for (let c = 0; c < 6; c++) {
    const p = [-64 + c * 19, -38 + r * 19];
    s += circ(p, 8.2, 'kf') + circ(p, 8.2, 'k') + circ(p, 5, 'kf2') + circ(p, 5, 'kl') + circ(p, 1.8, 'k');
  }
  // bus bars
  for (let r = 0; r < 5; r++) s += `<path class="k" d="M-72,${-38 + r * 19}H42" style="stroke-width:1.5"/>`;
  // BMS board
  s += rrect(48, -50, 30, 64, 2, 'kf2') + rrect(48, -50, 30, 64, 2, 'k');
  for (let i = 0; i < 4; i++) s += rrect(52, -42 + i * 14, 22, 10, 1, 'kf') + rrect(52, -42 + i * 14, 22, 10, 1, 'k');
  // discharge connector
  s += rrect(52, 22, 22, 26, 2, 'kf') + rrect(52, 22, 22, 26, 2, 'k');
  s += line([63, 28], [63, 42], 'red') + circ([63, 35], 2.5, 'redf');
  // current flow
  for (let i = 0; i < 3; i++) s += circ([74 + ((t * 100 + i * 10) % 20), -30], 1.5, 'redf');
  s += `<path class="red" d="M74,-30H96M74,35H96"/>`;
  return s;
};

DRAW['control.execution'] = (t) => { // driver board on motor rear: controller → gate driver → 3-phase bridge → windings; encoder back
  let s = ''; const a = t * Math.PI * 4;
  s += circ([40, 0], 52, 'w') + circ([40, 0], 52, 'o') + circ([40, 0], 44, 'l');
  for (let i = 0; i < 12; i++) { const q = add([40, 0], rot([32, 0], i * Math.PI / 6)); s += `<path class="kf" d="${capPath(add([40, 0], rot([20, 0], i * Math.PI / 6)), q, 4.2, 5.6)}"/><path class="k" d="${capPath(add([40, 0], rot([20, 0], i * Math.PI / 6)), q, 4.2, 5.6)}"/>`; }
  s += circ([40, 0], 15, 'kf2') + circ([40, 0], 15, 'k') + line([40, 0], add([40, 0], rot([13, 0], a)), 'red');
  const ph = [0, 1, 2].map((k) => Math.sin(a * 3 + k * 2.094));
  [0, 1, 2].forEach((k) => { const q = add([40, 0], rot([32, 0], k * 2.094 - Math.PI / 2)); s += circ(q, 2 + 3 * Math.abs(ph[k]), 'redf'); });
  s += rrect(-92, -40, 60, 80, 3, 'kf') + rrect(-92, -40, 60, 80, 3, 'k');
  s += rrect(-86, -32, 22, 22, 1.5, 'kf2') + rrect(-86, -32, 22, 22, 1.5, 'k');
  for (let i = 0; i < 6; i++) s += rrect(-60 + (i % 2) * 12, -32 + Math.floor(i / 2) * 22, 9, 14, 1, 'w') + rrect(-60 + (i % 2) * 12, -32 + Math.floor(i / 2) * 22, 9, 14, 1, 'k');
  for (let k = 0; k < 3; k++) s += `<path class="red" d="M-38,${-25 + k * 22} C-20,${-25 + k * 22} -12,${-20 + k * 14} ${f(40 + 32 * Math.cos(k * 2.094 - Math.PI / 2) - 6)},${f(32 * Math.sin(k * 2.094 - Math.PI / 2))}" style="stroke-opacity:${f(.3 + .6 * Math.abs(ph[k]))}"/>`;
  s += `<path class="dash" d="M40,52 C40,78 -62,78 -62,40"/>`;
  return s;
};
// body forms (silhouette-level, proportioned)
function legSide(hip, a1, a2, L1, L2, foot) { const k = add(hip, rot([0, L1], a1)), an = add(k, rot([0, L2], a1 + a2)); let s = limb(hip, k, 12, 10, { nocap: 1, panel: [.2, .7] }) + limb(k, an, 10, 7, { nocap: 1, ribs: [.6, .85, 3] }) + clevis(hip, 10) + clevis(k, 8) + clevis(an, 5.5); if (foot === 'flat') s += `<path class="kf" d="M${f(an[0] - 9)},${f(an[1] + 8)} h28 l-4,-8 h-20z"/><path class="k" d="M${f(an[0] - 9)},${f(an[1] + 8)} h28 l-4,-8 h-20z"/><path class="hatch" d="M${f(an[0] - 9)},${f(an[1] + 6)} h28 v2 h-28z"/>`; if (foot === 'wheel') s += circ(an, 14, 'kf') + circ(an, 14, 'k') + circ(an, 9, 'kl') + circ(an, 3, 'k'); if (foot === 'point') s += circ(add(an, [0, 3]), 4, 'kf') + circ(add(an, [0, 3]), 4, 'k'); return { s, an }; }
DRAW['body.biped'] = (t) => { const ph = t * Math.PI * 2; let s = `<path class="lm" d="M-90,88H90"/>`; const hip = [0, -10 + 2 * Math.cos(2 * ph)];
  s += `<path class="w" d="M-24,-84 L24,-84 L28,-18 L-28,-18Z"/><path class="s2" d="M8,-84 L24,-84 L28,-18 L10,-18Z"/><path class="o" d="M-24,-84 L24,-84 L28,-18 L-28,-18Z"/>`;
  s += bolt([-14, -70], 2) + bolt([14, -70], 2) + bolt([-14, -30], 2) + bolt([14, -30], 2);
  s += rrect(-16, -74, 32, 22, 2, 'kf') + rrect(-16, -74, 32, 22, 2, 'k') + rrect(-12, -46, 24, 16, 2, 'kf2') + rrect(-12, -46, 24, 16, 2, 'k') + rrect(-30, -22, 60, 12, 3, 'kf2') + rrect(-30, -22, 60, 12, 3, 'k');
  s += circ([0, -98], 14, 'w') + circ([0, -98], 14, 'o') + rrect(-10, -102, 20, 7, 2, 'kf3') + circ([-5, -98.5], 2, 'w') + circ([5, -98.5], 2, 'w');
  const L = (p, cls) => { const a1 = .35 * Math.sin(p), a2 = Math.max(0, .55 * Math.sin(p + 1.2)); const g = legSide(hip, -a1, a2, 46, 46, 'flat'); return `<g class="${cls}">${g.s}</g>`; };
  s = L(ph + Math.PI, 'ghost') + s + L(ph, '') + `<path class="redd" d="M0,-18 V86"/>` + circ([0, 70], 2.5, 'redf'); return s; };
DRAW['body.wheeled'] = (t) => { let s = `<path class="lm" d="M-90,82H90"/>`; const x = lerp(-10, 10, t);
  s += rrect(-50 + x, 46, 100, 26, 6, 'w') + rrect(-50 + x, 46, 100, 26, 6, 'o'); for (const k of [-32, 32]) s += circ([k + x, 72], 10, 'kf') + circ([k + x, 72], 10, 'k') + circ([k + x, 72], 3, 'k');
  s += rrect(-8 + x, -10, 16, 56, 3, 'w') + rrect(-8 + x, -10, 16, 56, 3, 'o') + `<path class="w" d="M${-26 + x},-70h52l-6,60h-40z"/><path class="o" d="M${-26 + x},-70h52l-6,60h-40z"/>` + circ([x, -84], 12, 'w') + circ([x, -84], 12, 'o');
  s += limb([22 + x, -62], [50 + x, -30], 7, 6, {}) + limb([50 + x, -30], [76 + x, -40 + t * 12], 6, 5, {}) + joint([22 + x, -62], 6) + joint([50 + x, -30], 5); return s; };
DRAW['body.wheel_leg'] = (t) => { const ph = t; let s = `<path class="lm" d="M-90,88H90"/>`; const h = lerp(0, 16, ph);
  s += rrect(-40, -46 + h, 80, 34, 6, 'w') + rrect(-40, -46 + h, 80, 34, 6, 'o') + joint([-26, -16 + h], 9) + joint([26, -16 + h], 9);
  for (const k of [-1, 1]) { const g = legSide([k * 26, -16 + h], k * (.5 - h * .01), -k * (1.0 - h * .025), 46, 50, 'wheel'); s += g.s; }
  return s; };
DRAW['body.fixed'] = (t) => { let s = `<path class="hatch" d="M-90,80h180v8h-180z"/><path class="lm" d="M-90,80H90"/>` + rrect(-40, 64, 40, 16, 2, 'w') + rrect(-40, 64, 40, 16, 2, 'o');
  const a1 = lerp(-.4, .3, t), c = chain([-20, 58], -Math.PI / 2, [62, 56, 22], [a1, 1.4 - t * .6, .6]);
  for (let i = 0; i < 3; i++) s += limb(c.pts[i], c.pts[i + 1], [12, 9, 6][i], [10, 7, 5][i], { panel: i < 2 ? [.2, .7] : null });
  for (let i = 0; i < 3; i++) s += joint(c.pts[i], [9, 7, 5][i]);
  const e = c.pts[3]; s += rbox(e, c.dirs[2], 10, 18, 'kf') + rbox(e, c.dirs[2], 10, 18, 'k'); return s; };
DRAW['body.integration'] = (t) => { const ex = t * 18; let s = '';
  const part = (dx, dy, d) => `<g transform="translate(${f(dx)},${f(dy)})"><path class="w" d="${d}"/><path class="o" d="${d}"/></g>`;
  s += part(0, -ex * 1.4, 'M-12,-92a12,12 0 1,0 24,0a12,12 0 1,0 -24,0') + part(0, 0, 'M-24,-76h48l-6,56h-36z') + part(-ex, 0, 'M-40,-74l12,0l-4,52l-10,0z') + part(ex, 0, 'M28,-74l12,0l2,52l-10,0z');
  s += part(-ex * .5, ex, 'M-18,-14h14l-2,90h-12z') + part(ex * .5, ex, 'M4,-14h14l0,90h-12z');
  s += `<g transform="translate(0,${f(-ex * .3)})">` + rrect(-10, -64, 20, 14, 1, 'kf') + rrect(-10, -64, 20, 14, 1, 'k') + rrect(-12, -46, 24, 18, 1, 'kf2') + rrect(-12, -46, 24, 18, 1, 'k') + '</g>';
  return s; };
