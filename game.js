// ============================================================
// 超级玛丽 - Super Mario Clone
// HTML5 Canvas + JavaScript
// ============================================================

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const W = canvas.width = 800;
const H = canvas.height = 600;
const TILE = 40;
const GRAVITY = 0.6;
const FRICTION = 0.8;

// ---- Game State ----
let gameState = 'title'; // title, playing, dead, gameover, win
let score = 0;
let coins = 0;
let lives = 3;
let timer = 400;
let timerInterval = null;
let cameraX = 0;
let deathTimer = 0;
let winTimer = 0;

// ---- Input ----
const keys = {};
window.addEventListener('keydown', e => { keys[e.code] = true; e.preventDefault(); });
window.addEventListener('keyup', e => { keys[e.code] = false; e.preventDefault(); });

// ---- Colors / Drawing Helpers ----
const COLORS = {
  sky: '#5c94fc',
  ground: '#c84c0c',
  groundTop: '#00a800',
  brick: '#c84c0c',
  brickLine: '#e8a060',
  question: '#e8a060',
  questionDot: '#000',
  pipe: '#00a800',
  pipeDark: '#008000',
  marioRed: '#e80000',
  marioSkin: '#fca044',
  marioBrown: '#ac7c00',
  goomba: '#c84c0c',
  goombaDark: '#6c3400',
  koopa: '#00a800',
  koopaDark: '#008000',
  coin: '#ffd700',
  mushroom: '#e80000',
  mushroomSpot: '#fff',
  cloud: '#fff',
  bush: '#00a800',
  hill: '#00c800',
  castle: '#999',
  flag: '#00a800',
  flagPole: '#888',
};

// ---- Sprite Drawing Functions ----
function drawMario(x, y, w, h, dir, big, frame) {
  ctx.save();
  ctx.translate(x + w / 2, y);
  if (dir < 0) ctx.scale(-1, 1);
  ctx.translate(-w / 2, 0);

  if (big) {
    // Big Mario
    // Hat
    ctx.fillStyle = COLORS.marioRed;
    ctx.fillRect(4, 0, w - 8, h * 0.15);
    // Face
    ctx.fillStyle = COLORS.marioSkin;
    ctx.fillRect(2, h * 0.12, w - 4, h * 0.2);
    // Hair/moustache
    ctx.fillStyle = COLORS.marioBrown;
    ctx.fillRect(2, h * 0.12, 6, 6);
    ctx.fillRect(w - 10, h * 0.25, 8, 4);
    // Eye
    ctx.fillStyle = '#000';
    ctx.fillRect(w - 12, h * 0.16, 3, 3);
    // Body
    ctx.fillStyle = COLORS.marioRed;
    ctx.fillRect(4, h * 0.3, w - 8, h * 0.3);
    // Overalls
    ctx.fillStyle = '#0000e8';
    ctx.fillRect(6, h * 0.35, w - 12, h * 0.22);
    // Belt
    ctx.fillStyle = COLORS.marioBrown;
    ctx.fillRect(8, h * 0.5, w - 16, 3);
    // Legs
    if (frame % 2 === 0) {
      ctx.fillStyle = '#0000e8';
      ctx.fillRect(4, h * 0.6, (w - 8) / 2 - 1, h * 0.25);
      ctx.fillRect(w / 2 + 1, h * 0.6, (w - 8) / 2 - 1, h * 0.25);
    } else {
      ctx.fillStyle = '#0000e8';
      ctx.fillRect(2, h * 0.6, (w - 8) / 2, h * 0.25);
      ctx.fillRect(w / 2 + 2, h * 0.6, (w - 8) / 2, h * 0.25);
    }
    // Shoes
    ctx.fillStyle = COLORS.marioBrown;
    ctx.fillRect(2, h * 0.85, (w - 4) / 2 - 1, h * 0.15);
    ctx.fillRect(w / 2 + 1, h * 0.85, (w - 4) / 2 - 1, h * 0.15);
  } else {
    // Small Mario
    // Hat
    ctx.fillStyle = COLORS.marioRed;
    ctx.fillRect(3, 0, w - 6, h * 0.25);
    // Face
    ctx.fillStyle = COLORS.marioSkin;
    ctx.fillRect(2, h * 0.2, w - 4, h * 0.25);
    // Eye
    ctx.fillStyle = '#000';
    ctx.fillRect(w - 10, h * 0.22, 3, 3);
    // Hair
    ctx.fillStyle = COLORS.marioBrown;
    ctx.fillRect(2, h * 0.2, 5, 5);
    // Body
    ctx.fillStyle = COLORS.marioRed;
    ctx.fillRect(4, h * 0.42, w - 8, h * 0.25);
    // Overalls
    ctx.fillStyle = '#0000e8';
    ctx.fillRect(6, h * 0.47, w - 12, h * 0.18);
    // Legs
    ctx.fillStyle = '#0000e8';
    if (frame % 2 === 0) {
      ctx.fillRect(4, h * 0.65, (w - 8) / 2 - 1, h * 0.2);
      ctx.fillRect(w / 2 + 1, h * 0.65, (w - 8) / 2 - 1, h * 0.2);
    } else {
      ctx.fillRect(2, h * 0.65, (w - 8) / 2, h * 0.2);
      ctx.fillRect(w / 2 + 2, h * 0.65, (w - 8) / 2, h * 0.2);
    }
    // Shoes
    ctx.fillStyle = COLORS.marioBrown;
    ctx.fillRect(2, h * 0.85, (w - 4) / 2 - 1, h * 0.15);
    ctx.fillRect(w / 2 + 1, h * 0.85, (w - 4) / 2 - 1, h * 0.15);
  }
  ctx.restore();
}

