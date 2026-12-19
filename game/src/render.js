// Chase-view renderer: dawn sky, projected sea, islands, runway and rings.
import { VIEW, COLOURS, clamp, angleDiff } from './config.js';
import { ISLANDS, RUNWAY, RINGS, LIGHTHOUSE, MISSIONS, scatter } from './world.js';

export function makeProjector(s) {
  const h = s.heading * Math.PI / 180, sin = Math.sin(h), cos = Math.cos(h);
  const camAltM = s.alt * 0.3048 + 14;
  const horizonY = VIEW.horizon + s.pitch * 8.5;
  const roll = -s.bank * Math.PI / 180, rc = Math.cos(roll), rs = Math.sin(roll);
  return function project(x, y, altFt = 0) {
    const dx = x - s.x, dy = y - s.y;
    const fwd = dx * sin + dy * cos, right = dx * cos - dy * sin;
    if (fwd < 35) return null;
    let px = VIEW.width / 2 + (right / fwd) * VIEW.focal;
    let py = horizonY + ((camAltM - altFt * 0.3048) / fwd) * VIEW.focal;
    const ox = px - 640, oy = py - 360;
    px = 640 + ox * rc - oy * rs; py = 360 + ox * rs + oy * rc;
    return { x: px, y: py, fwd, scale: VIEW.focal / fwd };
  };
}
function poly(ctx, pts, fill) {
  if (pts.length < 3) return;
  ctx.beginPath(); ctx.moveTo(pts[0].x, pts[0].y);
  for (const p of pts.slice(1)) ctx.lineTo(p.x, p.y);
  ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
}
function drawSky(ctx, s, time) {
  const g = ctx.createLinearGradient(0, 0, 0, 430);
  g.addColorStop(0, '#274b73'); g.addColorStop(0.42, '#7d7fae');
  g.addColorStop(0.72, '#f2a56b'); g.addColorStop(1, '#ffd98f');
  ctx.fillStyle = g; ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  // Sun low in the east: it slides across the canopy as you turn.
  const sunX = 640 + angleDiff(88, s.heading) * 11;
  if (sunX > -160 && sunX < 1440) {
    const sg = ctx.createRadialGradient(sunX, 300, 8, sunX, 300, 230);
    sg.addColorStop(0, 'rgba(255,244,190,.95)'); sg.addColorStop(0.18, 'rgba(255,190,90,.55)');
    sg.addColorStop(1, 'rgba(255,160,80,0)');
    ctx.fillStyle = sg; ctx.fillRect(sunX - 240, 50, 480, 480);
    ctx.fillStyle = '#fff0b8'; ctx.beginPath(); ctx.arc(sunX, 300, 34, 0, 7); ctx.fill();
  }
  ctx.fillStyle = 'rgba(255,255,255,.75)';
  for (let i = 0; i < 46; i++) { // fading dawn stars up high
    const x = (i * 173 + 41) % 1280, y = (i * 67) % 150;
    ctx.globalAlpha = 0.5 * (1 - y / 170); ctx.fillRect(x, y, 2, 2);
  }
  ctx.globalAlpha = 1;
  void time;
}
function drawSea(ctx, s, project) {
  const horizonY = VIEW.horizon + s.pitch * 8.5;
  const g = ctx.createLinearGradient(0, horizonY, 0, 720);
  g.addColorStop(0, '#d98d5f'); g.addColorStop(0.06, '#3d8fa3');
  g.addColorStop(0.3, COLOURS.seaLight); g.addColorStop(1, COLOURS.seaDeep);
  ctx.fillStyle = g;
  const roll = -s.bank * Math.PI / 180;
  const dir = { x: Math.cos(roll), y: Math.sin(roll) };
  const down = { x: -dir.y, y: dir.x };
  const c = { x: 640, y: horizonY };
  const p1 = { x: c.x - dir.x * 1150, y: c.y - dir.y * 1150 };
  const p2 = { x: c.x + dir.x * 1150, y: c.y + dir.y * 1150 };
  ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y);
  ctx.lineTo(p2.x + down.x * 850, p2.y + down.y * 850);
  ctx.lineTo(p1.x + down.x * 850, p1.y + down.y * 850);
  ctx.closePath(); ctx.fill();
  // Projected wave grid gives true speed sensation over the water.
  ctx.lineWidth = 1.4;
  const step = 700, baseX = Math.round(s.x / step) * step, baseY = Math.round(s.y / step) * step;
  for (let gx = -6; gx <= 6; gx++) for (let gy = -1; gy <= 12; gy++) {
    const wx = baseX + gx * step + ((gx * 31 + gy * 17) % 180);
    const wy = baseY + gy * step;
    const a = project(wx, wy, 0), b = project(wx + 150, wy + 26, 0);
    if (!a || !b || a.y > 730) continue;
    ctx.strokeStyle = `rgba(255,240,200,${clamp(0.34 - a.fwd / 26000, 0.04, 0.3)})`;
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
  }
}
function islandEllipse(ctx, centre, isl, shrink, fill, bank) {
  // Screen-space ellipse: a true projected polygon fills the whole frame
  // whenever the near shore passes beside the camera.
  const rx = isl.rx * centre.scale * shrink;
  const ry = Math.max(4, isl.ry * centre.scale * shrink * 0.23);
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.ellipse(centre.x, centre.y - ry * 0.18, rx, ry, -bank * Math.PI / 180, 0, 7);
  ctx.fill();
}
function drawIsland(ctx, isl, project, s) {
  const centre = project(isl.x, isl.y, 0);
  if (!centre || centre.fwd > 26000) return;
  islandEllipse(ctx, centre, isl, 1, COLOURS.sand, s.bank);
  islandEllipse(ctx, centre, isl, 0.93, isl.hue % 2 ? '#5da75e' : COLOURS.grass, s.bank);
  islandEllipse(ctx, centre, isl, 0.68, COLOURS.grassDark, s.bank);
  // Peak cone with a lit face and a shadow face.
  const peak = project(isl.x, isl.y, isl.peak);
  const left = project(isl.x - isl.rx * 0.42, isl.y - isl.ry * 0.1, isl.peak * 0.18);
  const right = project(isl.x + isl.rx * 0.42, isl.y - isl.ry * 0.1, isl.peak * 0.18);
  const front = project(isl.x, isl.y - isl.ry * 0.46, isl.peak * 0.1);
  if (peak && left && front) poly(ctx, [peak, left, front], isl.peak > 900 ? '#8a6a58' : '#3c7f4c');
  if (peak && right && front) poly(ctx, [peak, front, right], isl.peak > 900 ? '#6b5044' : '#2c633c');
  if (isl.peak > 900 && peak) { // volcano crater smoke
    ctx.fillStyle = 'rgba(240,235,230,.8)';
    for (let i = 0; i < 5; i++) {
      ctx.beginPath(); ctx.arc(peak.x + i * 13, peak.y - 12 - i * 15, 9 + i * 6, 0, 7); ctx.fill();
    }
  }
  if (centre.fwd < 15000) {
    for (const t of scatter(isl.hue + 3, isl.trees)) {
      const wx = isl.x + t.u * isl.rx, wy = isl.y + t.v * isl.ry;
      if (Math.abs(wx - RUNWAY.x) < 210 && Math.abs(wy - RUNWAY.y) < 950) continue;
      const p = project(wx, wy, isl.peak * 0.3);
      if (!p || p.y > 600) continue; const r = clamp(40 * p.scale * t.s, 1.5, 10);
      ctx.fillStyle = '#256b3e'; ctx.beginPath(); ctx.arc(p.x, p.y - r, r, 0, 7); ctx.fill();
      ctx.fillStyle = '#17452a'; ctx.fillRect(p.x - 1, p.y - r, 2, r);
    }
    for (const t of scatter(isl.hue + 21, isl.town)) {
      const wx = isl.x + t.u * isl.rx * 0.72, wy = isl.y - isl.ry * 0.34 + t.v * isl.ry * 0.3;
      if (Math.abs(wx - RUNWAY.x) < 260 && Math.abs(wy - RUNWAY.y) < 1000) continue;
      const p = project(wx, wy, 30);
      if (!p || p.y > 600) continue; const w = clamp(52 * p.scale, 2, 20), hgt = w * 0.72;
      ctx.fillStyle = '#fff1d4'; ctx.fillRect(p.x - w / 2, p.y - hgt, w, hgt);
      ctx.fillStyle = t.s > 1 ? COLOURS.coral : '#b84a39';
      ctx.beginPath(); ctx.moveTo(p.x - w * 0.62, p.y - hgt); ctx.lineTo(p.x, p.y - hgt * 1.65);
      ctx.lineTo(p.x + w * 0.62, p.y - hgt); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ffd76a'; ctx.fillRect(p.x - w * 0.18, p.y - hgt * 0.62, w * 0.3, hgt * 0.3);
    }
  }
  if (centre.fwd > 7200 && centre.fwd < 15000) {
    ctx.font = '700 15px system-ui'; ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(16,32,46,.55)';
    const labelY = Math.max(70, (peak ? peak.y : centre.y) - 26);
    ctx.fillText(isl.name.toUpperCase(), centre.x + 1, labelY + 1);
    ctx.fillStyle = '#fff3d6'; ctx.fillText(isl.name.toUpperCase(), centre.x, labelY);
  }
  void s;
}
function drawRunway(ctx, project, time) {
  const { x, y, length, width } = RUNWAY, hl = length / 2, hw = width / 2;
  const corners = [[x - hw, y - hl], [x + hw, y - hl], [x + hw, y + hl], [x - hw, y + hl]]
    .map(([px, py]) => project(px, py, 8));
  if (corners.some((p) => !p)) return;
  poly(ctx, corners, '#33414e');
  const inner = [[x - hw + 8, y - hl], [x + hw - 8, y - hl], [x + hw - 8, y + hl], [x - hw + 8, y + hl]]
    .map(([px, py]) => project(px, py, 9));
  poly(ctx, inner, '#435463');
  ctx.fillStyle = '#ffffff';
  for (let i = 0; i < 9; i++) { // centreline dashes
    const yy = y - hl + 130 + i * 155;
    const a = project(x - 4, yy, 10), b = project(x + 4, yy, 10);
    const c = project(x + 4, yy + 74, 10), d = project(x - 4, yy + 74, 10);
    if (a && b && c && d) poly(ctx, [a, b, c, d], '#f7f3df');
  }
  for (let i = -2; i <= 2; i++) { // threshold piano keys
    const a = project(x + i * 15 - 4, y - hl + 26, 10), b = project(x + i * 15 + 4, y - hl + 26, 10);
    const c = project(x + i * 15 + 4, y - hl + 120, 10), d = project(x + i * 15 - 4, y - hl + 120, 10);
    if (a && b && c && d) poly(ctx, [a, b, c, d], '#ffffff');
  }
  for (let i = 0; i <= 12; i++) { // edge lights, lit at dawn
    for (const side of [-1, 1]) {
      const p = project(x + side * (hw + 7), y - hl + i * (length / 12), 12);
      if (!p) continue;
      ctx.fillStyle = (Math.floor(time * 2) + i) % 2 ? '#ffd76a' : '#ffb43a';
      ctx.beginPath(); ctx.arc(p.x, p.y, clamp(9 * p.scale, 1.6, 6), 0, 7); ctx.fill();
    }
  }
  const near = project(x, y - hl - 260, 10);
  if (near && near.fwd > 1400 && near.fwd < 9000) {
    ctx.font = `900 ${clamp(90 * near.scale, 12, 25)}px system-ui`; ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(16,32,46,.6)'; ctx.fillText('HOME STRIP 36', near.x + 1, near.y + 1);
    ctx.fillStyle = '#fff3d6'; ctx.fillText('HOME STRIP 36', near.x, near.y);
  }
}
function drawRing(ctx, ring, project, active, time) {
  const pts = [];
  for (let i = 0; i <= 42; i++) {
    const a = i / 42 * Math.PI * 2;
    const p = project(ring.x + Math.cos(a) * ring.r, ring.y, ring.alt + Math.sin(a) * ring.r);
    if (p) pts.push(p);
  }
  if (pts.length < 12) return;
  const pulse = active ? 1 + Math.sin(time * 4) * 0.16 : 1;
  ctx.lineCap = 'round';
  for (const [w, style] of [[15 * pulse, 'rgba(255,140,40,.35)'], [8 * pulse, active ? '#ffb43a' : 'rgba(255,180,58,.45)'], [3, '#fff3d6']]) {
    ctx.beginPath(); ctx.moveTo(pts[0].x, pts[0].y);
    for (const p of pts.slice(1)) ctx.lineTo(p.x, p.y);
    ctx.strokeStyle = style; ctx.lineWidth = w; ctx.stroke();
  }
  const top = project(ring.x, ring.y, ring.alt + ring.r + 55);
  if (top && active) {
    ctx.font = '800 17px system-ui'; ctx.textAlign = 'center';
    ctx.fillStyle = '#10202e'; ctx.fillText(ring.label.toUpperCase(), top.x + 1, top.y + 1);
    ctx.fillStyle = '#ffe9b0'; ctx.fillText(ring.label.toUpperCase(), top.x, top.y);
  }
}
function drawClouds(ctx, s, project) {
  for (let i = 0; i < 26; i++) {
    const wx = ((i * 1733) % 13000) - 6500, wy = ((i * 2903) % 19000) - 1500;
    const p = project(wx, wy, 2400 + (i % 5) * 320);
    if (!p || p.fwd > 22000 || p.y < -80 || p.y > 520) continue;
    const w = clamp(520 * p.scale, 26, 340);
    ctx.fillStyle = 'rgba(255,226,205,.88)';
    for (const [ox, oy, r] of [[-0.34, 0.05, 0.3], [0, -0.08, 0.42], [0.36, 0.04, 0.32], [0.1, 0.1, 0.36]]) {
      ctx.beginPath(); ctx.ellipse(p.x + ox * w, p.y + oy * w, r * w, r * w * 0.42, 0, 0, 7); ctx.fill();
    }
    ctx.fillStyle = 'rgba(214,150,140,.35)';
    ctx.beginPath(); ctx.ellipse(p.x, p.y + w * 0.13, w * 0.5, w * 0.1, 0, 0, 7); ctx.fill();
  }
  void s;
}
function drawLighthouse(ctx, project, time) {
  const base = project(LIGHTHOUSE.x, LIGHTHOUSE.y, 260);
  const top = project(LIGHTHOUSE.x, LIGHTHOUSE.y, 620);
  if (!base || !top || base.fwd > 18000) return;
  const w = clamp(52 * base.scale, 3, 30);
  for (let i = 0; i < 4; i++) {
    const y0 = base.y + (top.y - base.y) * i / 4, y1 = base.y + (top.y - base.y) * (i + 1) / 4;
    ctx.fillStyle = i % 2 ? '#f4ead2' : '#d94f3d';
    ctx.fillRect(base.x - w / 2 + i, y1, w - i * 2, y0 - y1);
  }
  const beam = 0.5 + 0.5 * Math.sin(time * 1.6);
  ctx.fillStyle = `rgba(255,230,140,${0.25 + beam * 0.4})`;
  ctx.beginPath(); ctx.moveTo(top.x, top.y);
  ctx.lineTo(top.x + 190 + beam * 90, top.y - 26); ctx.lineTo(top.x + 190 + beam * 90, top.y + 30);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffe98a'; ctx.beginPath(); ctx.arc(top.x, top.y, Math.max(3, w * 0.34), 0, 7); ctx.fill();
}
export function drawScene(ctx, s, time) {
  drawSky(ctx, s, time);
  const project = makeProjector(s);
  drawSea(ctx, s, project);
  const sorted = [...ISLANDS].sort((a, b) =>
    Math.hypot(b.x - s.x, b.y - s.y) - Math.hypot(a.x - s.x, a.y - s.y));
  for (const isl of sorted) drawIsland(ctx, isl, project, s);
  drawRunway(ctx, project, time);
  drawLighthouse(ctx, project, time);
  const activeRing = MISSIONS[s.mission]?.index ?? -1;
  RINGS.forEach((ring, i) => drawRing(ctx, ring, project, i === activeRing, time));
  drawClouds(ctx, s, project);
  // Gulls wheeling near the coast.
  ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
  for (let i = 0; i < 7; i++) {
    const gx = 180 + i * 155 + Math.sin(time * 0.7 + i * 2) * 26;
    const gy = 150 + (i % 3) * 44 + Math.cos(time * 0.9 + i) * 10;
    const flap = Math.sin(time * 6 + i * 1.7) * 6;
    ctx.beginPath(); ctx.moveTo(gx - 13, gy + flap); ctx.quadraticCurveTo(gx - 4, gy - 6, gx, gy);
    ctx.quadraticCurveTo(gx + 4, gy - 6, gx + 13, gy + flap); ctx.stroke();
  }
  return project;
}
