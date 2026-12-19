// Dawn Archipelago Courier — shared constants for the flight model and view.
export const VIEW = { width: 1280, height: 720, focal: 760, horizon: 318 };
export const PLANE = {
  stallKnots: 52, cruiseKnots: 118, maxKnots: 168,
  maxBankDeg: 58, maxPitchDeg: 26, serviceCeilingFt: 6500,
};
export const COLOURS = {
  ink: '#10202e', cream: '#fff3d6', amber: '#ffb43a', coral: '#ff6b4a',
  teal: '#0e7c86', seaDeep: '#075e7a', seaLight: '#1593a8',
  sand: '#f2d492', grass: '#4d9b57', grassDark: '#2f7048', rock: '#7a6a5f',
};
export const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const wrapDeg = (d) => ((d % 360) + 360) % 360;
export const angleDiff = (a, b) => ((a - b + 540) % 360) - 180;
export const fmt = (n, pad = 3) => String(Math.round(n)).padStart(pad, '0');
