// Flight model, mission logic, fuel and damage — the sortie as decisions.
import { PLANE, clamp, wrapDeg, angleDiff } from './config.js';
import { MISSIONS, RINGS, RUNWAY, groundHeightFt, onRunway } from './world.js';

export function newSortie() {
  return {
    x: 0, y: 0, alt: 900, heading: 0, pitch: 2, bank: 0,
    speed: 112, throttle: 0.62, fuel: 100, damage: 0,
    gear: false, flaps: false, mission: 0, score: 0, time: 0,
    state: 'ready', message: 'Dawn mail run — six legs, one strip of coral',
    messageT: 5, wind: 6, ringsHit: 0, landed: false, stall: false,
    sinkFpm: 0, touchdown: null,
  };
}
export function objectivePoint(s) {
  const m = MISSIONS[s.mission];
  if (!m) return { x: RUNWAY.x, y: RUNWAY.y, alt: 0, label: 'Sortie complete' };
  if (m.kind === 'ring') { const r = RINGS[m.index]; return { x: r.x, y: r.y, alt: r.alt, label: r.label }; }
  if (m.kind === 'climb') { const r = RINGS[2]; return { x: r.x, y: r.y, alt: m.alt, label: 'Climb gate' }; }
  return { x: RUNWAY.x, y: RUNWAY.y - 500, alt: 0, label: RUNWAY.name };
}
function complete(s, points, note) {
  s.score += points; s.message = note; s.messageT = 4.5; s.mission++;
  if (s.mission >= MISSIONS.length) { s.state = 'done'; s.message = 'Mail delivered — the archipelago wakes up fed'; }
}
export function stepFlight(s, input, dt) {
  if (s.state !== 'flying') return;
  s.time += dt; s.messageT = Math.max(0, s.messageT - dt);
  s.wind = 6 + Math.sin(s.time * 0.23) * 5 + Math.sin(s.time * 0.71) * 2;
  // Controls answer at every speed, but authority fades near the stall.
  const authority = clamp((s.speed - 38) / 55, 0.25, 1);
  const bankTarget = input.bank * PLANE.maxBankDeg;
  const pitchTarget = input.pitch * PLANE.maxPitchDeg;
  s.bank += (bankTarget - s.bank) * Math.min(1, dt * 3.2) * authority + s.wind * dt * 0.12;
  s.bank = clamp(s.bank, -70, 70);
  s.pitch += (pitchTarget - s.pitch) * Math.min(1, dt * 2.6) * authority;
  if (input.throttleUp) s.throttle = clamp(s.throttle + dt * 0.45, 0, 1);
  if (input.throttleDown) s.throttle = clamp(s.throttle - dt * 0.45, 0, 1);
  s.stall = s.speed < PLANE.stallKnots && s.alt > groundHeightFt(s.x, s.y) + 40;
  if (s.stall) { s.pitch -= dt * 14; s.message = 'STALL — nose down, add throttle'; s.messageT = 0.4; }
  // Energy: throttle adds, climb and drag (gear/flaps/bank) take away.
  const drag = 6 + Math.max(0, s.speed - 90) * 0.06
    + (s.gear ? 3.4 : 0) + (s.flaps ? 2.6 : 0) + Math.abs(s.bank) * 0.055;
  const accel = s.throttle * 14 - drag - Math.sin(s.pitch * Math.PI / 180) * 30;
  s.speed = clamp(s.speed + accel * dt, 24, PLANE.maxKnots);
  const turnRate = Math.tan(s.bank * Math.PI / 180) * 1091 / Math.max(55, s.speed);
  s.heading = wrapDeg(s.heading + turnRate * dt + s.wind * dt * 0.015);
  const vsFpm = Math.sin(s.pitch * Math.PI / 180) * s.speed * 101.3 - (s.stall ? 900 : 0);
  s.sinkFpm = vsFpm;
  s.alt = clamp(s.alt + vsFpm * dt / 60, 0, PLANE.serviceCeilingFt);
  const ms = s.speed * 0.5144, h = s.heading * Math.PI / 180;
  s.x += Math.sin(h) * ms * dt + s.wind * 0.08 * dt;
  s.y += Math.cos(h) * ms * dt;
  s.fuel = Math.max(0, s.fuel - dt * (0.03 + s.throttle * 0.11));
  if (s.fuel <= 0) { s.throttle = 0; s.message = 'Tanks dry — glide for the strip'; s.messageT = 1; }
  checkObjective(s); checkGround(s);
}
function checkObjective(s) {
  const m = MISSIONS[s.mission]; if (!m) return;
  if (m.kind === 'ring') {
    const r = RINGS[m.index];
    const d = Math.hypot(s.x - r.x, s.y - r.y);
    if (d < 190 && Math.abs(s.alt - r.alt) < r.r) {
      s.ringsHit++; complete(s, 300, `${r.label} threaded  +300`);
    } else if (s.y > r.y + 700 && d > 500) {
      s.message = 'Ring missed — circle back, it still counts'; s.messageT = 2;
    }
  } else if (m.kind === 'climb' && s.alt >= m.alt) {
    complete(s, 200, 'Volcano shoulder reached  +200');
  }
}
function checkGround(s) {
  const ground = groundHeightFt(s.x, s.y);
  if (s.alt > ground + 6) return;
  const m = MISSIONS[s.mission];
  const gentle = s.sinkFpm > -650, slow = s.speed < 88;
  const aligned = Math.abs(angleDiff(s.heading, RUNWAY.heading)) < 24;
  if (onRunway(s.x, s.y) && s.gear && gentle && slow && aligned) {
    s.alt = ground; s.touchdown = { speed: Math.round(s.speed), sink: Math.round(-s.sinkFpm) };
    if (m && m.kind === 'land') complete(s, 600, `Touchdown ${s.touchdown.speed} kt — mail delivered  +600`);
    else { s.message = 'Smooth landing — take off again for the mail'; s.messageT = 4; }
    s.state = s.mission >= MISSIONS.length ? 'done' : 'landed';
    return;
  }
  const hard = s.sinkFpm < -1100 || s.speed > 125 || Math.abs(s.bank) > 34;
  s.damage = clamp(s.damage + (hard ? 55 : 24), 0, 100);
  s.alt = ground + 90; s.pitch = 9; s.speed = Math.max(72, s.speed * 0.72);
  s.message = onRunway(s.x, s.y) && !s.gear ? 'Belly scrape! Gear down with G'
    : ground > 20 ? 'Clipped the hillside — damage taken' : 'Bounced off the sea — damage taken';
  s.messageT = 4;
  if (s.damage >= 100) { s.state = 'crashed'; s.message = 'Airframe written off — press R to fly again'; }
}
export function grade(s) {
  const fuelBonus = Math.round(s.fuel * 4), hullBonus = Math.round((100 - s.damage) * 3);
  return { fuelBonus, hullBonus, total: s.score + fuelBonus + hullBonus };
}
