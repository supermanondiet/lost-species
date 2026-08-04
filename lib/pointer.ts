// Touch-driven camera pan target (px). Phones have no hover "look-around", so the
// gallery's touch handlers write the vertical pan here and the camera loop reads it.
export const touchPan = { y: 0 };

// One shared pointer object read by cursor + scenes (avoids prop churn / re-renders).
export const pointer = {
  x: 0, y: 0,     // pixel coords
  nx: 0, ny: 0,   // normalized -1..1 (y flipped for WebGL)
  vx: 0, vy: 0,   // velocity (px/frame-ish)
  speed: 0,       // magnitude of velocity
  down: false,
};

let prevX = 0;
let prevY = 0;
let initialised = false;

export function initPointer() {
  if (initialised || typeof window === 'undefined') return;
  initialised = true;

  const onMove = (e: PointerEvent) => {
    pointer.x = e.clientX;
    pointer.y = e.clientY;
    pointer.nx = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.ny = -((e.clientY / window.innerHeight) * 2 - 1);
    pointer.vx = e.clientX - prevX;
    pointer.vy = e.clientY - prevY;
    pointer.speed = Math.hypot(pointer.vx, pointer.vy);
    prevX = e.clientX;
    prevY = e.clientY;
  };
  const onDown = () => (pointer.down = true);
  const onUp = () => (pointer.down = false);

  window.addEventListener('pointermove', onMove, { passive: true });
  window.addEventListener('pointerdown', onDown, { passive: true });
  window.addEventListener('pointerup', onUp, { passive: true });
}
