// Dawn Archipelago Courier — game loop, cameras and sortie control.
import { VIEW } from './config.js';
import { newSortie, stepFlight } from './flight.js';
import { drawScene } from './render.js';
import { drawAircraft } from './aircraft.js';
import { drawHud, drawOverlay } from './hud.js';
import { makeInput } from './input.js';
import { makeAudio } from './audio.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
canvas.width = VIEW.width; canvas.height = VIEW.height;
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
let sortie = newSortie();
let cockpit = false, paused = false, lastMission = 0;
const audio = makeAudio();
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
if (shot) {
  const cam = applyShot(sortie, shot);
  if (cam !== null) cockpit = cam;
}
function announce(text) { status.textContent = text; }
function restart() {
  sortie = newSortie(); sortie.state = 'flying'; lastMission = 0;
  announce('Sortie started. Thread Kala Gate.');
}
const input = makeInput(canvas, (code) => {
  audio.start();
  if (code === 'Enter' || code === 'Pointer') {
    if (sortie.state === 'ready') { sortie.state = 'flying'; announce('Airborne.'); }
    else if (sortie.state !== 'flying') restart();
  }
  if (code === 'KeyR') restart();
  if (code === 'KeyC') { cockpit = !cockpit; announce(cockpit ? 'Cockpit camera' : 'Chase camera'); }
  if (code === 'KeyG' && sortie.state === 'flying') {
    sortie.gear = !sortie.gear; announce(sortie.gear ? 'Gear down' : 'Gear up');
  }
  if (code === 'KeyF' && sortie.state === 'flying') {
    sortie.flaps = !sortie.flaps; announce(sortie.flaps ? 'Flaps down' : 'Flaps up');
  }
  if (code === 'KeyP') paused = !paused;
  if (code === 'KeyM') announce(audio.toggleMute() ? 'Sound off' : 'Sound on');
});
let last = performance.now(), clock = shot ? 12.4 : 0;
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (!shot && !paused) {
    clock += dt;
    if (sortie.state === 'flying') stepFlight(sortie, input.read(), dt);
    if (sortie.mission !== lastMission) { lastMission = sortie.mission; audio.chime(true); }
    audio.engine(sortie.throttle, sortie.speed, sortie.state === 'flying');
  }
  drawScene(ctx, sortie, clock);
  drawAircraft(ctx, sortie, clock, cockpit);
  drawHud(ctx, sortie, clock, cockpit);
  drawOverlay(ctx, sortie);
  if (paused && !shot) {
    ctx.fillStyle = 'rgba(10,24,36,.55)'; ctx.fillRect(0, 0, 1280, 720);
    ctx.fillStyle = '#fff3d6'; ctx.font = '900 42px system-ui'; ctx.textAlign = 'center';
    ctx.fillText('PAUSED — P to resume', 640, 370);
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