function drawGoomba(x, y, w, h, frame) {
  // Body
  ctx.fillStyle = COLORS.goomba;
  ctx.beginPath();
  ctx.ellipse(x + w / 2, y + h * 0.4, w / 2, h * 0.4, 0, 0, Math.PI * 2);
  ctx.fill();
  // Darker bottom
  ctx.fillStyle = COLORS.goombaDark;
  ctx.fillRect(x + 2, y + h * 0.55, w - 4, h * 0.25);
  // Feet
  ctx.fillStyle = '#000';
  if (frame % 2 === 0) {
    ctx.fillRect(x, y + h * 0.78, w / 2 - 2, h * 0.22);
    ctx.fillRect(x + w / 2 + 2, y + h * 0.78, w / 2 - 2, h * 0.22);
  } else {
    ctx.fillRect(x + 2, y + h * 0.78, w / 2 - 2, h * 0.22);
    ctx.fillRect(x + w / 2, y + h * 0.78, w / 2 - 2, h * 0.22);
  }
  // Eyes
  ctx.fillStyle = '#fff';
  ctx.fillRect(x + w * 0.2, y + h * 0.2, 8, 10);
  ctx.fillRect(x + w * 0.55, y + h * 0.2, 8, 10);
  ctx.fillStyle = '#000';
  ctx.fillRect(x + w * 0.3, y + h * 0.28, 4, 6);
  ctx.fillRect(x + w * 0.6, y + h * 0.28, 4, 6);
  // Angry eyebrows
  ctx.fillStyle = '#000';
  ctx.fillRect(x + w * 0.15, y + h * 0.15, 12, 3);
  ctx.fillRect(x + w * 0.55, y + h * 0.15, 12, 3);
}

