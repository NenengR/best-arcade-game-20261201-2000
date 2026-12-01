// EMBER RUSH rendering: every pixel the player sees, drawn on one canvas.
// The HUD is drawn here too, so the screenshots show the same score, lives
// and wave the player sees: score big at the top centre, hearts top left,
// wave number top right, combo and wave progress under the score.
import { COLORS, FIELD } from './config.js';
import { KIND_GOLDEN } from './world.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_OVER = 'over';

function drawBackground(ctx, state, time) {
  const gradient = ctx.createLinearGradient(0, 0, 0, FIELD.height);
  gradient.addColorStop(0, COLORS.backgroundTop);
  gradient.addColorStop(1, COLORS.backgroundBottom);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  for (const ember of state.embers) {
    const glow = 0.25 + 0.25 * Math.sin(ember.phase * 2);
    ctx.globalAlpha = glow;
    ctx.fillStyle = '#ff8c3b';
    ctx.beginPath();
    ctx.arc(ember.x, ember.y, ember.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.strokeStyle = 'rgba(255, 122, 47, 0.16)';
  ctx.lineWidth = 1;
  for (let x = 80; x < FIELD.width; x += 80) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, FIELD.height);
    ctx.stroke();
  }
  for (let y = 80; y < FIELD.height; y += 80) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(FIELD.width, y);
    ctx.stroke();
  }
  ctx.strokeStyle = COLORS.arenaEdge;
  ctx.lineWidth = 3;
  ctx.strokeRect(4, 4, FIELD.width - 8, FIELD.height - 8);
  void time;
}

