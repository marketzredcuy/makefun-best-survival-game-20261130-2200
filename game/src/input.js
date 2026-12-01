// Keyboard + mouse input for GULLROCK. Keys are tracked as a held
// set; clicks are delivered as one-shot actions to main.js, which
// turns them into swings, build-menu picks, or title-screen starts.

export function createInput() {
  return {
    up: false, down: false, left: false, right: false,
    clickX: 0, clickY: 0, clicked: false,
    keys: new Set(),
  };
}

const KEYMAP = {
  KeyW: 'up', ArrowUp: 'up',
  KeyS: 'down', ArrowDown: 'down',
  KeyA: 'left', ArrowLeft: 'left',
  KeyD: 'right', ArrowRight: 'right',
};

export function attachInput(input, canvas, handlers) {
  window.addEventListener('keydown', (e) => {
    if (KEYMAP[e.code]) {
      input[KEYMAP[e.code]] = true;
      e.preventDefault();
    }
    if (!e.repeat) {
      input.keys.add(e.code);
      if (handlers.onKey) handlers.onKey(e.code);
    }
  });
  window.addEventListener('keyup', (e) => {
    if (KEYMAP[e.code]) input[KEYMAP[e.code]] = false;
    input.keys.delete(e.code);
  });
  canvas.addEventListener('pointerdown', (e) => {
    const rect = canvas.getBoundingClientRect();
    const scaleX = 1280 / rect.width;
    const scaleY = 720 / rect.height;
    input.clickX = (e.clientX - rect.left) * scaleX;
    input.clickY = (e.clientY - rect.top) * scaleY;
    input.clicked = true;
    if (handlers.onClick) handlers.onClick(input.clickX, input.clickY);
  });
  window.addEventListener('blur', () => {
    input.up = input.down = input.left = input.right = false;
  });
}
