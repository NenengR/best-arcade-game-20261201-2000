// Keyboard and pointer input for EMBER RUSH. Arrow keys and WASD steer the
// ember; holding the mouse button steers toward the pointer instead. R, Enter
// and Space start or restart, and M toggles sound. The module only reports
// what is pressed, it never moves the player itself.
export function createInput(canvas) {
  const keys = new Set();
  const pointer = { active: false, x: 0, y: 0 };
  let started = false;

  function keyName(event) {
    return event.key.length === 1 ? event.key.toLowerCase() : event.key;
  }

  window.addEventListener('keydown', (event) => {
    const key = keyName(event);
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) event.preventDefault();
    keys.add(key);
    if (key === 'enter' || key === ' ' || key === 'r') started = true;
  });
  window.addEventListener('keyup', (event) => keys.delete(keyName(event)));
  window.addEventListener('blur', () => keys.clear());

  function updatePointer(event) {
    const rect = canvas.getBoundingClientRect();
    pointer.x = ((event.clientX - rect.left) / rect.width) * canvas.width;
    pointer.y = ((event.clientY - rect.top) / rect.height) * canvas.height;
  }
  canvas.addEventListener('pointerdown', (event) => {
    updatePointer(event);
    pointer.active = true;
    started = true;
  });
  canvas.addEventListener('pointermove', updatePointer);
  window.addEventListener('pointerup', () => { pointer.active = false; });

  // Steering direction for this frame, from keys first, then the pointer.
  function steering(playerX, playerY) {
    let x = 0;
    let y = 0;
    if (keys.has('arrowleft') || keys.has('a')) x -= 1;
    if (keys.has('arrowright') || keys.has('d')) x += 1;
    if (keys.has('arrowup') || keys.has('w')) y -= 1;
    if (keys.has('arrowdown') || keys.has('s')) y += 1;
    if (x === 0 && y === 0 && pointer.active) {
      const dx = pointer.x - playerX;
      const dy = pointer.y - playerY;
      const dist = Math.hypot(dx, dy);
      if (dist > 12) {
        x = dx / dist;
        y = dy / dist;
      }
    }
    return { x, y };
  }

  function consumeStart() {
    const value = started;
    started = false;
    return value;
  }

  function soundTogglePressed() {
    if (keys.has('m')) {
      keys.delete('m');
      return true;
    }
    return false;
  }

  return { steering, consumeStart, soundTogglePressed };
}