function drawKoopa(x, y, w, h, frame) {
  // Shell
  ctx.fillStyle = COLORS.koopa;
  ctx.beginPath();
  ctx.ellipse(x + w / 2, y + h * 0.5, w * 0.45, h * 0.35, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = COLORS.koopaDark;
  ctx.beginPath();
  ctx.ellipse(x + w / 2, y + h * 0.55, w * 0.35, h * 0.22, 0, 0, Math.PI * 2);
  ctx.fill();
  // Head
  ctx.fillStyle = '#e8d040';
  ctx.beginPath();
  ctx.ellipse(x + w / 2, y + h * 0.15, w * 0.25, h * 0.18, 0, 0, Math.PI * 2);
  ctx.fill();
  // Eye
  ctx.fillStyle = '#fff';
  ctx.fillRect(x + w * 0.48, y + h * 0.08, 7, 8);
  ctx.fillStyle = '#000';
  ctx.fillRect(x + w * 0.52, y + h * 0.1, 4, 5);
  // Feet
  ctx.fillStyle = '#e8d040';
  if (frame % 2 === 0) {
    ctx.fillRect(x + 4, y + h * 0.82, 10, h * 0.18);
    ctx.fillRect(x + w - 14, y + h * 0.82, 10, h * 0.18);
  } else {
    ctx.fillRect(x + 6, y + h * 0.82, 10, h * 0.18);
    ctx.fillRect(x + w - 16, y + h * 0.82, 10, h * 0.18);
  }
}

function drawKoopaShell(x, y, w, h) {
  ctx.fillStyle = COLORS.koopa;
  ctx.beginPath();
  ctx.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = COLORS.koopaDark;
  ctx.beginPath();
  ctx.ellipse(x + w / 2, y + h * 0.55, w * 0.35, h * 0.3, 0, 0, Math.PI * 2);
  ctx.fill();
}

// ---- Level Data ----
// Tile types: 0=air, 1=ground, 2=brick, 3=question, 4=used, 5=pipe_tl, 6=pipe_tr, 7=pipe_bl, 8=pipe_br, 9=flagpole, 10=castle
const LEVEL_WIDTH = 220;
const LEVEL_HEIGHT = 15; // 15 rows of tiles

function createLevel() {
  const map = [];
  for (let y = 0; y < LEVEL_HEIGHT; y++) {
    map[y] = new Array(LEVEL_WIDTH).fill(0);
  }

  // Ground: rows 13-14 (bottom two rows)
  for (let x = 0; x < LEVEL_WIDTH; x++) {
    // Gaps
    if ((x >= 69 && x <= 70) || (x >= 86 && x <= 88) || (x >= 153 && x <= 155)) {
      continue;
    }
    map[13][x] = 1;
    map[14][x] = 1;
  }

  // Question blocks and bricks - area 1
  map[9][16] = 3; // question with coin
  map[9][20] = 2;
  map[9][21] = 3;
  map[9][22] = 2;
  map[9][23] = 3; // mushroom
  map[9][24] = 2;

  // Floating question block
  map[5][22] = 3;

  // Area 2 - more bricks and questions
  map[9][77] = 3;
  map[9][78] = 2;
  map[5][78] = 2;
  map[5][79] = 2;
  map[5][80] = 2;
  map[5][81] = 2;
  map[5][82] = 2;
  map[5][83] = 2;
  map[5][84] = 2;
  map[5][85] = 2;

  // Area 3
  map[5][91] = 2;
  map[5][92] = 2;
  map[5][93] = 2;
  map[5][94] = 3;
  map[9][94] = 2;
  map[9][95] = 2;
  map[9][100] = 3;
  map[9][101] = 3;
  map[9][106] = 3;
  map[9][109] = 3;
  map[9][109] = 3;
  map[5][109] = 2;
  map[5][110] = 2;
  map[5][111] = 2;

  // More bricks
  map[9][118] = 2;
  map[5][121] = 2;
  map[5][122] = 2;
  map[5][123] = 2;
  map[9][128] = 2;
  map[9][129] = 3;
  map[9][130] = 2;

  // Pipes
  // Pipe 1 (2 high)
  map[11][28] = 5; map[11][29] = 6;
  map[12][28] = 7; map[12][29] = 8;

  // Pipe 2 (3 high)
  map[10][38] = 5; map[10][39] = 6;
  map[11][38] = 7; map[11][39] = 8;
  map[12][38] = 7; map[12][39] = 8;

  // Pipe 3 (4 high)
  map[9][46] = 5; map[9][47] = 6;
  map[10][46] = 7; map[10][47] = 8;
  map[11][46] = 7; map[11][47] = 8;
  map[12][46] = 7; map[12][47] = 8;

  // Pipe 4
  map[9][57] = 5; map[9][58] = 6;
  map[10][57] = 7; map[10][58] = 8;
  map[11][57] = 7; map[11][58] = 8;
  map[12][57] = 7; map[12][58] = 8;

  // Pipe near end
  map[11][163] = 5; map[11][164] = 6;
  map[12][163] = 7; map[12][164] = 8;

  // Staircase near flag
  for (let step = 0; step < 8; step++) {
    for (let row = 12 - step; row <= 12; row++) {
      map[row][134 + step] = 1;
    }
  }

  // Staircase down
  for (let step = 0; step < 4; step++) {
    for (let row = 12 - (3 - step); row <= 12; row++) {
      map[row][143 + step] = 1;
    }
  }

  // Second staircase (near end)
  for (let step = 0; step < 9; step++) {
    for (let row = 12 - step; row <= 12; row++) {
      map[row][181 + step] = 1;
    }
  }

  // Flagpole
  for (let row = 3; row <= 12; row++) {
    map[row][198] = 9;
  }

  // Castle block area (simple)
  for (let cx = 202; cx <= 210; cx++) {
    for (let cy = 7; cy <= 12; cy++) {
      map[cy][cx] = 10;
    }
  }
  // Castle top
  for (let cx = 203; cx <= 209; cx++) {
    map[6][cx] = 10;
  }
  for (let cx = 204; cx <= 208; cx++) {
    map[5][cx] = 10;
  }
  // Castle door
  map[11][206] = 0;
  map[12][206] = 0;

  return map;
}

// ---- Entity classes ----
class Mario {
  constructor() { this.reset(); }
  reset() {
    this.x = 80;
    this.y = H - TILE * 2 - 40;
    this.w = 28;
    this.h = 36;
    this.vx = 0;
    this.vy = 0;
    this.dir = 1;
    this.big = false;
    this.onGround = false;
    this.frame = 0;
    this.frameTimer = 0;
    this.invincible = 0;
    this.dead = false;
    this.growing = 0;
  }
  makeBig() {
    if (!this.big) {
      this.big = true;
      this.h = 64;
      this.y -= 28;
      this.growing = 30;
    }
  }
  shrink() {
    if (this.big) {
      this.big = false;
      this.h = 36;
      this.invincible = 90;
    } else {
      this.die();
    }
  }
  die() {
    if (this.dead) return;
    this.dead = true;
    this.vy = -12;
    this.vx = 0;
    deathTimer = 90;
  }
}

class Enemy {
  constructor(x, y, type) {
    this.x = x;
    this.y = y;
    this.w = 36;
    this.h = type === 'koopa' ? 48 : 36;
    this.vx = -1.5;
    this.vy = 0;
    this.type = type;
    this.alive = true;
    this.stomped = false;
    this.stompTimer = 0;
    this.shell = false;
    this.shellMoving = false;
    this.frame = 0;
    this.frameTimer = 0;
    this.activated = false;
  }
}

class Item {
  constructor(x, y, type) {
    this.x = x;
    this.y = y;
    this.w = 30;
    this.h = 30;
    this.vy = -6;
    this.vx = type === 'mushroom' ? 2 : 0;
    this.type = type; // 'coin', 'mushroom'
    this.alive = true;
    this.timer = type === 'coin' ? 30 : 600;
    this.onGround = false;
  }
}

class Particle {
  constructor(x, y, vx, vy, color, life) {
    this.x = x; this.y = y;
    this.vx = vx; this.vy = vy;
    this.color = color;
    this.life = life;
    this.maxLife = life;
  }
}

// ---- Game objects ----
let mario, levelMap, enemies, items, particles, decorations;
let questionContents = {}; // key: "y,x" -> content type

function initGame() {
  mario = new Mario();
  levelMap = createLevel();
  enemies = [];
  items = [];
  particles = [];
  score = 0;
  coins = 0;
  timer = 400;
  cameraX = 0;

  // Set question block contents
  questionContents = {
    '9,16': 'coin', '9,21': 'coin', '9,23': 'mushroom',
    '5,22': 'coin', '9,77': 'coin', '9,94': 'coin',
    '9,100': 'mushroom', '9,101': 'coin', '9,106': 'coin',
    '9,109': 'coin', '9,129': 'mushroom',
  };

  // Enemies
  const enemyDefs = [
    [22, 'goomba'], [40, 'goomba'], [51, 'goomba'], [52.5, 'goomba'],
    [80, 'koopa'], [82, 'goomba'], [83.5, 'goomba'],
    [97, 'goomba'], [98.5, 'goomba'],
    [107, 'goomba'], [108.5, 'goomba'],
    [114, 'goomba'], [115.5, 'goomba'],
    [124, 'goomba'], [125.5, 'goomba'],
    [128, 'goomba'], [129.5, 'goomba'],
    [150, 'goomba'], [151.5, 'goomba'],
    [170, 'koopa'], [174, 'goomba'], [175.5, 'goomba'],
  ];
  for (const [ex, etype] of enemyDefs) {
    const ey = etype === 'koopa' ? H - TILE * 2 - 48 : H - TILE * 2 - 36;
    enemies.push(new Enemy(ex * TILE, ey, etype));
  }

  // Decorations (clouds, bushes, hills)
  decorations = [];
  for (let i = 0; i < 30; i++) {
    decorations.push({ type: 'cloud', x: i * 300 + Math.random() * 100, y: 40 + Math.random() * 60, w: 80 + Math.random() * 40 });
  }
  for (let i = 0; i < 40; i++) {
    decorations.push({ type: 'bush', x: i * 250 + Math.random() * 80, y: H - TILE * 2, w: 60 + Math.random() * 40 });
  }
  for (let i = 0; i < 20; i++) {
    decorations.push({ type: 'hill', x: i * 500 + Math.random() * 100, y: H - TILE * 2, w: 120 + Math.random() * 80 });
  }

  if (timerInterval) clearInterval(timerInterval);
  timerInterval = setInterval(() => {
    if (gameState === 'playing' && timer > 0) {
      timer--;
      if (timer <= 0) mario.die();
    }
  }, 1000);
}

// ---- Collision helpers ----
function getTile(px, py) {
  const tx = Math.floor(px / TILE);
  const ty = Math.floor(py / TILE);
  if (tx < 0 || tx >= LEVEL_WIDTH || ty < 0 || ty >= LEVEL_HEIGHT) return 0;
  return levelMap[ty][tx];
}

function isSolid(tile) {
  return tile === 1 || tile === 2 || tile === 3 || tile === 4 || tile === 10;
}

function isPipe(tile) {
  return tile >= 5 && tile <= 8;
}

function collidesWithMap(x, y, w, h) {
  // Check all four corners and mid-points
  const points = [
    [x + 2, y + 2], [x + w - 3, y + 2],
    [x + 2, y + h - 1], [x + w - 3, y + h - 1],
    [x + w / 2, y + 2], [x + w / 2, y + h - 1],
    [x + 2, y + h / 2], [x + w - 3, y + h / 2],
  ];
  for (const [px, py] of points) {
    const t = getTile(px, py);
    if (isSolid(t) || isPipe(t)) return true;
  }
  return false;
}

function hitBlock(tx, ty) {
  const tile = levelMap[ty][tx];
  const key = `${ty},${tx}`;

  if (tile === 3 && questionContents[key]) {
    const content = questionContents[key];
    levelMap[ty][tx] = 4;
    delete questionContents[key];

    if (content === 'coin') {
      coins++;
      score += 200;
      items.push(new Item(tx * TILE + 5, ty * TILE - 30, 'coin'));
    } else if (content === 'mushroom') {
      const m = new Item(tx * TILE + 5, (ty - 1) * TILE, 'mushroom');
      m.vy = 0;
      m.onGround = false;
      items.push(m);
      score += 1000;
    }
    // Bounce animation via particles
    for (let i = 0; i < 4; i++) {
      particles.push(new Particle(tx * TILE + 20, ty * TILE, (Math.random() - 0.5) * 3, -3 - Math.random() * 2, '#ffd700', 20));
    }
  } else if (tile === 2 && mario.big) {
    // Break brick
    levelMap[ty][tx] = 0;
    score += 50;
    for (let i = 0; i < 6; i++) {
      particles.push(new Particle(
        tx * TILE + Math.random() * TILE, ty * TILE + Math.random() * TILE,
        (Math.random() - 0.5) * 6, -4 - Math.random() * 4,
        COLORS.brick, 40
      ));
    }
  } else if (tile === 2) {
    // Small Mario bumps brick - bounce effect
    for (let i = 0; i < 2; i++) {
      particles.push(new Particle(tx * TILE + 20, ty * TILE, (Math.random() - 0.5) * 2, -2, '#aaa', 10));
    }
  }
}

// ---- Update functions ----
function updateMario() {
  if (mario.dead) {
    mario.vy += GRAVITY;
    mario.y += mario.vy;
    deathTimer--;
    if (deathTimer <= 0) {
      lives--;
      if (lives <= 0) {
        gameState = 'gameover';
      } else {
        gameState = 'dead';
        deathTimer = 60;
      }
    }
    return;
  }

  if (mario.growing > 0) {
    mario.growing--;
    return;
  }

  if (mario.invincible > 0) mario.invincible--;

  // Horizontal movement
  const speed = 0.5;
  const maxSpeed = 5;
  if (keys['ArrowLeft'] || keys['KeyA']) {
    mario.vx -= speed;
    mario.dir = -1;
  }
  if (keys['ArrowRight'] || keys['KeyD']) {
    mario.vx += speed;
    mario.dir = 1;
  }

  // Run
  const runMax = (keys['ShiftLeft'] || keys['ShiftRight']) ? 7 : maxSpeed;
  mario.vx = Math.max(-runMax, Math.min(runMax, mario.vx));

  if (!keys['ArrowLeft'] && !keys['KeyA'] && !keys['ArrowRight'] && !keys['KeyD']) {
    mario.vx *= FRICTION;
    if (Math.abs(mario.vx) < 0.2) mario.vx = 0;
  }

  // Jump
  if ((keys['Space'] || keys['ArrowUp'] || keys['KeyW']) && mario.onGround) {
    mario.vy = mario.big ? -13 : -12;
    mario.onGround = false;
  }

  // Variable jump height
  if (!(keys['Space'] || keys['ArrowUp'] || keys['KeyW']) && mario.vy < -4) {
    mario.vy = -4;
  }

  // Gravity
  mario.vy += GRAVITY;
  if (mario.vy > 15) mario.vy = 15;

  // Horizontal collision
  mario.x += mario.vx;
  if (mario.x < 0) mario.x = 0;
  if (mario.x < cameraX - 10) mario.x = cameraX - 10;

  if (collidesWithMap(mario.x, mario.y, mario.w, mario.h)) {
    if (mario.vx > 0) {
      mario.x = Math.floor((mario.x + mario.w) / TILE) * TILE - mario.w;
    } else {
      mario.x = Math.ceil(mario.x / TILE) * TILE;
    }
    mario.vx = 0;
  }

  // Vertical collision
  mario.y += mario.vy;
  mario.onGround = false;

  if (collidesWithMap(mario.x, mario.y, mario.w, mario.h)) {
    if (mario.vy > 0) {
      // Landing
      mario.y = Math.floor((mario.y + mario.h) / TILE) * TILE - mario.h;
      mario.vy = 0;
      mario.onGround = true;
    } else if (mario.vy < 0) {
      // Hit ceiling
      mario.y = Math.ceil(mario.y / TILE) * TILE;
      mario.vy = 0;
      // Check which block was hit
      const headTx = Math.floor((mario.x + mario.w / 2) / TILE);
      const headTy = Math.floor(mario.y / TILE);
      if (headTy >= 0 && headTy < LEVEL_HEIGHT) {
        hitBlock(headTx, headTy);
      }
    }
  }

  // Fall into pit
  if (mario.y > H + 50) {
    mario.die();
  }

  // Animation frame
  if (Math.abs(mario.vx) > 0.5) {
    mario.frameTimer++;
    if (mario.frameTimer > 6) {
      mario.frame++;
      mario.frameTimer = 0;
    }
  } else {
    mario.frame = 0;
  }

  // Flagpole check
  const marioTx = Math.floor((mario.x + mario.w / 2) / TILE);
  const marioTy = Math.floor((mario.y + mario.h / 2) / TILE);
  if (marioTy >= 0 && marioTy < LEVEL_HEIGHT && marioTx >= 0 && marioTx < LEVEL_WIDTH) {
    if (levelMap[marioTy][marioTx] === 9) {
      gameState = 'win';
      winTimer = 180;
      score += timer * 50;
    }
  }
}

function updateEnemies() {
  for (const e of enemies) {
    if (!e.alive) continue;

    // Activate when near camera
    if (!e.activated && e.x < cameraX + W + 100) {
      e.activated = true;
    }
    if (!e.activated) continue;

    if (e.stomped) {
      e.stompTimer--;
      if (e.stompTimer <= 0) e.alive = false;
      continue;
    }

    // Animation
    e.frameTimer++;
    if (e.frameTimer > 10) { e.frame++; e.frameTimer = 0; }

    // Movement
    if (e.shell && !e.shellMoving) {
      // Stationary shell
    } else {
      e.x += e.vx;
    }

    e.vy += GRAVITY;
    e.y += e.vy;

    // Ground collision
    if (collidesWithMap(e.x, e.y, e.w, e.h)) {
      if (e.vy > 0) {
        e.y = Math.floor((e.y + e.h) / TILE) * TILE - e.h;
        e.vy = 0;
      }
    }

    // Wall collision
    if (collidesWithMap(e.x, e.y, e.w, e.h)) {
      e.vx = -e.vx;
      e.x += e.vx * 2;
    }

    // Fall into pit
    if (e.y > H + 100) e.alive = false;

    // Mario collision
    if (!mario.dead && mario.invincible <= 0 && !e.stomped) {
      if (rectsOverlap(mario.x, mario.y, mario.w, mario.h, e.x, e.y, e.w, e.h)) {
        if (e.shell && !e.shellMoving) {
          // Kick shell
          e.shellMoving = true;
          e.vx = mario.x < e.x ? 6 : -6;
          score += 400;
        } else if (mario.vy > 0 && mario.y + mario.h - e.y < 20) {
          // Stomp
          mario.vy = -8;
          score += 100;
          if (e.type === 'koopa' && !e.shell) {
            e.shell = true;
            e.shellMoving = false;
            e.vx = 0;
            e.h = 32;
            e.y += 16;
          } else if (e.shell && e.shellMoving) {
            e.shellMoving = false;
            e.vx = 0;
          } else {
            e.stomped = true;
            e.stompTimer = 30;
            e.h = 16;
            e.y += 20;
          }
          // Stomp particles
          for (let i = 0; i < 4; i++) {
            particles.push(new Particle(e.x + e.w / 2, e.y, (Math.random() - 0.5) * 4, -3, '#fff', 15));
          }
        } else {
          // Hurt Mario
          mario.shrink();
        }
      }
    }

    // Shell kills other enemies
    if (e.shell && e.shellMoving) {
      for (const other of enemies) {
        if (other === e || !other.alive || other.stomped) continue;
        if (rectsOverlap(e.x, e.y, e.w, e.h, other.x, other.y, other.w, other.h)) {
          other.alive = false;
          score += 200;
          particles.push(new Particle(other.x + other.w / 2, other.y, 0, -5, '#fff', 20));
        }
      }
    }
  }
}

function updateItems() {
  for (const item of items) {
    if (!item.alive) continue;
    item.timer--;
    if (item.timer <= 0) { item.alive = false; continue; }

    if (item.type === 'coin') {
      item.y += item.vy;
      item.vy += 0.5;
      if (item.vy > 0) item.alive = false;
      continue;
    }

    // Mushroom physics
    item.vy += GRAVITY;
    item.y += item.vy;
    item.x += item.vx;

    if (collidesWithMap(item.x, item.y, item.w, item.h)) {
      if (item.vy > 0) {
        item.y = Math.floor((item.y + item.h) / TILE) * TILE - item.h;
        item.vy = 0;
        item.onGround = true;
      }
    }
    if (collidesWithMap(item.x, item.y, item.w, item.h)) {
      item.vx = -item.vx;
    }

    if (item.y > H + 50) { item.alive = false; continue; }

    // Collect
    if (!mario.dead && rectsOverlap(mario.x, mario.y, mario.w, mario.h, item.x, item.y, item.w, item.h)) {
      item.alive = false;
      if (item.type === 'mushroom') {
        mario.makeBig();
        score += 1000;
      }
    }
  }
}

function updateParticles() {
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.x += p.vx;
    p.y += p.vy;
    p.vy += 0.3;
    p.life--;
    if (p.life <= 0) particles.splice(i, 1);
  }
}

