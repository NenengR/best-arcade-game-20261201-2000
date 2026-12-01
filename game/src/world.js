// EMBER RUSH world: the whole game state and its rules. No drawing and no
// input handling live here, only the arena, the player, the orbs, the meteors,
// the lava chasers, the waves, the combo and the score.
import { CHASER, FIELD, GAME, METEOR, ORB, PLAYER } from './config.js';
import { makeRandom, pickInRange } from './random.js';

export const KIND_ORB = 'orb';
export const KIND_GOLDEN = 'golden';
export const KIND_METEOR = 'meteor';
export const KIND_CHASER = 'chaser';

export const EVENT_NONE = 0;
export const EVENT_PICKUP = 1;
export const EVENT_HIT = 2;
export const EVENT_WAVE = 4;
export const EVENT_OVER = 8;

function distance(ax, ay, bx, by) {
  const dx = ax - bx;
  const dy = ay - by;
  return Math.sqrt(dx * dx + dy * dy);
}

function clampToArena(entity, radius) {
  entity.x = Math.max(radius, Math.min(FIELD.width - radius, entity.x));
  entity.y = Math.max(radius, Math.min(FIELD.height - radius, entity.y));
}

export class EmberWorld {
  constructor() {
    this.random = makeRandom(1);
    this.state = null;
    this.reset(20261202);
  }

  reset(seed) {
    this.random = makeRandom(seed);
    this.state = {
      time: 0,
      score: 0,
      best: 0,
      lives: GAME.lives,
      wave: 1,
      waveOrbs: 0,
      waveQuota: GAME.orbsPerWave + GAME.orbsPerWaveExtra,
      combo: 0,
      comboTimer: 0,
      invulnerable: 0,
      waveBanner: 0,
      shake: 0,
      deathReason: '',
      over: false,
      player: {
        x: PLAYER.startX,
        y: PLAYER.startY,
        vx: 0,
        vy: 0,
        radius: PLAYER.radius,
        trail: [],
      },
      orbs: [],
      meteors: [],
      chasers: [],
      particles: [],
      orbTimer: 0.4,
      meteorTimer: 1.1,
      chaserTimer: 4,
      embers: [],
    };
    for (let i = 0; i < 46; i += 1) {
      this.state.embers.push({
        x: this.random() * FIELD.width,
        y: this.random() * FIELD.height,
        size: 1 + this.random() * 2.4,
        drift: 8 + this.random() * 22,
        phase: this.random() * 6.28,
      });
    }
    this.spawnOrb(false);
    this.spawnOrb(false);
    this.spawnOrb(false);
  }

  spawnOrb(nearDanger) {
    const state = this.state;
    if (state.orbs.length >= ORB.maxOnField) return;
    let x;
    let y;
    if (nearDanger && state.meteors.length > 0) {
      const rock = state.meteors[Math.floor(this.random() * state.meteors.length)];
      x = rock.x + pickInRange(this.random, -90, 90);
      y = rock.y + pickInRange(this.random, -90, 90);
    } else {
      x = pickInRange(this.random, 50, FIELD.width - 50);
      y = pickInRange(this.random, 90, FIELD.height - 50);
    }
    x = Math.max(30, Math.min(FIELD.width - 30, x));
    y = Math.max(70, Math.min(FIELD.height - 30, y));
    const golden = this.random() < ORB.goldenChance || nearDanger;
    state.orbs.push({
      kind: golden ? KIND_GOLDEN : KIND_ORB,
      x,
      y,
      radius: ORB.radius,
      value: golden ? ORB.goldenValue : ORB.value,
      age: 0,
      lifetime: ORB.lifetime,
      pulse: this.random() * 6.28,
    });
  }

  spawnMeteor() {
    const state = this.state;
    const speed = METEOR.baseSpeed + METEOR.speedPerWave * (state.wave - 1);
    const side = Math.floor(this.random() * 4);
    let x;
    let y;
    if (side === 0) { x = pickInRange(this.random, 0, FIELD.width); y = -30; }
    else if (side === 1) { x = pickInRange(this.random, 0, FIELD.width); y = FIELD.height + 30; }
    else if (side === 2) { x = -30; y = pickInRange(this.random, 0, FIELD.height); }
    else { x = FIELD.width + 30; y = pickInRange(this.random, 0, FIELD.height); }
    const aimX = pickInRange(this.random, FIELD.width * 0.2, FIELD.width * 0.8);
    const aimY = pickInRange(this.random, FIELD.height * 0.2, FIELD.height * 0.8);
    const len = Math.max(1, distance(x, y, aimX, aimY));
    const spread = pickInRange(this.random, -0.25, 0.25);
    const angle = Math.atan2(aimY - y, aimX - x) + spread;
    const fast = speed * pickInRange(this.random, 0.85, 1.3);
    state.meteors.push({
      kind: KIND_METEOR,
      x,
      y,
      vx: Math.cos(angle) * fast,
      vy: Math.sin(angle) * fast,
      radius: pickInRange(this.random, METEOR.minRadius, METEOR.maxRadius),
      spin: pickInRange(this.random, -2.4, 2.4),
      angle: this.random() * 6.28,
      age: 0,
    });
  }

