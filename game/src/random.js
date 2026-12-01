// A small seeded random source (mulberry32). The game uses one seeded stream
// per run so a screenshot scene staged from a fixed seed always looks the same,
// while real play seeds from the clock for a fresh arena every game.
export function makeRandom(seed) {
  let state = seed >>> 0;
  return function nextRandom() {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

export function pickInRange(random, low, high) {
  return low + random() * (high - low);
}

export function pickInt(random, low, high) {
  return low + Math.floor(random() * (high - low + 1));
}