function drawOrb(ctx, orb) {
  const pulse = 1 + 0.12 * Math.sin(orb.pulse);
  const radius = orb.radius * pulse;
  const glow = ctx.createRadialGradient(orb.x, orb.y, 1, orb.x, orb.y, radius * 3);
  const color = orb.kind === KIND_GOLDEN ? COLORS.goldenOrb : COLORS.orb;
  glow.addColorStop(0, color);
  glow.addColorStop(1, 'rgba(255, 157, 0, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(orb.x, orb.y, radius * 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(orb.x, orb.y, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff6c9';
  ctx.beginPath();
  ctx.arc(orb.x - radius * 0.25, orb.y - radius * 0.25, radius * 0.4, 0, Math.PI * 2);
  ctx.fill();
  if (orb.kind === KIND_GOLDEN) {
    ctx.strokeStyle = '#fff6c9';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(orb.x, orb.y, radius + 5, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function drawMeteor(ctx, rock) {
  ctx.save();
  ctx.translate(rock.x, rock.y);
  ctx.rotate(rock.angle);
  ctx.fillStyle = COLORS.meteorCore;
  ctx.beginPath();
  ctx.moveTo(0, -rock.radius);
  ctx.lineTo(rock.radius * 0.85, -rock.radius * 0.3);
  ctx.lineTo(rock.radius * 0.6, rock.radius * 0.85);
  ctx.lineTo(-rock.radius * 0.5, rock.radius * 0.9);
  ctx.lineTo(-rock.radius * 0.9, -rock.radius * 0.2);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = COLORS.meteor;
  ctx.beginPath();
  ctx.moveTo(0, -rock.radius * 0.55);
  ctx.lineTo(rock.radius * 0.45, -rock.radius * 0.15);
  ctx.lineTo(rock.radius * 0.3, rock.radius * 0.5);
  ctx.lineTo(-rock.radius * 0.3, rock.radius * 0.55);
  ctx.lineTo(-rock.radius * 0.5, -rock.radius * 0.1);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = 'rgba(255, 106, 61, 0.5)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(rock.x - rock.vx * 0.08, rock.y - rock.vy * 0.08);
  ctx.lineTo(rock.x - rock.vx * 0.22, rock.y - rock.vy * 0.22);
  ctx.stroke();
}

function drawChaser(ctx, blob, time) {
  const wobble = 1 + 0.08 * Math.sin(time * 6 + blob.wobble);
  const glow = ctx.createRadialGradient(blob.x, blob.y, 1, blob.x, blob.y, blob.radius * 2.4);
  glow.addColorStop(0, COLORS.chaser);
  glow.addColorStop(1, 'rgba(255, 77, 0, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(blob.x, blob.y, blob.radius * 2.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ff7a2f';
  ctx.beginPath();
  ctx.arc(blob.x, blob.y, blob.radius * wobble, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1a0b12';
  ctx.beginPath();
  ctx.arc(blob.x - 6, blob.y - 3, 3.4, 0, Math.PI * 2);
  ctx.arc(blob.x + 6, blob.y - 3, 3.4, 0, Math.PI * 2);
  ctx.fill();
}

function drawPlayer(ctx, state, time) {
  const player = state.player;
  const blink = state.invulnerable > 0 && Math.floor(time * 12) % 2 === 0;
  if (!blink) {
    for (const dot of player.trail) {
      const age = Math.min(1, dot.age * 4);
      ctx.globalAlpha = 0.35 * (1 - age);
      ctx.fillStyle = COLORS.player;
      ctx.beginPath();
      ctx.arc(dot.x, dot.y, player.radius * (1 - age * 0.5), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    const glow = ctx.createRadialGradient(player.x, player.y, 1, player.x, player.y, player.radius * 2.6);
    glow.addColorStop(0, COLORS.playerCore);
    glow.addColorStop(0.4, COLORS.player);
    glow.addColorStop(1, 'rgba(255, 210, 63, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(player.x, player.y, player.radius * 2.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = COLORS.playerCore;
    ctx.beginPath();
    ctx.arc(player.x, player.y, player.radius * 0.62, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1a0b12';
    ctx.beginPath();
    ctx.arc(player.x - 5, player.y - 2, 2.6, 0, Math.PI * 2);
    ctx.arc(player.x + 5, player.y - 2, 2.6, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawHearts(ctx, lives, x, y) {
  for (let i = 0; i < 3; i += 1) {
    const cx = x + i * 34;
    ctx.fillStyle = i < lives ? '#ff5a6e' : 'rgba(255, 90, 110, 0.25)';
    ctx.beginPath();
    ctx.moveTo(cx, y + 8);
    ctx.bezierCurveTo(cx - 12, y - 4, cx - 22, y + 8, cx, y + 18);
    ctx.bezierCurveTo(cx + 22, y + 8, cx + 12, y - 4, cx, y + 8);
    ctx.fill();
  }
}

function drawHud(ctx, state) {
  ctx.fillStyle = COLORS.hudPanel;
  ctx.fillRect(0, 0, FIELD.width, 64);
  ctx.fillStyle = COLORS.textDim;
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('LIVES', 20, 18);
  drawHearts(ctx, state.lives, 26, 26);
  ctx.fillStyle = COLORS.text;
  ctx.font = 'bold 34px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(String(state.score), FIELD.width / 2, 30);
  ctx.fillStyle = COLORS.textDim;
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.fillText('SCORE', FIELD.width / 2, 54);
  if (state.combo >= 2) {
    ctx.fillStyle = '#ffd23f';
    ctx.font = 'bold 17px system-ui, sans-serif';
    ctx.fillText('COMBO x' + (1 + Math.min(state.combo, 8) * 0.25).toFixed(2).replace(/0$/, ''), FIELD.width / 2 + 150, 30);
  }
  ctx.fillStyle = COLORS.text;
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('WAVE ' + state.wave, FIELD.width - 20, 28);
  ctx.fillStyle = COLORS.textDim;
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.fillText(state.waveOrbs + ' / ' + state.waveQuota + ' orbs', FIELD.width - 20, 52);
  ctx.fillStyle = 'rgba(255, 210, 63, 0.35)';
  ctx.fillRect(FIELD.width - 170, 60, 150, 4);
  ctx.fillStyle = '#ffd23f';
  ctx.fillRect(FIELD.width - 170, 60, 150 * Math.min(1, state.waveOrbs / state.waveQuota), 4);
}

function drawCenterPanel(ctx, lines) {
  ctx.fillStyle = 'rgba(12, 4, 8, 0.72)';
  ctx.fillRect(FIELD.width / 2 - 330, 150, 660, 330);
  ctx.strokeStyle = COLORS.arenaEdge;
  ctx.lineWidth = 2;
  ctx.strokeRect(FIELD.width / 2 - 330, 150, 660, 330);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  let y = 210;
  for (const line of lines) {
    ctx.fillStyle = line.color;
    ctx.font = line.font;
    ctx.fillText(line.text, FIELD.width / 2, y);
    y += line.gap;
  }
}

function drawTitle(ctx, state) {
  drawCenterPanel(ctx, [
    { text: 'EMBER RUSH', color: '#ffd23f', font: 'bold 64px system-ui, sans-serif', gap: 78 },
    { text: 'Grab the orbs. Dodge the meteors. Fear the lava.', color: COLORS.text, font: 'bold 20px system-ui, sans-serif', gap: 40 },
    { text: 'Golden orbs are worth 50, but they fall beside the rocks.', color: COLORS.textDim, font: '18px system-ui, sans-serif', gap: 34 },
    { text: 'Arrows or WASD to move, or hold the mouse. R restarts instantly.', color: COLORS.textDim, font: '18px system-ui, sans-serif', gap: 40 },
    { text: 'Press ENTER or click to start', color: '#fff6c9', font: 'bold 22px system-ui, sans-serif', gap: 0 },
  ]);
  void state;
}

function drawWaveBanner(ctx, state) {
  if (state.waveBanner <= 0) return;
  ctx.globalAlpha = Math.min(1, state.waveBanner);
  ctx.fillStyle = '#ffd23f';
  ctx.font = 'bold 52px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('WAVE ' + state.wave, FIELD.width / 2, 150);
  ctx.globalAlpha = 1;
}

function drawOver(ctx, state) {
  drawCenterPanel(ctx, [
    { text: 'GAME OVER', color: '#ff5a6e', font: 'bold 56px system-ui, sans-serif', gap: 70 },
    { text: state.deathReason || 'The embers went out.', color: COLORS.text, font: 'bold 21px system-ui, sans-serif', gap: 44 },
    { text: 'FINAL SCORE  ' + state.score, color: '#ffd23f', font: 'bold 34px system-ui, sans-serif', gap: 52 },
    { text: 'WAVE ' + state.wave + '  ·  BEST ' + state.best, color: COLORS.textDim, font: 'bold 19px system-ui, sans-serif', gap: 44 },
    { text: 'Press R or click to play again', color: '#fff6c9', font: 'bold 21px system-ui, sans-serif', gap: 0 },
  ]);
}

// Draw one frame: the arena, the actors, the HUD and the screen overlay.
export function drawFrame(ctx, state, screen, time) {
  ctx.save();
  if (state.shake > 0) {
    ctx.translate((Math.random() - 0.5) * 10, (Math.random() - 0.5) * 10);
  }
  drawBackground(ctx, state, time);
  for (const part of state.particles) {
    ctx.globalAlpha = Math.max(0, 1 - part.age / part.life);
    ctx.fillStyle = part.color;
    ctx.beginPath();
    ctx.arc(part.x, part.y, part.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  for (const orb of state.orbs) drawOrb(ctx, orb);
  for (const rock of state.meteors) drawMeteor(ctx, rock);
  for (const blob of state.chasers) drawChaser(ctx, blob, time);
  drawPlayer(ctx, state, time);
  ctx.restore();
  drawHud(ctx, state);
  drawWaveBanner(ctx, state);
  if (screen === SCREEN_TITLE) drawTitle(ctx, state);
  if (screen === SCREEN_OVER) drawOver(ctx, state);
}