  spawnChaser() {
    const state = this.state;
    const wanted = Math.min(CHASER.maxCount, state.wave - 1);
    if (state.chasers.length >= wanted) return;
    const edge = Math.floor(this.random() * 4);
    let x = 40;
    let y = 40;
    if (edge === 0) { x = this.random() * FIELD.width; y = 30; }
    else if (edge === 1) { x = this.random() * FIELD.width; y = FIELD.height - 30; }
    else if (edge === 2) { x = 30; y = this.random() * FIELD.height; }
    else { x = FIELD.width - 30; y = this.random() * FIELD.height; }
    const speed = CHASER.baseSpeed + CHASER.speedPerWave * (state.wave - 1);
    state.chasers.push({
      kind: KIND_CHASER, x, y, vx: 0, vy: 0,
      radius: CHASER.radius, speed, wobble: this.random() * 6.28,
    });
  }

  burst(x, y, color, count, power) {
    const state = this.state;
    for (let i = 0; i < count; i += 1) {
      const angle = this.random() * 6.28;
      const fast = pickInRange(this.random, 40, power);
      state.particles.push({
        x, y,
        vx: Math.cos(angle) * fast,
        vy: Math.sin(angle) * fast,
        life: 0.5 + this.random() * 0.4,
        age: 0,
        size: 2 + this.random() * 3.5,
        color,
      });
    }
    if (state.particles.length > 260) state.particles.splice(0, state.particles.length - 260);
  }

  comboMultiplier() {
    return 1 + Math.min(this.state.combo, GAME.maxCombo) * 0.25;
  }

  collectOrb(orb) {
    const state = this.state;
    const gained = Math.round(orb.value * this.comboMultiplier());
    state.score += gained;
    state.combo += 1;
    state.comboTimer = GAME.comboWindowSeconds;
    state.waveOrbs += 1;
    this.burst(orb.x, orb.y, orb.kind === KIND_GOLDEN ? '#ff9d00' : '#ffcf3f', orb.kind === KIND_GOLDEN ? 18 : 10, 220);
    return gained;
  }

  takeHit(reason) {
    const state = this.state;
    if (state.invulnerable > 0 || state.over) return EVENT_NONE;
    state.lives -= 1;
    state.combo = 0;
    state.comboTimer = 0;
    state.invulnerable = GAME.invulnerableSeconds;
    state.shake = 0.35;
    state.deathReason = reason;
    this.burst(state.player.x, state.player.y, '#ff4d00', 26, 300);
    if (state.lives <= 0) {
      state.over = true;
      state.best = Math.max(state.best, state.score);
      return EVENT_HIT | EVENT_OVER;
    }
    return EVENT_HIT;
  }

  advanceWave() {
    const state = this.state;
    state.wave += 1;
    state.waveOrbs = 0;
    state.waveQuota = GAME.orbsPerWave + GAME.orbsPerWaveExtra * state.wave;
    state.waveBanner = GAME.waveBannerSeconds;
    state.score += 25 * state.wave;
    this.burst(FIELD.width / 2, FIELD.height / 2, '#ffd23f', 30, 320);
  }

