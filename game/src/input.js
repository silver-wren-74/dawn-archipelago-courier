// Keyboard and mouse: arrows/WASD bank and pitch, mouse steers gently.
export function makeInput(canvas, onAction) {
  const keys = new Set(); let mouseBank = 0, mousePitch = 0, mouseActive = false;
  addEventListener('keydown', (e) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
    if (!e.repeat) onAction(e.code);
    keys.add(e.code);
  });
  addEventListener('keyup', (e) => keys.delete(e.code));
  canvas.addEventListener('pointermove', (e) => {
    const r = canvas.getBoundingClientRect();
    mouseBank = ((e.clientX - r.left) / r.width - 0.5) * 2;
    mousePitch = (0.5 - (e.clientY - r.top) / r.height) * 2;
    mouseActive = true;
  });
  canvas.addEventListener('pointerdown', () => onAction('Pointer'));
  return {
    read() {
      let bank = (keys.has('ArrowRight') || keys.has('KeyD') ? 1 : 0)
        - (keys.has('ArrowLeft') || keys.has('KeyA') ? 1 : 0);
      let pitch = (keys.has('ArrowUp') ? 1 : 0) - (keys.has('ArrowDown') ? 1 : 0);
      if (bank === 0 && mouseActive) bank = Math.max(-1, Math.min(1, mouseBank * 1.25));
      if (pitch === 0 && mouseActive) pitch = Math.max(-1, Math.min(1, mousePitch * 1.1));
      return {
        bank, pitch,
        throttleUp: keys.has('KeyW') || keys.has('ShiftLeft'),
        throttleDown: keys.has('KeyS') || keys.has('Space'),
      };
    },
  };
}
