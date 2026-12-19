// The courier plane itself: a built-looking twin-float mailplane in chase
// view, plus the cockpit frame used by the C camera.
import { clamp } from './config.js';

function wing(ctx, side, bank) {
  const flex = Math.sin(bank * Math.PI / 180) * side * 14;
  const g = ctx.createLinearGradient(0, -30, 0, 46);
  g.addColorStop(0, '#f7e8c4'); g.addColorStop(0.55, '#e8cf9c'); g.addColorStop(1, '#c8a76a');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(side * 26, -16);
  ctx.quadraticCurveTo(side * 240, -44 - flex, side * 392, -18 - flex * 1.6);
  ctx.quadraticCurveTo(side * 408, 2 - flex * 1.6, side * 384, 16 - flex * 1.5);
  ctx.quadraticCurveTo(side * 220, 30, side * 30, 34);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(90,64,32,.45)'; ctx.lineWidth = 2; ctx.stroke();
  // Coral tip and aileron hinge line.
  ctx.fillStyle = '#ff6b4a';
  ctx.beginPath();
  ctx.moveTo(side * 330, -30 - flex * 1.45); ctx.lineTo(side * 392, -18 - flex * 1.6);
  ctx.lineTo(side * 384, 16 - flex * 1.5); ctx.lineTo(side * 330, 12 - flex * 1.3);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(90,64,32,.55)'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(side * 150, 18); ctx.quadraticCurveTo(side * 270, 6 - flex, side * 378, 2 - flex * 1.5); ctx.stroke();
  ctx.fillStyle = 'rgba(16,32,46,.78)'; ctx.font = '900 25px system-ui'; ctx.textAlign = 'center';
  ctx.save(); ctx.translate(side * 238, -2 - flex); ctx.rotate(side * -0.045);
  ctx.fillText(side < 0 ? 'KALA' : 'MAIL 7', 0, 0); ctx.restore();
}
export function drawAircraft(ctx, s, time, cockpit) {
  if (cockpit) return drawCockpit(ctx, s, time);
  const bob = Math.sin(time * 2.1) * 4;
  ctx.save();
  ctx.translate(640, 428 + bob - s.pitch * 1.6);
  ctx.scale(0.94, 0.94);
  ctx.rotate(s.bank * Math.PI / 180 * 0.82);
  // Propeller blur disc ahead of the nose.
  ctx.fillStyle = 'rgba(240,240,230,.20)';
  ctx.beginPath(); ctx.ellipse(0, -92, 96, 104, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(0, -92, 96, 104, 0, time * 9, time * 9 + 4.2); ctx.stroke();
  wing(ctx, -1, s.bank); wing(ctx, 1, s.bank);
  // Struts to the floats.
  ctx.strokeStyle = '#5d4a33'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  for (const side of [-1, 1]) {
    ctx.beginPath(); ctx.moveTo(side * 34, 44); ctx.lineTo(side * 118, 118); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(side * 120, 6); ctx.lineTo(side * 118, 118); ctx.stroke();
  }
  // Fuselage, tapering away from the camera to the engine cowling.
  const body = ctx.createLinearGradient(-58, 0, 58, 0);
  body.addColorStop(0, '#0b5f6b'); body.addColorStop(0.34, '#1593a8');
  body.addColorStop(0.52, '#7fd1d8'); body.addColorStop(0.72, '#0e7c86'); body.addColorStop(1, '#084a55');
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.moveTo(-34, -118); ctx.quadraticCurveTo(0, -136, 34, -118);
  ctx.quadraticCurveTo(56, -40, 48, 52); ctx.quadraticCurveTo(40, 122, 0, 138);
  ctx.quadraticCurveTo(-40, 122, -48, 52); ctx.quadraticCurveTo(-56, -40, -34, -118);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(6,40,48,.6)'; ctx.lineWidth = 2.5; ctx.stroke();
  // Cream cheatline and coral mail stripe.
  ctx.fillStyle = '#fff3d6'; ctx.fillRect(-47, 34, 94, 13);
  ctx.fillStyle = '#ff6b4a'; ctx.fillRect(-46, 50, 92, 9);
  // Canopy glass with dawn reflection and the pilot's silhouette.
  const glass = ctx.createLinearGradient(-36, -112, 36, -30);
  glass.addColorStop(0, '#bfe9f2'); glass.addColorStop(0.45, '#3d7d99'); glass.addColorStop(1, '#173d52');
  ctx.fillStyle = glass;
  ctx.beginPath(); ctx.ellipse(0, -70, 35, 46, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = '#0a3542'; ctx.lineWidth = 4; ctx.stroke();
  ctx.fillStyle = 'rgba(20,28,36,.85)';
  ctx.beginPath(); ctx.arc(0, -62, 15, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.ellipse(0, -34, 20, 13, 0, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.75)';
  ctx.beginPath(); ctx.ellipse(-15, -92, 9, 24, 0.5, 0, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(10,53,66,.8)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(0, -114); ctx.lineTo(0, -28); ctx.stroke();
  // Tailplane and fin with the courier sun badge.
  ctx.fillStyle = '#e8cf9c';
  ctx.beginPath(); ctx.moveTo(-128, 116); ctx.quadraticCurveTo(0, 96, 128, 116);
  ctx.lineTo(112, 140); ctx.quadraticCurveTo(0, 126, -112, 140); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(90,64,32,.5)'; ctx.lineWidth = 2; ctx.stroke();
  const fin = ctx.createLinearGradient(0, 30, 0, 140);
  fin.addColorStop(0, '#ff8a5c'); fin.addColorStop(1, '#e84f35');
  ctx.fillStyle = fin;
  ctx.beginPath(); ctx.moveTo(-7, 138); ctx.quadraticCurveTo(-10, 62, 4, 34);
  ctx.quadraticCurveTo(26, 58, 22, 138); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#fff3d6'; ctx.beginPath(); ctx.arc(7, 88, 13, 0, 7); ctx.fill();
  ctx.strokeStyle = '#fff3d6'; ctx.lineWidth = 3;
  for (let i = 0; i < 8; i++) {
    const a = i / 8 * Math.PI * 2;
    ctx.beginPath(); ctx.moveTo(7 + Math.cos(a) * 16, 88 + Math.sin(a) * 16);
    ctx.lineTo(7 + Math.cos(a) * 22, 88 + Math.sin(a) * 22); ctx.stroke();
  }
  // Twin floats; wheels fold out of them when the gear is down.
  for (const side of [-1, 1]) {
    const fg = ctx.createLinearGradient(0, 104, 0, 168);
    fg.addColorStop(0, '#f2d492'); fg.addColorStop(1, '#b98d4e');
    ctx.fillStyle = fg;
    ctx.beginPath(); ctx.ellipse(side * 118, 140, 30, 34, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(90,64,32,.55)'; ctx.lineWidth = 2.4; ctx.stroke();
    ctx.fillStyle = '#0e7c86'; ctx.fillRect(side * 118 - 29, 126, 58, 10);
    if (s.gear) {
      ctx.fillStyle = '#1c2733'; ctx.beginPath(); ctx.arc(side * 118, 182, 17, 0, 7); ctx.fill();
      ctx.fillStyle = '#cfd8de'; ctx.beginPath(); ctx.arc(side * 118, 182, 7, 0, 7); ctx.fill();
      ctx.strokeStyle = '#5d4a33'; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(side * 118, 158); ctx.lineTo(side * 118, 176); ctx.stroke();
    }
  }
  if (s.flaps) { // flap surfaces droop behind the wing roots
    ctx.fillStyle = '#c8a76a';
    for (const side of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(side * 44, 34); ctx.lineTo(side * 168, 26);
      ctx.lineTo(side * 168, 52); ctx.lineTo(side * 44, 62); ctx.closePath(); ctx.fill();
    }
  }
  // Navigation lights: red port, green starboard, white tail strobe.
  const blink = Math.sin(time * 5.2) > 0.55;
  for (const [x, y, c] of [[-398, -4, '#ff4444'], [398, -4, '#38e07a']]) {
    ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, 6, 0, 7); ctx.fill();
    ctx.fillStyle = c + '55'; ctx.beginPath(); ctx.arc(x, y, 15, 0, 7); ctx.fill();
  }
  if (blink) { ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(0, 140, 6, 0, 7); ctx.fill(); }
  if (s.gear) { // landing light beam toward the strip
    const beam = ctx.createLinearGradient(0, -110, 0, -330);
    beam.addColorStop(0, 'rgba(255,240,180,.5)'); beam.addColorStop(1, 'rgba(255,240,180,0)');
    ctx.fillStyle = beam;
    ctx.beginPath(); ctx.moveTo(-16, -112); ctx.lineTo(16, -112);
    ctx.lineTo(120, -340); ctx.lineTo(-120, -340); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}
function drawCockpit(ctx, s, time) {
  // Nose and propeller ahead, canopy pillars, then the lit panel (HUD draws gauges).
  ctx.save(); ctx.translate(640, 360); ctx.rotate(s.bank * Math.PI / 180 * 0.35);
  ctx.fillStyle = 'rgba(240,240,230,.16)';
  ctx.beginPath(); ctx.ellipse(0, 96, 150, 158, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,.4)'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.ellipse(0, 96, 150, 158, 0, time * 9, time * 9 + 4.4); ctx.stroke();
  const nose = ctx.createLinearGradient(-90, 0, 90, 0);
  nose.addColorStop(0, '#0b5f6b'); nose.addColorStop(0.5, '#35a7b5'); nose.addColorStop(1, '#084a55');
  ctx.fillStyle = nose;
  ctx.beginPath(); ctx.moveTo(-88, 360); ctx.quadraticCurveTo(-70, 150, -30, 108);
  ctx.quadraticCurveTo(0, 92, 30, 108); ctx.quadraticCurveTo(70, 150, 88, 360);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ff6b4a'; ctx.fillRect(-84, 300, 168, 16);
  ctx.restore();
  // Canopy frame.
  ctx.strokeStyle = '#12262f'; ctx.lineWidth = 26; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(28, 720); ctx.quadraticCurveTo(70, 300, 240, 46); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(1252, 720); ctx.quadraticCurveTo(1210, 300, 1040, 46); ctx.stroke();
  ctx.lineWidth = 18;
  ctx.beginPath(); ctx.moveTo(240, 46); ctx.quadraticCurveTo(640, -28, 1040, 46); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,.10)';
  ctx.beginPath(); ctx.moveTo(120, 700); ctx.lineTo(330, 60); ctx.lineTo(430, 60); ctx.lineTo(300, 700); ctx.closePath(); ctx.fill();
  void clamp;
}
