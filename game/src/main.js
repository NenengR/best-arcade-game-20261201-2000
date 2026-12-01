// EMBER RUSH entry point: wires the world, the input, the sound and the
// renderer together and runs the fixed-step loop. A ?shot=name query stages
// one screenshot scene instead of starting a live game.
import { FIELD, STEP } from './config.js';
import { createInput } from './input.js';
import { drawFrame, SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { createSound } from './sound.js';
import { stageShot } from './shots.js';
import { EmberWorld, EVENT_HIT, EVENT_OVER, EVENT_PICKUP, EVENT_WAVE } from './world.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = FIELD.width;
canvas.height = FIELD.height;
const status = document.getElementById('status');

const world = new EmberWorld();
const input = createInput(canvas);
const sound = createSound();

const query = new URLSearchParams(window.location.search);
const shotName = query.get('shot');
let screen = SCREEN_TITLE;
let best = 0;

if (shotName !== null) {
  const staged = stageShot(shotName, world);
  screen = staged.screen;
  best = world.state.score;
  world.state.best = Math.max(world.state.best, best);
  drawFrame(ctx, world.state, screen, world.state.time);
  if (status !== null) status.textContent = 'Ember Rush, ' + screen + ', score ' + world.state.score;
} else {
  let last = performance.now();
  let accumulator = 0;
  let lastOrbCount = world.state.orbs.length;

  function frame(now) {
    const elapsed = Math.min(0.1, (now - last) / 1000);
    last = now;
    accumulator += elapsed;
    if (input.soundTogglePressed()) sound.toggleMute();
    if (screen === SCREEN_TITLE && input.consumeStart()) {
      world.reset((Date.now() % 2147483647) + 1);
      screen = SCREEN_PLAY;
      lastOrbCount = world.state.orbs.length;
    } else if (screen === SCREEN_OVER && input.consumeStart()) {
      world.reset((Date.now() % 2147483647) + 1);
      screen = SCREEN_PLAY;
      lastOrbCount = world.state.orbs.length;
    }
    if (screen === SCREEN_PLAY) {
      while (accumulator >= STEP) {
        accumulator -= STEP;
        const steer = input.steering(world.state.player.x, world.state.player.y);
        const events = world.step(STEP, steer.x, steer.y);
        if (events & EVENT_PICKUP) {
          // The pickup blip is the same for every orb; the golden flash on
          // screen already marks the 50-point pickups.
          sound.pickup(false);
        }
        lastOrbCount = world.state.orbs.length;
        if (events & EVENT_WAVE) sound.wave();
        if (events & EVENT_HIT) sound.hit();
        if (events & EVENT_OVER) {
          screen = SCREEN_OVER;
          best = Math.max(best, world.state.score);
          world.state.best = best;
          sound.over();
        }
      }
    } else {
      accumulator = 0;
    }
    drawFrame(ctx, world.state, screen, world.state.time);
    if (status !== null) {
      status.textContent = 'Ember Rush, wave ' + world.state.wave + ', score ' + world.state.score +
        ', lives ' + world.state.lives;
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
