// Screenshot scenes behind ?shot=start|play|wave|end. Each scene plays the
// real rules forward from a fresh world with a fixed seed, steered by a simple
// autopilot that chases the nearest orb while pushing away from meteors and
// lava blobs, so every frame is what a short real game looks like and the
// same seed always gives the same frame.
import { FIELD, STEP } from './config.js';
import { EVENT_OVER } from './world.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

const SAMPLE = 1 / 30;
const START_SECONDS = 5;
const PLAY_SECONDS = 24;
const WAVE_SECONDS = 75;
const END_LIMIT_SECONDS = 600;

// Steer toward the nearest orb, with a push away from anything dangerous
// close by. A short-sighted pilot (small avoid radius) gets caught, which is
// how the game-over scene is staged.
function autopilot(state, avoidRadius) {
  const player = state.player;
  let orb = null;
  let bestDist = Infinity;
  for (const item of state.orbs) {
    const dist = Math.hypot(item.x - player.x, item.y - player.y);
    if (dist < bestDist) {
      bestDist = dist;
      orb = item;
    }
  }
  let x = 0;
  let y = 0;
  if (orb !== null) {
    const dist = Math.max(1, bestDist);
    x = (orb.x - player.x) / dist;
    y = (orb.y - player.y) / dist;
  }
  for (const rock of state.meteors) {
    const dx = player.x - rock.x;
    const dy = player.y - rock.y;
    const dist = Math.hypot(dx, dy);
    if (dist < avoidRadius && dist > 1) {
      const push = (avoidRadius - dist) / avoidRadius;
      x += (dx / dist) * push * 2.2;
      y += (dy / dist) * push * 2.2;
    }
  }
  for (const blob of state.chasers) {
    const dx = player.x - blob.x;
    const dy = player.y - blob.y;
    const dist = Math.hypot(dx, dy);
    if (dist < avoidRadius && dist > 1) {
      const push = (avoidRadius - dist) / avoidRadius;
      x += (dx / dist) * push * 2.4;
      y += (dy / dist) * push * 2.4;
    }
  }
  const len = Math.hypot(x, y);
  if (len > 1) {
    x /= len;
    y /= len;
  }
  return { x, y };
}

function playForward(world, seconds, avoidRadius) {
  let events = 0;
  for (let i = 0; i < seconds / STEP; i += 1) {
    const steer = autopilot(world.state, avoidRadius);
    events = world.step(STEP, steer.x, steer.y);
    if (events & EVENT_OVER) break;
  }
  return events;
}

// Set `world` to the named scene and return the screen to draw over it.
export function stageShot(name, world) {
  if (name === 'play') {
    world.reset(20261202);
    playForward(world, PLAY_SECONDS, 130);
    return { screen: world.state.over ? SCREEN_OVER : SCREEN_PLAY };
  }
  if (name === 'wave') {
    world.reset(777001);
    playForward(world, WAVE_SECONDS, 150);
    return { screen: world.state.over ? SCREEN_OVER : SCREEN_PLAY };
  }
  if (name === 'end') {
    world.reset(424242);
    playForward(world, END_LIMIT_SECONDS, 55);
    return { screen: world.state.over ? SCREEN_OVER : SCREEN_PLAY };
  }
  world.reset(20261202);
  playForward(world, START_SECONDS, 130);
  return { screen: SCREEN_TITLE };
}

export { SAMPLE };