function rectsOverlap(x1, y1, w1, h1, x2, y2, w2, h2) {
  return x1 < x2 + w2 && x1 + w1 > x2 && y1 < y2 + h2 && y1 + h1 > y2;
}

// ---- Camera ----
function updateCamera() {
  const target = mario.x - W / 3;
  cameraX += (target - cameraX) * 0.1;
  if (cameraX < 0) cameraX = 0;
  const maxCam = LEVEL_WIDTH * TILE - W;
  if (cameraX > maxCam) cameraX = maxCam;
}

// ---- Drawing ----
function drawTile(tile, x, y) {
  switch (tile) {
    case 1: // Ground
      ctx.fillStyle = COLORS.groundTop;
      ctx.fillRect(x, y, TILE, 4);
      ctx.fillStyle = COLORS.ground;
      ctx.fillRect(x, y + 4, TILE, TILE - 4);
      // Texture
      ctx.fillStyle = '#b04000';
      ctx.fillRect(x + 5, y + 10, TILE - 10, 2);
      ctx.fillRect(x + 10, y + 22, TILE - 15, 2);
      break;

    case 2: // Brick
      ctx.fillStyle = COLORS.brick;
      ctx.fillRect(x, y, TILE, TILE);
      ctx.strokeStyle = COLORS.brickLine;
      ctx.lineWidth = 1;
      ctx.strokeRect(x + 1, y + 1, TILE - 2, TILE - 2);
      ctx.beginPath();
      ctx.moveTo(x, y + TILE / 2);
      ctx.lineTo(x + TILE, y + TILE / 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x + TILE / 2, y);
      ctx.lineTo(x + TILE / 2, y + TILE / 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x + TILE / 4, y + TILE / 2);
      ctx.lineTo(x + TILE / 4, y + TILE);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x + TILE * 3 / 4, y + TILE / 2);
      ctx.lineTo(x + TILE * 3 / 4, y + TILE);
      ctx.stroke();
      break;

    case 3: // Question block
      const pulse = Math.sin(Date.now() / 200) * 0.15 + 0.85;
      ctx.fillStyle = COLORS.question;
      ctx.fillRect(x, y, TILE, TILE);
      ctx.strokeStyle = '#c88000';
      ctx.lineWidth = 2;
      ctx.strokeRect(x + 1, y + 1, TILE - 2, TILE - 2);
      ctx.fillStyle = `rgba(255,255,255,${pulse * 0.8})`;
      ctx.font = 'bold 24px Arial';
      ctx.textAlign = 'center';
      ctx.fillText('?', x + TILE / 2, y + TILE * 0.72);
      ctx.textAlign = 'left';
      break;

    case 4: // Used block
      ctx.fillStyle = '#886644';
      ctx.fillRect(x, y, TILE, TILE);
      ctx.strokeStyle = '#664422';
      ctx.lineWidth = 1;
      ctx.strokeRect(x + 1, y + 1, TILE - 2, TILE - 2);
      break;

    case 5: // Pipe top-left
      ctx.fillStyle = COLORS.pipe;
      ctx.fillRect(x - 4, y, TILE + 4, TILE);
      ctx.fillStyle = COLORS.pipeDark;
      ctx.fillRect(x - 4, y, 6, TILE);
      ctx.fillStyle = '#40e840';
      ctx.fillRect(x + 6, y + 2, TILE - 10, 4);
      break;

    case 6: // Pipe top-right
      ctx.fillStyle = COLORS.pipe;
      ctx.fillRect(x, y, TILE + 4, TILE);
      ctx.fillStyle = COLORS.pipeDark;
      ctx.fillRect(x + TILE - 2, y, 6, TILE);
      ctx.fillStyle = '#40e840';
      ctx.fillRect(x + 4, y + 2, TILE - 10, 4);
      break;

    case 7: // Pipe body-left
      ctx.fillStyle = COLORS.pipe;
      ctx.fillRect(x, y, TILE, TILE);
      ctx.fillStyle = COLORS.pipeDark;
      ctx.fillRect(x, y, 6, TILE);
      break;

    case 8: // Pipe body-right
      ctx.fillStyle = COLORS.pipe;
      ctx.fillRect(x, y, TILE, TILE);
      ctx.fillStyle = COLORS.pipeDark;
      ctx.fillRect(x + TILE - 6, y, 6, TILE);
      break;

    case 9: // Flagpole
      ctx.fillStyle = COLORS.flagPole;
      ctx.fillRect(x + TILE / 2 - 3, y, 6, TILE);
      // Flag at top
      if (y <= 4 * TILE) {
        ctx.fillStyle = COLORS.flag;
        ctx.beginPath();
        ctx.moveTo(x + TILE / 2 + 3, y);
        ctx.lineTo(x + TILE / 2 + 30, y + 15);
        ctx.lineTo(x + TILE / 2 + 3, y + 30);
        ctx.fill();
      }
      // Ball on top
      if (y <= 3 * TILE + 5) {
        ctx.fillStyle = '#ffd700';
        ctx.beginPath();
        ctx.arc(x + TILE / 2, y, 6, 0, Math.PI * 2);
        ctx.fill();
      }
      break;

    case 10: // Castle
      ctx.fillStyle = COLORS.castle;
      ctx.fillRect(x, y, TILE, TILE);
      ctx.strokeStyle = '#777';
      ctx.lineWidth = 1;
      ctx.strokeRect(x + 1, y + 1, TILE - 2, TILE - 2);
      ctx.beginPath();
      ctx.moveTo(x, y + TILE / 2);
      ctx.lineTo(x + TILE, y + TILE / 2);
      ctx.stroke();
      break;
  }
}