  // Move the world one fixed step. moveX/moveY is the steering direction
  // (-1 to 1 each way). Returns an event bitmask for sound and screen effects.
  step(dt, moveX, moveY) {
    const state = this.state;
    if (state.over) return EVENT_NONE;
    let events = EVENT_NONE;
    state.time += dt;
    if (state.waveBanner > 0) state.waveBanner -= dt;
    if (state.shake > 0) state.shake -= dt;
    if (state.invulnerable > 0) state.invulnerable -= dt;
    if (state.comboTimer > 0) {
      state.comboTimer -= dt;
      if (state.comboTimer <= 0) state.combo = 0;
    }

    const player = state.player;
    const len = Math.hypot(moveX, moveY);
    if (len > 0.01) {
      player.vx += (moveX / len) * PLAYER.accel * dt;
      player.vy += (moveY / len) * PLAYER.accel * dt;
    }
    const drag = Math.exp(-PLAYER.friction * dt);
    player.vx *= drag;
    player.vy *= drag;
    const speed = Math.hypot(player.vx, player.vy);
    if (speed > PLAYER.speed) {
      player.vx = (player.vx / speed) * PLAYER.speed;
      player.vy = (player.vy / speed) * PLAYER.speed;
    }
    player.x += player.vx * dt;
    player.y += player.vy * dt;
    clampToArena(player, player.radius);
    player.trail.push({ x: player.x, y: player.y, age: 0 });
    if (player.trail.length > 14) player.trail.shift();
    for (const dot of player.trail) dot.age += dt;

    state.orbTimer -= dt;
    if (state.orbTimer <= 0) {
      state.orbTimer = ORB.spawnEvery;
      this.spawnOrb(this.random() < 0.3);
    }
    const meteorEvery = Math.max(
      METEOR.minSpawnEvery,
      METEOR.spawnEvery - METEOR.spawnShrinkPerWave * (state.wave - 1),
    );
    state.meteorTimer -= dt;
    if (state.meteorTimer <= 0) {
      state.meteorTimer = meteorEvery * pickInRange(this.random, 0.8, 1.2);
      this.spawnMeteor();
    }
    if (state.wave >= CHASER.firstWave) {
      state.chaserTimer -= dt;
      if (state.chaserTimer <= 0) {
        state.chaserTimer = 5;
        this.spawnChaser();
      }
    }

    for (let i = state.orbs.length - 1; i >= 0; i -= 1) {
      const orb = state.orbs[i];
      orb.age += dt;
      orb.pulse += dt * 5;
      if (orb.age > orb.lifetime || distance(player.x, player.y, orb.x, orb.y) < player.radius + orb.radius + 4) {
        if (orb.age <= orb.lifetime) {
          this.collectOrb(orb);
          events |= EVENT_PICKUP;
          if (state.waveOrbs >= state.waveQuota) {
            this.advanceWave();
            events |= EVENT_WAVE;
          }
        }
        state.orbs.splice(i, 1);
      }
    }

    for (let i = state.meteors.length - 1; i >= 0; i -= 1) {
      const rock = state.meteors[i];
      rock.x += rock.vx * dt;
      rock.y += rock.vy * dt;
      rock.angle += rock.spin * dt;
      rock.age += dt;
      if (rock.x < -60 || rock.x > FIELD.width + 60 || rock.y < -60 || rock.y > FIELD.height + 60) {
        state.meteors.splice(i, 1);
        continue;
      }
      if (distance(player.x, player.y, rock.x, rock.y) < player.radius + rock.radius - 3) {
        events |= this.takeHit('Hit by a meteor');
        state.meteors.splice(i, 1);
        if (state.over) return events | EVENT_OVER;
      }
    }

    for (const blob of state.chasers) {
      blob.wobble += dt * 2;
      const dx = player.x - blob.x;
      const dy = player.y - blob.y;
      const dist = Math.max(1, Math.hypot(dx, dy));
      const wobbleX = Math.cos(blob.wobble) * 22;
      const wobbleY = Math.sin(blob.wobble) * 22;
      blob.vx = ((dx / dist) * blob.speed) + wobbleX * 0.2;
      blob.vy = ((dy / dist) * blob.speed) + wobbleY * 0.2;
      blob.x += blob.vx * dt;
      blob.y += blob.vy * dt;
      if (distance(player.x, player.y, blob.x, blob.y) < player.radius + blob.radius - 3) {
        events |= this.takeHit('Caught by a lava blob');
        blob.x = 40;
        blob.y = 40;
        if (state.over) return events | EVENT_OVER;
      }
    }

    for (let i = state.particles.length - 1; i >= 0; i -= 1) {
      const part = state.particles[i];
      part.age += dt;
      part.x += part.vx * dt;
      part.y += part.vy * dt;
      part.vx *= 0.96;
      part.vy *= 0.96;
      if (part.age >= part.life) state.particles.splice(i, 1);
    }

    for (const ember of state.embers) {
      ember.phase += dt;
      ember.y -= ember.drift * dt;
      if (ember.y < -4) {
        ember.y = FIELD.height + 4;
        ember.x = this.random() * FIELD.width;
      }
    }
    return events;
  }
}
