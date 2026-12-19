// Deterministic screenshot states (?shot=cover|volcano|landing|cockpit):
// real positions in the real game, frozen for the dossier renders.
export function applyShot(s, name) {
  const base = { state: 'flying', messageT: 0, fuel: 86, damage: 0, time: 214 };
  if (name === 'cover') {
    Object.assign(s, base, {
      x: 660, y: 3250, alt: 950, heading: -27, pitch: 2, bank: -13, speed: 114,
      throttle: 0.64, mission: 0, score: 0, gear: false, flaps: false,
      message: 'Thread Kala Gate', messageT: 3,
    });
    return false;
  }
  if (name === 'volcano') {
    Object.assign(s, base, {
      x: -380, y: 8950, alt: 2080, heading: -4, pitch: 4, bank: -25, speed: 121,
      throttle: 0.78, mission: 3, score: 700, ringsHit: 2, fuel: 71,
      message: 'Volcano Shoulder ahead — crosswind!', messageT: 3,
    });
    return false;
  }
  if (name === 'landing') {
    Object.assign(s, base, {
      x: 540, y: 13820, alt: 430, heading: 16, pitch: -3, bank: 6, speed: 82,
      throttle: 0.34, mission: 5, score: 1100, ringsHit: 4, fuel: 58,
      gear: true, flaps: true, sinkFpm: -420,
      message: 'Final — Home Strip 36, gear down', messageT: 3,
    });
    return false;
  }
  if (name === 'cockpit') {
    Object.assign(s, base, {
      x: 1180, y: 6180, alt: 1320, heading: 17, pitch: 3, bank: 14, speed: 118,
      throttle: 0.68, mission: 1, score: 300, ringsHit: 1, fuel: 79,
      message: 'Mango Turn off the nose', messageT: 3,
    });
    return true; // cockpit camera
  }
  return null;
}
