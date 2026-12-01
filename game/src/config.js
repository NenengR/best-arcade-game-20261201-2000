// EMBER RUSH configuration: every tunable number for the arena lives here,
// so balance changes touch one file and nothing else.
export const FIELD = { width: 1280, height: 720 };
export const STEP = 1 / 60;

export const PLAYER = {
  radius: 15,
  speed: 390,
  accel: 2600,
  friction: 6,
  startX: FIELD.width / 2,
  startY: FIELD.height / 2 + 80,
};

export const ORB = {
  radius: 11,
  value: 10,
  goldenValue: 50,
  goldenChance: 0.16,
  maxOnField: 9,
  spawnEvery: 0.85,
  lifetime: 14,
};

export const METEOR = {
  minRadius: 12,
  maxRadius: 22,
  baseSpeed: 150,
  speedPerWave: 20,
  spawnEvery: 1.5,
  spawnShrinkPerWave: 0.09,
  minSpawnEvery: 0.55,
};

export const CHASER = {
  radius: 17,
  baseSpeed: 62,
  speedPerWave: 7,
  firstWave: 2,
  maxCount: 5,
};

export const GAME = {
  lives: 3,
  invulnerableSeconds: 1.6,
  comboWindowSeconds: 4,
  maxCombo: 8,
  orbsPerWave: 6,
  orbsPerWaveExtra: 2,
  waveBannerSeconds: 2,
};

export const COLORS = {
  backgroundTop: '#1a0b12',
  backgroundBottom: '#2e0f08',
  arenaEdge: '#ff7a2f',
  player: '#ffd23f',
  playerCore: '#fff6c9',
  orb: '#ffcf3f',
  goldenOrb: '#ff9d00',
  meteor: '#c9402a',
  meteorCore: '#ff6a3d',
  chaser: '#ff4d00',
  text: '#fff3d6',
  textDim: '#ffb37a',
  hudPanel: 'rgba(20, 6, 10, 0.55)',
};
