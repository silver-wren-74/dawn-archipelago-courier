// The archipelago: named islands, one runway, courier rings and landmarks.
// World units are metres east (x) and north (y); altitude is kept in feet.
export const ISLANDS = [
  { name: 'Kala Cay', x: 0, y: 2600, rx: 1500, ry: 1050, peak: 260, hue: 0, town: 26, trees: 90 },
  { name: 'Tern Rock', x: -2600, y: 5200, rx: 1050, ry: 820, peak: 420, hue: 1, town: 0, trees: 55 },
  { name: 'Mango Isle', x: 2800, y: 6100, rx: 1700, ry: 1150, peak: 340, hue: 2, town: 34, trees: 120 },
  { name: 'Volcano Nui', x: -700, y: 9800, rx: 1900, ry: 1500, peak: 1250, hue: 3, town: 12, trees: 70 },
  { name: 'Pearl Atoll', x: 3600, y: 10800, rx: 2100, ry: 620, peak: 90, hue: 4, town: 18, trees: 80 },
  { name: 'Saffron Bay', x: -3800, y: 12400, rx: 1600, ry: 1200, peak: 520, hue: 5, town: 30, trees: 100 },
  { name: 'Home Strip Isle', x: 900, y: 15200, rx: 2300, ry: 1350, peak: 300, hue: 6, town: 42, trees: 110 },
  { name: 'Little Lantern', x: -1800, y: -900, rx: 900, ry: 700, peak: 300, hue: 7, town: 6, trees: 45 },
  { name: 'East Reef', x: 4200, y: 1800, rx: 1300, ry: 520, peak: 70, hue: 8, town: 0, trees: 30 },
];
export const RUNWAY = { x: 900, y: 15200, heading: 0, length: 1700, width: 150, name: 'HOME STRIP 36' };
export const LIGHTHOUSE = { x: -2550, y: 5650, name: 'Tern Light' };
export const RINGS = [
  { x: 0, y: 4300, alt: 950, r: 185, label: 'Ring 1 · Kala Gate' },
  { x: 1500, y: 7200, alt: 1250, r: 180, label: 'Ring 2 · Mango Turn' },
  { x: -500, y: 10100, alt: 2100, r: 190, label: 'Ring 3 · Volcano Shoulder' },
  { x: 2100, y: 12800, alt: 1400, r: 180, label: 'Ring 4 · Saffron Descent' },
];
export const MISSIONS = [
  { kind: 'ring', index: 0, title: 'Thread Kala Gate', detail: 'Fly through the amber ring ahead' },
  { kind: 'ring', index: 1, title: 'Bank to Mango Turn', detail: 'Turn east, keep speed above the stall' },
  { kind: 'climb', alt: 2100, title: 'Climb the volcano shoulder', detail: 'Reach 2,100 ft before Ring 3' },
  { kind: 'ring', index: 2, title: 'Thread Volcano Shoulder', detail: 'Watch the crosswind off the peak' },
  { kind: 'ring', index: 3, title: 'Saffron Descent', detail: 'Descend gently — throttle discipline' },
  { kind: 'land', title: 'Land on Home Strip 36', detail: 'Gear down (G), flaps (F), under 85 kt, gentle sink' },
];
// Deterministic scatter so every render and screenshot shows the same world.
export function scatter(seed, count) {
  let s = seed * 2654435761 >>> 0; const out = [];
  for (let i = 0; i < count; i++) {
    s = (s * 1664525 + 1013904223) >>> 0; const a = s / 4294967296;
    s = (s * 1664525 + 1013904223) >>> 0; const b = s / 4294967296;
    const ang = a * Math.PI * 2, rad = Math.sqrt(b) * 0.86;
    out.push({ u: Math.cos(ang) * rad, v: Math.sin(ang) * rad, s: 0.6 + ((i * 37) % 10) / 14 });
  }
  return out;
}
export function groundHeightFt(x, y) {
  let best = 0;
  for (const isl of ISLANDS) {
    const d = ((x - isl.x) / isl.rx) ** 2 + ((y - isl.y) / isl.ry) ** 2;
    if (d < 1) best = Math.max(best, isl.peak * (1 - d) ** 1.4);
  }
  return best;
}
export function onRunway(x, y) {
  return Math.abs(x - RUNWAY.x) < RUNWAY.width / 2 + 25 &&
    Math.abs(y - RUNWAY.y) < RUNWAY.length / 2;
}