function drawDecorations() {
  // Hills
  for (const d of decorations) {
    if (d.type !== 'hill') continue;
    const dx = d.x - cameraX;
    if (dx + d.w < -100 || dx > W + 100) continue;
    ctx.fillStyle = COLORS.hill;
    ctx.beginPath();
    ctx.ellipse(dx + d.w / 2, d.y, d.w / 2, d.w * 0.35, 0, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#00b000';
    ctx.beginPath();
    ctx.ellipse(dx + d.w / 2, d.y, d.w * 0.3, d.w * 0.2, 0, Math.PI, 0);
    ctx.fill();
  }

  // Bushes
  for (const d of decorations) {
    if (d.type !== 'bush') continue;
    const dx = d.x - cameraX;
    if (dx + d.w < -50 || dx > W + 50) continue;
    ctx.fillStyle = COLORS.bush;
    ctx.beginPath();
    ctx.ellipse(dx + d.w / 2, d.y, d.w / 2, 18, 0, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#00c800';
    ctx.beginPath();
    ctx.ellipse(dx + d.w / 2 - 10, d.y, d.w / 3, 14, 0, Math.PI, 0);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(dx + d.w / 2 + 10, d.y, d.w / 3, 14, 0, Math.PI, 0);
    ctx.fill();
  }

  // Clouds
  for (const d of decorations) {
    if (d.type !== 'cloud') continue;
    const dx = d.x - cameraX * 0.3; // Parallax
    if (dx + d.w < -100 || dx > W + 100) continue;
    ctx.fillStyle = COLORS.cloud;
    ctx.globalAlpha = 0.8;
    ctx.beginPath();
    ctx.ellipse(dx, d.y, d.w * 0.3, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(dx + d.w * 0.25, d.y - 8, d.w * 0.25, 20, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(dx + d.w * 0.5, d.y, d.w * 0.3, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
}

function draw() {
  // Sky
  ctx.fillStyle = COLORS.sky;
  ctx.fillRect(0, 0, W, H);

  if (gameState === 'title') {
    drawTitle();
    return;
  }

  if (gameState === 'gameover') {
    drawGameOver();
    return;
  }

  // Decorations (behind everything)
  drawDecorations();

  // Draw tiles
  const startTx = Math.floor(cameraX / TILE) - 1;
  const endTx = startTx + Math.ceil(W / TILE) + 2;
  for (let ty = 0; ty < LEVEL_HEIGHT; ty++) {
    for (let tx = startTx; tx <= endTx; tx++) {
      if (tx < 0 || tx >= LEVEL_WIDTH) continue;
      const tile = levelMap[ty][tx];
      if (tile !== 0) {
        drawTile(tile, tx * TILE - cameraX, ty * TILE);
      }
    }
  }

  // Items
  for (const item of items) {
    if (!item.alive) continue;
    const ix = item.x - cameraX;
    if (item.type === 'coin') {
      ctx.fillStyle = COLORS.coin;
      ctx.beginPath();
      ctx.ellipse(ix + 15, item.y + 15, 10, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffaa00';
      ctx.font = 'bold 14px Arial';
      ctx.textAlign = 'center';
      ctx.fillText('$', ix + 15, item.y + 20);
      ctx.textAlign = 'left';
    } else if (item.type === 'mushroom') {
      // Mushroom cap
      ctx.fillStyle = COLORS.mushroom;
      ctx.beginPath();
      ctx.ellipse(ix + 15, item.y + 10, 15, 12, 0, Math.PI, 0);
      ctx.fill();
      // White spots
      ctx.fillStyle = COLORS.mushroomSpot;
      ctx.beginPath();
      ctx.arc(ix + 8, item.y + 4, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(ix + 22, item.y + 4, 4, 0, Math.PI * 2);
      ctx.fill();
      // Stem
      ctx.fillStyle = '#f0e0c0';
      ctx.fillRect(ix + 8, item.y + 10, 14, 16);
      // Eyes
      ctx.fillStyle = '#000';
      ctx.fillRect(ix + 10, item.y + 14, 3, 4);
      ctx.fillRect(ix + 18, item.y + 14, 3, 4);
    }
  }

  // Enemies
  for (const e of enemies) {
    if (!e.alive || !e.activated) continue;
    const ex = e.x - cameraX;
    if (ex + e.w < -50 || ex > W + 50) continue;

    if (e.stomped) {
      // Flat goomba
      ctx.fillStyle = COLORS.goomba;
      ctx.fillRect(ex, e.y + e.h - 8, e.w, 8);
      ctx.fillStyle = '#000';
      ctx.fillRect(ex + 5, e.y + e.h - 6, 4, 2);
      ctx.fillRect(ex + e.w - 9, e.y + e.h - 6, 4, 2);
    } else if (e.shell) {
      drawKoopaShell(ex, e.y, e.w, e.h);
    } else if (e.type === 'koopa') {
      drawKoopa(ex, e.y, e.w, e.h, e.frame);
    } else {
      drawGoomba(ex, e.y, e.w, e.h, e.frame);
    }
  }

  // Mario
  if (!mario.dead || deathTimer > 0) {
    if (mario.invincible <= 0 || Math.floor(mario.invincible / 3) % 2 === 0) {
      drawMario(mario.x - cameraX, mario.y, mario.w, mario.h, mario.dir, mario.big, mario.frame);
    }
  }

  // Particles
  for (const p of particles) {
    ctx.fillStyle = p.color;
    ctx.globalAlpha = p.life / p.maxLife;
    ctx.fillRect(p.x - cameraX - 3, p.y - 3, 6, 6);
    ctx.globalAlpha = 1;
  }

  // Score popup
  if (gameState === 'win') {
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 48px Arial';
    ctx.textAlign = 'center';
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 4;
    ctx.strokeText('COURSE CLEAR!', W / 2, H / 2 - 40);
    ctx.fillText('COURSE CLEAR!', W / 2, H / 2 - 40);
    ctx.font = 'bold 28px Arial';
    ctx.strokeText(`SCORE: ${score}`, W / 2, H / 2 + 20);
    ctx.fillText(`SCORE: ${score}`, W / 2, H / 2 + 20);
    ctx.textAlign = 'left';
  }

  // Dead screen
  if (gameState === 'dead') {
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 36px Arial';
    ctx.textAlign = 'center';
    ctx.fillText(`LIVES: ${lives}`, W / 2, H / 2);
    ctx.textAlign = 'left';
  }

  // UI
  document.getElementById('score').textContent = String(score).padStart(6, '0');
  document.getElementById('coins').textContent = coins;
  document.getElementById('time').textContent = timer;
  document.getElementById('lives').textContent = lives;
}

function drawTitle() {
  ctx.fillStyle = COLORS.sky;
  ctx.fillRect(0, 0, W, H);

  // Ground
  for (let x = 0; x < W; x += TILE) {
    drawTile(1, x, H - TILE * 2);
    drawTile(1, x, H - TILE);
  }

  // Title
  ctx.fillStyle = '#e80000';
  ctx.font = 'bold 64px Arial';
  ctx.textAlign = 'center';
  ctx.strokeStyle = '#800000';
  ctx.lineWidth = 4;
  ctx.strokeText('SUPER MARIO', W / 2, 180);
  ctx.fillText('SUPER MARIO', W / 2, 180);

  ctx.fillStyle = '#ffd700';
  ctx.font = 'bold 48px Arial';
  ctx.strokeStyle = '#aa8800';
  ctx.strokeText('HTML5', W / 2, 240);
  ctx.fillText('HTML5', W / 2, 240);

  // Mario on title screen
  drawMario(W / 2 - 30, H - TILE * 2 - 60, 40, 55, 1, true, Math.floor(Date.now() / 300));

  // Instructions
  const blink = Math.sin(Date.now() / 400) > 0;
  if (blink) {
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 24px Arial';
    ctx.fillText('Press ENTER to Start', W / 2, 360);
  }

  ctx.fillStyle = '#ddd';
  ctx.font = '18px Arial';
  ctx.fillText('Arrow Keys / WASD: Move & Jump', W / 2, 420);
  ctx.fillText('Space: Jump  |  Shift: Run', W / 2, 450);
  ctx.textAlign = 'left';
}

function drawGameOver() {
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#e80000';
  ctx.font = 'bold 56px Arial';
  ctx.textAlign = 'center';
  ctx.fillText('GAME OVER', W / 2, H / 2 - 40);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 24px Arial';
  ctx.fillText(`Final Score: ${score}`, W / 2, H / 2 + 20);
  const blink = Math.sin(Date.now() / 400) > 0;
  if (blink) {
    ctx.fillText('Press ENTER to Restart', W / 2, H / 2 + 70);
  }
  ctx.textAlign = 'left';
}

// ---- Main Loop ----
function update() {
  if (gameState === 'title') {
    if (keys['Enter']) {
      gameState = 'playing';
      initGame();
    }
  } else if (gameState === 'playing') {
    updateMario();
    updateEnemies();
    updateItems();
    updateParticles();
    updateCamera();
  } else if (gameState === 'dead') {
    deathTimer--;
    if (deathTimer <= 0) {
      mario.reset();
      cameraX = 0;
      gameState = 'playing';
      timer = 400;
      // Re-init enemies
      initGame();
      // Keep score, coins, lives
    }
  } else if (gameState === 'win') {
    winTimer--;
    if (winTimer <= 0) {
      if (keys['Enter']) {
        gameState = 'title';
        lives = 3;
      }
    }
  } else if (gameState === 'gameover') {
    if (keys['Enter']) {
      gameState = 'title';
      lives = 3;
      score = 0;
      coins = 0;
    }
  }
}

function gameLoop() {
  update();
  draw();
  requestAnimationFrame(gameLoop);
}

// Start
gameLoop();
