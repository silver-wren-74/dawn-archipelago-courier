// Lit instrument panel, mission card, chart and overlays.
import { COLOURS, clamp, fmt, angleDiff, wrapDeg } from './config.js';
import { ISLANDS, RUNWAY, RINGS, MISSIONS } from './world.js';
import { objectivePoint, grade } from './flight.js';

function card(ctx, x, y, w, h, alpha = 0.82) {
  ctx.fillStyle = `rgba(13,30,42,${alpha})`;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 14); ctx.fill();
  ctx.strokeStyle = 'rgba(255,243,214,.35)'; ctx.lineWidth = 1.6; ctx.stroke();
}
function gauge(ctx, cx, cy, r, label, valueText, frac, ticks) {
  const g = ctx.createRadialGradient(cx, cy - r * 0.3, 4, cx, cy, r);
  g.addColorStop(0, '#fdf6df'); g.addColorStop(0.8, '#e9d9ae'); g.addColorStop(1, '#b89b62');
  ctx.fillStyle = '#0a1a26'; ctx.beginPath(); ctx.arc(cx, cy, r + 5, 0, 7); ctx.fill();
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.fill();
  ctx.strokeStyle = '#5d4a33'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#24313d'; ctx.font = `800 ${Math.round(r * 0.24)}px system-ui`; ctx.textAlign = 'center';
  for (let i = 0; i <= ticks; i++) {
    const a = Math.PI * 0.75 + i / ticks * Math.PI * 1.5;
    const x1 = cx + Math.cos(a) * r * 0.78, y1 = cy + Math.sin(a) * r * 0.78;
    const x2 = cx + Math.cos(a) * r * 0.92, y2 = cy + Math.sin(a) * r * 0.92;
    ctx.strokeStyle = '#24313d'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
  }
  const a = Math.PI * 0.75 + clamp(frac, 0, 1) * Math.PI * 1.5;
  ctx.strokeStyle = '#d94f3d'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a) * r * 0.8, cy + Math.sin(a) * r * 0.8); ctx.stroke();
  ctx.fillStyle = '#24313d'; ctx.beginPath(); ctx.arc(cx, cy, 5, 0, 7); ctx.fill();
  ctx.font = `900 ${Math.round(r * 0.3)}px system-ui`; ctx.fillText(valueText, cx, cy + r * 0.52);
  ctx.font = `700 ${Math.round(r * 0.2)}px system-ui`; ctx.fillStyle = '#6b5636';
  ctx.fillText(label, cx, cy + r * 0.78);
}
function attitude(ctx, cx, cy, r, s) {
  ctx.save();
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.clip();
  ctx.translate(cx, cy); ctx.rotate(-s.bank * Math.PI / 180);
  const pitchPx = s.pitch * 1.7;
  ctx.fillStyle = '#4a90c2'; ctx.fillRect(-r * 1.5, -r * 1.5 + pitchPx, r * 3, r * 1.5);
  ctx.fillStyle = '#8a6a44'; ctx.fillRect(-r * 1.5, pitchPx, r * 3, r * 1.5);
  ctx.fillStyle = '#fff3d6'; ctx.fillRect(-r * 1.5, pitchPx - 2, r * 3, 4);
  ctx.restore();
  ctx.strokeStyle = '#0a1a26'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.stroke();
  ctx.strokeStyle = '#ffb43a'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(cx - r * 0.62, cy); ctx.lineTo(cx - r * 0.18, cy);
  ctx.lineTo(cx, cy + 8); ctx.lineTo(cx + r * 0.18, cy); ctx.lineTo(cx + r * 0.62, cy); ctx.stroke();
  ctx.fillStyle = '#fff3d6'; ctx.font = '700 12px system-ui'; ctx.textAlign = 'center';
  ctx.fillText('ATTITUDE', cx, cy + r + 17);
}
function chart(ctx, s) {
  const x = 1064, y = 86, w = 192, h = 196;
  card(ctx, x, y, w, h, 0.78);
  ctx.fillStyle = '#0d3d52'; ctx.beginPath(); ctx.roundRect(x + 8, y + 30, w - 16, h - 40, 9); ctx.fill();
  ctx.fillStyle = '#fff3d6'; ctx.font = '800 14px system-ui'; ctx.textAlign = 'left';
  ctx.fillText('ISLAND CHART', x + 12, y + 21);
  const mx = (wx) => x + 14 + (wx + 6500) / 13000 * (w - 28);
  const my = (wy) => y + h - 14 - (wy + 2000) / 19000 * (h - 52);
  for (const isl of ISLANDS) {
    ctx.fillStyle = '#5da75e';
    ctx.beginPath(); ctx.ellipse(mx(isl.x), my(isl.y), isl.rx / 13000 * (w - 28), isl.ry / 19000 * (h - 52), 0, 0, 7); ctx.fill();
  }
  ctx.fillStyle = '#fff'; ctx.fillRect(mx(RUNWAY.x) - 2, my(RUNWAY.y) - 8, 4, 16);
  RINGS.forEach((r, i) => {
    ctx.strokeStyle = i === s.mission ? '#ffb43a' : 'rgba(255,180,58,.45)'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(mx(r.x), my(r.y), 5, 0, 7); ctx.stroke();
  });
  ctx.save(); ctx.translate(mx(s.x), my(s.y)); ctx.rotate(s.heading * Math.PI / 180);
  ctx.fillStyle = '#ff6b4a';
  ctx.beginPath(); ctx.moveTo(0, -9); ctx.lineTo(6, 7); ctx.lineTo(0, 3); ctx.lineTo(-6, 7); ctx.closePath(); ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#fff3d6'; ctx.font = '800 12px system-ui'; ctx.fillText('N ↑', x + w - 38, y + 21);
}
export function drawHud(ctx, s, time, cockpit) {
  // Top strip: the three numbers the brief asks for, large.
  card(ctx, 348, 14, 600, 62, 0.8);
  ctx.textAlign = 'center';
  const items = [
    ['ALTITUDE', `${fmt(s.alt, 4)} FT`], ['AIRSPEED', `${fmt(s.speed)} KT`],
    ['HEADING', `${fmt(wrapDeg(s.heading))}°`], ['SCORE', `${s.score}`],
  ];
  items.forEach(([label, value], i) => {
    const cx = 426 + i * 150;
    ctx.fillStyle = '#ffc978'; ctx.font = '800 13px system-ui'; ctx.fillText(label, cx, 36);
    ctx.fillStyle = '#ffffff'; ctx.font = '900 27px system-ui'; ctx.fillText(value, cx, 66);
  });
  // Mission card.
  card(ctx, 18, 14, 318, 118, 0.82);
  ctx.textAlign = 'left'; ctx.fillStyle = '#ffb43a'; ctx.font = '900 15px system-ui';
  ctx.fillText(`DAWN MAIL RUN · LEG ${Math.min(s.mission + 1, 6)}/6`, 34, 40);
  const m = MISSIONS[s.mission];
  ctx.fillStyle = '#ffffff'; ctx.font = '900 21px system-ui';
  ctx.fillText(m ? m.title : 'Sortie complete', 34, 68);
  ctx.fillStyle = '#d7e6ec'; ctx.font = '600 14.5px system-ui';
  ctx.fillText(m ? m.detail : 'Press R to fly the dawn run again', 34, 92);
  const obj = objectivePoint(s);
  const dist = Math.hypot(obj.x - s.x, obj.y - s.y);
  const bearing = wrapDeg(Math.atan2(obj.x - s.x, obj.y - s.y) * 180 / Math.PI);
  ctx.fillStyle = '#ffe9b0'; ctx.font = '800 15px system-ui';
  ctx.fillText(`${obj.label} · ${(dist / 1000).toFixed(1)} km · brg ${fmt(bearing)}°`, 34, 116);
  chart(ctx, s);
  // Objective arrow at screen centre-top.
  const rel = angleDiff(bearing, s.heading);
  ctx.save(); ctx.translate(640, 108); ctx.rotate(rel * Math.PI / 180);
  ctx.fillStyle = '#ffb43a';
  ctx.beginPath(); ctx.moveTo(0, -17); ctx.lineTo(11, 10); ctx.lineTo(0, 4); ctx.lineTo(-11, 10); ctx.closePath(); ctx.fill();
  ctx.restore();
  if (s.messageT > 0 && s.state === 'flying') {
    ctx.font = '900 24px system-ui'; ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(13,30,42,.72)';
    const w = ctx.measureText(s.message).width + 44;
    ctx.beginPath(); ctx.roundRect(640 - w / 2, 140, w, 42, 12); ctx.fill();
    ctx.fillStyle = s.stall ? '#ff8a7a' : '#ffe9b0'; ctx.fillText(s.message, 640, 169);
  }
  // Instrument panel.
  const panelY = cockpit ? 548 : 590;
  const g = ctx.createLinearGradient(0, panelY, 0, 720);
  g.addColorStop(0, '#24313d'); g.addColorStop(0.12, '#16242f'); g.addColorStop(1, '#0a161f');
  ctx.fillStyle = g; ctx.fillRect(0, panelY, 1280, 720 - panelY);
  ctx.fillStyle = '#ffb43a'; ctx.fillRect(0, panelY, 1280, 3);
  const cy = panelY + (cockpit ? 82 : 64), r = cockpit ? 56 : 46;
  gauge(ctx, 120, cy, r, 'KT', fmt(s.speed), s.speed / 180, 9);
  attitude(ctx, 268, cy, r, s);
  gauge(ctx, 416, cy, r, 'FT', fmt(s.alt, 4), (s.alt % 1000) / 1000, 10);
  gauge(ctx, 564, cy, r, 'HDG', `${fmt(wrapDeg(s.heading))}°`, wrapDeg(s.heading) / 360, 12);
  gauge(ctx, 712, cy, r, 'FUEL', `${Math.round(s.fuel)}%`, s.fuel / 100, 5);
  gauge(ctx, 860, cy, r, 'V/S FPM', `${s.sinkFpm >= 0 ? '+' : ''}${Math.round(s.sinkFpm / 100) * 100}`, 0.5 + s.sinkFpm / 4000, 8);
  // Throttle quadrant, gear/flap lamps, wind and hull.
  ctx.fillStyle = '#0a1a26'; ctx.beginPath(); ctx.roundRect(950, panelY + 18, 150, cockpit ? 132 : 96, 12); ctx.fill();
  ctx.fillStyle = '#ffc978'; ctx.font = '800 13px system-ui'; ctx.textAlign = 'left';
  ctx.fillText('THROTTLE  W/S', 966, panelY + 40);
  ctx.fillStyle = '#33414e'; ctx.fillRect(966, panelY + 50, 118, 16);
  ctx.fillStyle = '#ffb43a'; ctx.fillRect(966, panelY + 50, 118 * s.throttle, 16);
  ctx.fillStyle = '#ffffff'; ctx.font = '900 19px system-ui';
  ctx.fillText(`${Math.round(s.throttle * 100)}%`, 966, panelY + 92);
  const lamps = [['GEAR G', s.gear], ['FLAPS F', s.flaps], ['STALL', s.stall]];
  lamps.forEach(([label, on], i) => {
    const lx = 1128, ly = panelY + 34 + i * 34;
    ctx.fillStyle = on ? (label === 'STALL' ? '#ff4444' : '#38e07a') : '#33414e';
    ctx.beginPath(); ctx.arc(lx, ly - 5, 9, 0, 7); ctx.fill();
    if (on) { ctx.fillStyle = 'rgba(255,255,255,.25)'; ctx.beginPath(); ctx.arc(lx, ly - 5, 16, 0, 7); ctx.fill(); }
    ctx.fillStyle = '#fff3d6'; ctx.font = '800 15px system-ui'; ctx.fillText(label, lx + 20, ly);
  });
  ctx.fillStyle = '#d7e6ec'; ctx.font = '700 14px system-ui';
  ctx.fillText(`Wind ${Math.round(Math.abs(s.wind))} kt ${s.wind >= 0 ? '→' : '←'} · Hull ${100 - s.damage}%`, 950, panelY + (cockpit ? 150 : 112));
  void time;
}
export function drawOverlay(ctx, s) {
  if (s.state === 'flying') return;
  ctx.fillStyle = 'rgba(10,24,36,.52)'; ctx.fillRect(0, 0, 1280, 720);
  card(ctx, 330, 150, 620, 330, 0.92);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffb43a'; ctx.font = '900 20px system-ui';
  ctx.fillText('DAWN ARCHIPELAGO COURIER', 640, 205);
  ctx.fillStyle = '#ffffff'; ctx.font = '900 44px system-ui';
  const title = s.state === 'ready' ? 'The dawn mail run'
    : s.state === 'done' ? 'Mail delivered!'
    : s.state === 'landed' ? 'Down safe on the coral' : 'Sortie ended';
  ctx.fillText(title, 640, 258);
  ctx.font = '600 19px system-ui'; ctx.fillStyle = '#d7e6ec';
  const lines = s.state === 'ready'
    ? ['Thread 4 amber rings over named islands, climb the volcano,',
       'then land on Home Strip 36 — fuel, wind and hull all count.',
       '', 'Arrows / mouse steer · W/S throttle · G gear · F flaps · C camera']
    : [s.message, `Rings threaded ${s.ringsHit}/4 · time ${Math.floor(s.time / 60)}:${fmt(s.time % 60, 2)}`,
       s.touchdown ? `Touchdown ${s.touchdown.speed} kt, sink ${s.touchdown.sink} fpm` : '',
       `Score ${s.score} + fuel ${grade(s).fuelBonus} + hull ${grade(s).hullBonus} = ${grade(s).total}`];
  lines.forEach((line, i) => ctx.fillText(line, 640, 302 + i * 30));
  ctx.fillStyle = '#ffb43a'; ctx.beginPath(); ctx.roundRect(490, 408, 300, 50, 14); ctx.fill();
  ctx.fillStyle = '#10202e'; ctx.font = '900 22px system-ui';
  ctx.fillText(s.state === 'ready' ? 'ENTER — TAKE OFF' : 'R — FLY AGAIN', 640, 441);
}
