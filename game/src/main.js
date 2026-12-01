// GULLROCK — boot and game loop.
// Fixed-step simulation (60 Hz) with a canvas scaled to the
// window; the logical field stays 1280x720 so screenshots are
// identical on any screen. The ?shot= query stages a screenshot
// scene and marks the page ready for capture.

import { FIELD } from './config.js';
import { attachInput, createInput } from './input.js';
import { render } from './render.js';
import { applyShot } from './shots.js';
import { createWorld, eat, startGame, swing, tryBuild, update } from './world.js';
import { sfx, toggleMute } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 7);
const shotName = params.get('shot');

const world = createWorld(seed);
world.buildMenu = false;
const input = createInput();

function resize() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = FIELD.width * dpr;
  canvas.height = FIELD.height * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
window.addEventListener('resize', resize);
resize();

function announce(text) {
  if (statusEl) statusEl.textContent = text;
}

function onKey(code) {
  if (world.status === 'title' && (code === 'Enter' || code === 'Space')) {
    startGame(world);
    sfx.click();
    announce('Gullrock — day 1. Gather driftwood.');
    return;
  }
  if ((world.status === 'won' || world.status === 'lost') && code === 'KeyR') {
    const fresh = createWorld(seed);
    Object.assign(world, fresh);
    world.buildMenu = false;
    announce('Gullrock — a new dawn, a new attempt.');
    return;
  }
  if (world.status !== 'playing') return;
  if (code === 'KeyB') {
    world.buildMenu = !world.buildMenu;
    sfx.click();
  } else if (code === 'Digit1') { eat(world, 'berries'); sfx.eat(); }
  else if (code === 'Digit2') { eat(world, 'fish'); sfx.eat(); }
  else if (code === 'Digit3') { eat(world, 'meat'); sfx.eat(); }
  else if (code === 'KeyM') { toggleMute(); }
  else if (code === 'KeyP') { world.paused = !world.paused; }
  else if (world.buildMenu && code === 'Digit1') { if (tryBuild(world, 'campfire')) sfx.build(); }
  else if (world.buildMenu && code === 'Digit2') { if (tryBuild(world, 'shelter')) sfx.build(); }
  else if (world.buildMenu && code === 'Digit3') { if (tryBuild(world, 'pyre')) sfx.build(); }
}

function onClick(x, y) {
  if (world.status === 'title') {
    startGame(world);
    sfx.click();
    announce('Gullrock — day 1. Gather driftwood.');
    return;
  }
  if (world.status !== 'playing') return;
  if (world.buildMenu) {
    // Build menu cards: 460..820 x, rows at 306 / 358 / 410.
    if (x >= 460 && x <= 820) {
      if (y >= 306 && y < 348) { if (tryBuild(world, 'campfire')) sfx.build(); }
      else if (y >= 358 && y < 400) { if (tryBuild(world, 'shelter')) sfx.build(); }
      else if (y >= 410 && y < 452) { if (tryBuild(world, 'pyre')) sfx.build(); }
      else world.buildMenu = false;
    } else world.buildMenu = false;
    return;
  }
  // Inventory row: eat by clicking a slot.
  if (y >= 670 && y <= 698) {
    const slot = Math.floor((x - 26) / 104);
    if (slot === 2) { eat(world, 'berries'); sfx.eat(); return; }
    if (slot === 3) { eat(world, 'fish'); sfx.eat(); return; }
    if (slot === 4) { eat(world, 'meat'); sfx.eat(); return; }
  }
  // Anywhere else: swing the hatchet (chop / gather / fight).
  swing(world);
  sfx.chop();
}

attachInput(input, canvas, { onKey, onClick });

// Screenshot staging: apply the scene, render once, then signal
// readiness through the document title (the capture script waits
// for it). Normal play ignores the query entirely.
let shotReady = false;
if (shotName) {
  const applied = applyShot(world, shotName);
  if (applied) {
    render(ctx, world, 0.5);
    document.title = 'shot-ready';
    shotReady = true;
  }
}

let last = performance.now();
let acc = 0;
const STEP = 1 / 60;

function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  if (!shotReady) {
    if (!world.paused) {
      acc += dt;
      while (acc >= STEP) {
        update(world, STEP, input);
        acc -= STEP;
      }
    }
    render(ctx, world, now / 1000);
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
