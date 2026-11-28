'use strict';

const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');
const W = 800;
const H = 600;

// ── Input ─────────────────────────────────────────────────────────────────────
const keys = {};
const justPressed = {};

window.addEventListener('keydown', e => {
  justPressed[e.code] = !keys[e.code];
  keys[e.code] = true;
  if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code))
    e.preventDefault();
});
window.addEventListener('keyup', e => { keys[e.code] = false; });

function pressed(code) {
  const val = justPressed[code];
  justPressed[code] = false;
  return val;
}

// ── Utils ─────────────────────────────────────────────────────────────────────
const wrap  = (v, max) => ((v % max) + max) % max;
const dist  = (a, b)   => Math.hypot(a.x - b.x, a.y - b.y);
const rand  = (min, max) => min + Math.random() * (max - min);
const randInt = (min, max) => Math.floor(rand(min, max + 1));

// ── Bullet ────────────────────────────────────────────────────────────────────
class Bullet {
  constructor(x, y, angle) {
    this.x = x;
    this.y = y;
    const SPEED = 520;
    this.vx = Math.cos(angle) * SPEED;
    this.vy = Math.sin(angle) * SPEED;
    this.ttl  = 1.1;
    this.radius = 2;
    this.dead = false;
  }

  update(dt) {
    this.x = wrap(this.x + this.vx * dt, W);
    this.y = wrap(this.y + this.vy * dt, H);
    this.ttl -= dt;
    if (this.ttl <= 0) this.dead = true;
  }

  draw() {
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.fill();
  }
}

// ── Proyectil enemigo ─────────────────────────────────────────────────────────
class EnemyBullet {
  constructor(x, y, angle) {
    this.x = x;
    this.y = y;
    const SPEED = 210;
    this.vx = Math.cos(angle) * SPEED;
    this.vy = Math.sin(angle) * SPEED;
    this.ttl = 3;
    this.radius = 3;
    this.dead = false;
  }

  update(dt) {
    this.x = wrap(this.x + this.vx * dt, W);
    this.y = wrap(this.y + this.vy * dt, H);
    this.ttl -= dt;
    if (this.ttl <= 0) this.dead = true;
  }

  draw() {
    ctx.fillStyle = '#ff5a4d';
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.fill();
  }
}

// ── Asteroid ──────────────────────────────────────────────────────────────────
const RADII  = [0, 16, 30, 50];   // por tamaño 1, 2, 3
const SPEEDS = [0, 85, 55, 32];   // velocidad base por tamaño
const POINTS = [0, 100, 50, 20];  // puntos por tamaño

const ESTRELLA_SPEED_MULT = 3;    // la estrella fugaz va 3 veces más rápido
const ESTRELLA_TTL        = 5;    // segundos que tarda en apagarse
const ESTRELLA_MIN_GAP    = 12;   // segundos mínimos entre apariciones
const ESTRELLA_MAX_GAP    = 20;   // segundos máximos entre apariciones
const ESTRELLA_MARGIN     = 20;   // separación interior respecto al borde
const ESTRELLA_SAFE_DIST  = 130;  // separación de la nave al aparecer

class Asteroid {
  constructor(x, y, size = 3, estrella = false) {
    this.x    = x;
    this.y    = y;
    this.size = size;
    this.radius = RADII[size];
    this.estrella = estrella;
    this.ttl = ESTRELLA_TTL;
    this.life = ESTRELLA_TTL;
    this.dead = false;

    const angle = rand(0, Math.PI * 2);
    const speed = (SPEEDS[size] + rand(-15, 15)) * (estrella ? ESTRELLA_SPEED_MULT : 1);
    this.vx = Math.cos(angle) * speed;
    this.vy = Math.sin(angle) * speed;
    this.rotSpeed = rand(-1.2, 1.2);
    this.rot = rand(0, Math.PI * 2);

    // Polígono irregular
    const n = randInt(8, 13);
    this.verts = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      const r = this.radius * rand(0.6, 1.0);
      this.verts.push([Math.cos(a) * r, Math.sin(a) * r]);
    }
  }

  update(dt) {
    if (this.estrella) {
      this.ttl -= dt;
      if (this.ttl <= 0) this.dead = true;
    }
    this.x   = wrap(this.x + this.vx * dt, W);
    this.y   = wrap(this.y + this.vy * dt, H);
    this.rot += this.rotSpeed * dt;
  }

  split() {
    if (this.size <= 1) return [];
    return [
      new Asteroid(this.x, this.y, this.size - 1),
      new Asteroid(this.x, this.y, this.size - 1),
    ];
  }

  draw() {
    ctx.save();
    ctx.translate(this.x, this.y);

    const alpha = this.estrella ? Math.max(0, this.ttl / this.life) : 1;
    ctx.globalAlpha = this.estrella && alpha < 0.25 && Math.floor(this.ttl * 8) % 2 === 0
      ? 0.25 : alpha;

    if (this.estrella) {
      // Estela en sentido contrario al movimiento
      const speed = Math.hypot(this.vx, this.vy);
      const len = speed * 0.14;
      const ux = this.vx / speed;
      const uy = this.vy / speed;
      const grad = ctx.createLinearGradient(-ux * len, -uy * len, 0, 0);
      grad.addColorStop(0, 'rgba(255, 224, 102, 0)');
      grad.addColorStop(1, 'rgba(255, 224, 102, 0.9)');
      ctx.strokeStyle = grad;
      ctx.lineWidth   = 3;
      ctx.lineCap     = 'round';
      ctx.beginPath();
      ctx.moveTo(-ux * len, -uy * len);
      ctx.lineTo(0, 0);
      ctx.stroke();
      ctx.strokeStyle = '#ffe066';
      ctx.lineWidth   = 2;
    } else {
      ctx.strokeStyle = '#fff';
      ctx.lineWidth   = 1.5;
    }

    ctx.rotate(this.rot);
    ctx.lineJoin    = 'round';
    ctx.beginPath();
    ctx.moveTo(this.verts[0][0], this.verts[0][1]);
    for (let i = 1; i < this.verts.length; i++)
      ctx.lineTo(this.verts[i][0], this.verts[i][1]);
    ctx.closePath();
    ctx.stroke();
    ctx.restore();
  }
}

// ── Caza enemiga ──────────────────────────────────────────────────────────────
const CAZA_RADIUS     = 14;
const CAZA_SPEED      = 95;
const CAZA_TTL        = 9;    // segundos antes de retirarse
const CAZA_POINTS     = 150;
const CAZA_SHOOT_GAP  = 1.3;  // segundos entre disparos
const CAZA_MAX_ALIVE  = 2;    // como máximo simultáneas
const CAZA_MIN_GAP    = 12;   // segundos mínimos entre apariciones
const CAZA_MAX_GAP    = 18;   // segundos máximos entre apariciones
const CAZA_SAFE_DIST  = 170;  // separación de la nave al aparecer

class Caza {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    const angle = rand(0, Math.PI * 2);
    const speed = CAZA_SPEED * rand(0.8, 1.2);
    this.vx = Math.cos(angle) * speed;
    this.vy = Math.sin(angle) * speed;
    this.radius = CAZA_RADIUS;
    this.ttl = CAZA_TTL;
    this.shootTimer = rand(0.5, CAZA_SHOOT_GAP);
    this.rot = angle;
    this.dead = false;
  }

  update(dt) {
    this.ttl -= dt;
    if (this.ttl <= 0) this.dead = true;
    if (this.dead || ship.dead || state !== 'playing') return [];

    // Persecución usando la distancia corta del espacio envolvente
    let dx = ship.x - this.x;
    let dy = ship.y - this.y;
    if (dx >  W / 2) dx -= W; else if (dx < -W / 2) dx += W;
    if (dy >  H / 2) dy -= H; else if (dy < -H / 2) dy += H;
    const d = Math.hypot(dx, dy) || 1;
    const ux = dx / d;
    const uy = dy / d;

    const steer = Math.min(1, 2 * dt);
    this.vx += (ux * CAZA_SPEED - this.vx) * steer;
    this.vy += (uy * CAZA_SPEED - this.vy) * steer;
    this.x = wrap(this.x + this.vx * dt, W);
    this.y = wrap(this.y + this.vy * dt, H);
    this.rot = Math.atan2(this.vy, this.vx);

    this.shootTimer -= dt;
    if (this.shootTimer > 0) return [];
    this.shootTimer = CAZA_SHOOT_GAP;
    const nose = this.radius;
    return [new EnemyBullet(
      this.x + Math.cos(this.rot) * nose,
      this.y + Math.sin(this.rot) * nose,
      this.rot
    )];
  }

  draw() {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.rot);
    ctx.globalAlpha = this.ttl < 2 && Math.floor(this.ttl * 8) % 2 === 0 ? 0.35 : 1;
    ctx.strokeStyle = '#ff6b5e';
    ctx.fillStyle   = 'rgba(255, 107, 94, 0.18)';
    ctx.lineWidth   = 1.5;
    ctx.lineJoin    = 'round';
    ctx.beginPath();
    ctx.moveTo( 14,   0);   // nariz
    ctx.lineTo(-10, -10);
    ctx.lineTo( -5,   0);
    ctx.lineTo(-10,  10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
}

// ── Ship ──────────────────────────────────────────────────────────────────────
const LELOCIDAD_DURATION = 5;   // segundos
const LELOCIDAD_MULT     = 2;
const LELOCIDAD_COOLDOWN = 10;  // segundos
const ESCUDO_DURATION    = 6;   // segundos de protección
const ESCUDO_RADIUS      = 22;  // radio del anillo alrededor de la nave

class Ship {
  constructor() { this.reset(); }

  reset() {
    this.x      = W / 2;
    this.y      = H / 2;
    this.angle  = -Math.PI / 2;
    this.vx     = 0;
    this.vy     = 0;
    this.radius = 12;
    this.thrusting         = false;
    this.invincible        = 3;
    this.shootCooldown     = 0;
    this.lelocidadTimer    = 0;
    this.lelocidadCooldown = 0;
    this.boostSource       = null;
    this.shieldTimer       = 0;
    this.dead              = false;
  }

  update(dt) {
    if (this.dead) return;
    if (this.invincible    > 0) this.invincible    -= dt;
    if (this.shootCooldown > 0) this.shootCooldown -= dt;
    if (this.lelocidadTimer    > 0) this.lelocidadTimer    = Math.max(0, this.lelocidadTimer - dt);
    if (this.lelocidadCooldown > 0) this.lelocidadCooldown = Math.max(0, this.lelocidadCooldown - dt);
    if (this.shieldTimer       > 0) this.shieldTimer       = Math.max(0, this.shieldTimer - dt);

    const ROT   = 3.5;   // rad/s
    const THRUST = 260;  // px/s²
    const DRAG   = 0.987;
    const thrust = THRUST * (this.lelocidadTimer > 0 ? LELOCIDAD_MULT : 1);

    if (keys['ArrowLeft'])  this.angle -= ROT * dt;
    if (keys['ArrowRight']) this.angle += ROT * dt;

    this.thrusting = !!keys['ArrowUp'];
    if (this.thrusting) {
      this.vx += Math.cos(this.angle) * thrust * dt;
      this.vy += Math.sin(this.angle) * thrust * dt;
    }

    this.vx *= DRAG;
    this.vy *= DRAG;
    this.x = wrap(this.x + this.vx * dt, W);
    this.y = wrap(this.y + this.vy * dt, H);
  }

  activateLelocidad() {
    if (this.dead || this.lelocidadTimer > 0 || this.lelocidadCooldown > 0) return false;
    this.lelocidadTimer    = LELOCIDAD_DURATION;
    this.lelocidadCooldown = LELOCIDAD_COOLDOWN;
    this.boostSource       = 'lelocidad';
    return true;
  }

  applyVelocodad() {
    this.lelocidadTimer    = LELOCIDAD_DURATION;
    this.lelocidadCooldown = LELOCIDAD_COOLDOWN;
    this.boostSource       = 'velocodad';
  }

  applyEscudo() {
    this.shieldTimer = ESCUDO_DURATION;
  }

  tryShoot() {
    if (this.shootCooldown > 0 || this.dead) return [];
    this.shootCooldown = 0.2;
    const NOSE = 21;
    const ox = this.x + Math.cos(this.angle) * NOSE;
    const oy = this.y + Math.sin(this.angle) * NOSE;
    return [new Bullet(ox, oy, this.angle)];
  }

  draw() {
    if (this.dead) return;
    // Parpadeo durante invencibilidad de reaparición
    if (this.invincible > 0 && Math.floor(this.invincible * 8) % 2 === 0) return;

    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angle);
    ctx.strokeStyle = this.lelocidadTimer > 0 ? '#66e0ff' : '#fff';
    ctx.lineWidth   = 1.5;
    ctx.lineJoin    = 'round';

    // Silueta clásica: triángulo con muesca trasera
    ctx.beginPath();
    ctx.moveTo( 20,  0);   // nariz
    ctx.lineTo(-12, -9);   // ala izquierda
    ctx.lineTo( -7,  0);   // muesca trasera
    ctx.lineTo(-12,  9);   // ala derecha
    ctx.closePath();
    ctx.stroke();

    // Anillo del escudo
    if (this.shieldTimer > 0) {
      const alpha = 0.55 + 0.25 * Math.sin(this.shieldTimer * 8);
      ctx.save();
      ctx.strokeStyle = `rgba(0, 229, 255, ${alpha.toFixed(2)})`;
      ctx.lineWidth = 2;
      ctx.setLineDash([8, 6]);
      ctx.lineDashOffset = -this.shieldTimer * 24;
      ctx.beginPath();
      ctx.arc(0, 0, ESCUDO_RADIUS, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Llama del propulsor
    if (this.thrusting && Math.random() > 0.35) {
      ctx.beginPath();
      ctx.moveTo(-8, -4);
      ctx.lineTo(-8 - rand(6, 14), 0);
      ctx.lineTo(-8,  4);
      ctx.strokeStyle = 'rgba(255, 130, 0, 0.85)';
      ctx.stroke();
    }

    ctx.restore();
  }
}

// ── Power-up: velocodad ───────────────────────────────────────────────────────
const VELOCODAD_TTL       = 10;  // segundos que permanece en pantalla
const VELOCODAD_MIN_GAP   = 8;   // segundos mínimos entre apariciones
const VELOCODAD_MAX_GAP   = 15;  // segundos máximos entre apariciones
const VELOCODAD_MARGIN    = 40;  // separación de los bordes
const VELOCODAD_SAFE_DIST = 100; // separación de la nave al aparecer

class Velocodad {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.radius = 14;
    this.ttl = VELOCODAD_TTL;
    this.rot = rand(0, Math.PI * 2);
    this.dead = false;
  }

  update(dt) {
    this.ttl -= dt;
    this.rot += 1.6 * dt;
    if (this.ttl <= 0) this.dead = true;
  }

  draw() {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.rot);
    ctx.globalAlpha = this.ttl < 2 && Math.floor(this.ttl * 8) % 2 === 0 ? 0.25 : 1;
    ctx.strokeStyle = '#ff3df2';
    ctx.fillStyle   = '#ff3df2';
    ctx.lineWidth   = 2;
    ctx.lineJoin    = 'round';
    ctx.beginPath();
    ctx.moveTo( 0, -14);
    ctx.lineTo(14,   0);
    ctx.lineTo( 0,  14);
    ctx.lineTo(-14,  0);
    ctx.closePath();
    ctx.stroke();
    ctx.font = 'bold 14px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('V', 0, 0);
    ctx.restore();
  }
}

// ── Power-up: escudo ──────────────────────────────────────────────────────────
const ESCUDO_ITEM_TTL  = 10;  // segundos que permanece en pantalla
const ESCUDO_MIN_GAP   = 12;  // segundos mínimos entre apariciones
const ESCUDO_MAX_GAP   = 20;  // segundos máximos entre apariciones
const ESCUDO_SAFE_DIST = 100; // separación de la nave al aparecer

class Escudo {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.radius = 14;
    this.ttl = ESCUDO_ITEM_TTL;
    this.rot = 0;
    this.dead = false;
  }

  update(dt) {
    this.ttl -= dt;
    this.rot += 1.2 * dt;
    if (this.ttl <= 0) this.dead = true;
  }

  draw() {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.rot);
    ctx.globalAlpha = this.ttl < 2 && Math.floor(this.ttl * 8) % 2 === 0 ? 0.25 : 1;
    ctx.strokeStyle = '#00e5ff';
    ctx.fillStyle   = '#00e5ff';
    ctx.lineWidth   = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 13, -Math.PI * 0.75, Math.PI * 0.75);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, 9, 0, Math.PI * 2);
    ctx.stroke();
    ctx.font = 'bold 10px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('E', 0, 0);
    ctx.restore();
  }
}

// ── Partículas (explosión) ────────────────────────────────────────────────────
class Particle {
  constructor(x, y) {
    this.x  = x;
    this.y  = y;
    const angle = rand(0, Math.PI * 2);
    const speed = rand(30, 130);
    this.vx   = Math.cos(angle) * speed;
    this.vy   = Math.sin(angle) * speed;
    this.life = rand(0.4, 1.1);
    this.ttl  = this.life;
    this.dead = false;
  }

  update(dt) {
    this.x  += this.vx * dt;
    this.y  += this.vy * dt;
    this.ttl -= dt;
    if (this.ttl <= 0) this.dead = true;
  }

  draw() {
    const alpha = this.ttl / this.life;
    ctx.strokeStyle = `rgba(255,255,255,${alpha.toFixed(2)})`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(this.x, this.y);
    ctx.lineTo(this.x - this.vx * 0.05, this.y - this.vy * 0.05);
    ctx.stroke();
  }
}

// ── Estado del juego ──────────────────────────────────────────────────────────
let ship, bullets, asteroids, particles, velocodad, escudoItem, cazas, enemyBullets;
let score, lives, level;
let state;      // 'playing' | 'dead' | 'gameover'
let deadTimer, velocodadTimer, estrellaTimer, cazaTimer, escudoTimer;

function spawnAsteroids(count) {
  const SAFE_DIST = 130;
  for (let i = 0; i < count; i++) {
    let x, y;
    do {
      x = rand(0, W);
      y = rand(0, H);
    } while (Math.hypot(x - W / 2, y - H / 2) < SAFE_DIST);
    asteroids.push(new Asteroid(x, y, 3));
  }
}

function spawnVelocodad() {
  let x, y;
  do {
    x = rand(VELOCODAD_MARGIN, W - VELOCODAD_MARGIN);
    y = rand(VELOCODAD_MARGIN, H - VELOCODAD_MARGIN);
  } while (Math.hypot(x - ship.x, y - ship.y) < VELOCODAD_SAFE_DIST);
  velocodad = new Velocodad(x, y);
}

function resetVelocodad() {
  velocodad = null;
  velocodadTimer = rand(VELOCODAD_MIN_GAP, VELOCODAD_MAX_GAP);
}

function spawnEstrella() {
  for (let intento = 0; intento < 10; intento++) {
    // 0 = izquierda, 1 = derecha, 2 = arriba, 3 = abajo
    const lado = randInt(0, 3);
    const x = lado === 0 ? ESTRELLA_MARGIN
            : lado === 1 ? W - ESTRELLA_MARGIN
            : rand(ESTRELLA_MARGIN, W - ESTRELLA_MARGIN);
    const y = lado === 2 ? ESTRELLA_MARGIN
            : lado === 3 ? H - ESTRELLA_MARGIN
            : rand(ESTRELLA_MARGIN, H - ESTRELLA_MARGIN);

    // Rumbo hacia el lado opuesto, con una ligera desviación aleatoria
    const ang = [0, Math.PI, Math.PI / 2, -Math.PI / 2][lado] + rand(-0.35, 0.35);
    const estrella = new Asteroid(x, y, 1, true);
    const speed = Math.hypot(estrella.vx, estrella.vy);
    estrella.vx = Math.cos(ang) * speed;
    estrella.vy = Math.sin(ang) * speed;

    if (dist(estrella, ship) >= ESTRELLA_SAFE_DIST) {
      asteroids.push(estrella);
      return;
    }
  }
}

function resetEstrella() {
  estrellaTimer = rand(ESTRELLA_MIN_GAP, ESTRELLA_MAX_GAP);
}

function spawnEscudo() {
  let x, y;
  do {
    x = rand(VELOCODAD_MARGIN, W - VELOCODAD_MARGIN);
    y = rand(VELOCODAD_MARGIN, H - VELOCODAD_MARGIN);
  } while (dist({ x, y }, ship) < ESCUDO_SAFE_DIST);
  escudoItem = new Escudo(x, y);
}

function resetEscudoItem() {
  escudoItem = null;
  escudoTimer = rand(ESCUDO_MIN_GAP, ESCUDO_MAX_GAP);
}

function spawnCaza() {
  for (let intento = 0; intento < 10; intento++) {
    const lado = randInt(0, 3);
    const x = lado === 0 ? ESTRELLA_MARGIN
            : lado === 1 ? W - ESTRELLA_MARGIN
            : rand(ESTRELLA_MARGIN, W - ESTRELLA_MARGIN);
    const y = lado === 2 ? ESTRELLA_MARGIN
            : lado === 3 ? H - ESTRELLA_MARGIN
            : rand(ESTRELLA_MARGIN, H - ESTRELLA_MARGIN);

    if (dist({ x, y }, ship) >= CAZA_SAFE_DIST) {
      cazas.push(new Caza(x, y));
      return;
    }
  }
}

function resetCazaTimer() {
  cazaTimer = rand(CAZA_MIN_GAP, CAZA_MAX_GAP);
}

function initGame() {
  ship         = new Ship();
  bullets      = [];
  asteroids    = [];
  particles    = [];
  cazas        = [];
  enemyBullets = [];
  score  = 0;
  lives  = 3;
  level  = 1;
  state  = 'playing';
  spawnAsteroids(4);
  resetVelocodad();
  resetEscudoItem();
  resetEstrella();
  resetCazaTimer();
}

function nextLevel() {
  level++;
  bullets      = [];
  particles    = [];
  cazas        = [];
  enemyBullets = [];
  ship.reset();
  spawnAsteroids(3 + level);
  resetVelocodad();
  resetEscudoItem();
  resetEstrella();
  resetCazaTimer();
}

function explode(x, y, count = 8) {
  for (let i = 0; i < count; i++) particles.push(new Particle(x, y));
}

function killShip() {
  explode(ship.x, ship.y, 14);
  ship.dead = true;
  lives--;
  if (lives <= 0) {
    state = 'gameover';
  } else {
    state     = 'dead';
    deadTimer = 2;
  }
}

function updateEnemies(dt) {
  for (const c of cazas) enemyBullets.push(...c.update(dt));
  cazas = cazas.filter(c => !c.dead);
  enemyBullets.forEach(b => b.update(dt));
  enemyBullets = enemyBullets.filter(b => !b.dead);
}

// ── Update ────────────────────────────────────────────────────────────────────
function update(dt) {
  if (state === 'gameover') {
    if (pressed('Space')) initGame();
    particles.forEach(p => p.update(dt));
    particles = particles.filter(p => !p.dead);
    updateEnemies(dt);
    return;
  }

  if (state === 'dead') {
    deadTimer -= dt;
    particles.forEach(p => p.update(dt));
    particles = particles.filter(p => !p.dead);
    asteroids.forEach(a => a.update(dt));
    asteroids = asteroids.filter(a => !a.dead);
    updateEnemies(dt);
    if (deadTimer <= 0) { state = 'playing'; ship.reset(); }
    return;
  }

  // Disparar
  if (pressed('Space')) {
    bullets.push(...ship.tryShoot());
  }

  // LELOCIDAD: duplica el empuje durante 5 segundos
  if (pressed('KeyL')) ship.activateLelocidad();

  ship.update(dt);

  // Power-up velocodad: aparece al azar y se recoge al chocar con la nave
  if (velocodad) {
    velocodad.update(dt);
    if (velocodad.dead) {
      resetVelocodad();
    } else if (dist(ship, velocodad) < ship.radius + velocodad.radius) {
      explode(velocodad.x, velocodad.y, 8);
      ship.applyVelocodad();
      resetVelocodad();
    }
  } else {
    velocodadTimer -= dt;
    if (velocodadTimer <= 0) spawnVelocodad();
  }

  // Power-up escudo: al recogerlo protege durante unos segundos
  if (escudoItem) {
    escudoItem.update(dt);
    if (escudoItem.dead) {
      resetEscudoItem();
    } else if (dist(ship, escudoItem) < ship.radius + escudoItem.radius) {
      explode(escudoItem.x, escudoItem.y, 8);
      ship.applyEscudo();
      resetEscudoItem();
    }
  } else {
    escudoTimer -= dt;
    if (escudoTimer <= 0) spawnEscudo();
  }

  // Estrella fugaz: cruza la pantalla muy rápido y se apaga sola
  estrellaTimer -= dt;
  if (estrellaTimer <= 0) {
    spawnEstrella();
    resetEstrella();
  }

  // Cazas enemigos: aparecen periódicamente y disparan hacia la nave
  cazaTimer -= dt;
  if (cazaTimer <= 0) {
    if (cazas.length < CAZA_MAX_ALIVE) spawnCaza();
    resetCazaTimer();
  }

  bullets.forEach(b => b.update(dt));
  asteroids.forEach(a => a.update(dt));
  particles.forEach(p => p.update(dt));
  updateEnemies(dt);

  bullets   = bullets.filter(b => !b.dead);
  particles = particles.filter(p => !p.dead);

  // Bala vs asteroide
  const newAsteroids = [];
  for (const b of bullets) {
    for (const a of asteroids) {
      if (!a.dead && !b.dead && dist(b, a) < a.radius) {
        b.dead = true;
        a.dead = true;
        score += POINTS[a.size];
        explode(a.x, a.y, a.size * 5);
        newAsteroids.push(...a.split());
      }
    }
  }
  asteroids = asteroids.filter(a => !a.dead).concat(newAsteroids);
  bullets   = bullets.filter(b => !b.dead);

  // Bala vs caza
  for (const b of bullets) {
    for (const c of cazas) {
      if (!c.dead && !b.dead && dist(b, c) < c.radius) {
        b.dead = true;
        c.dead = true;
        score += CAZA_POINTS;
        explode(c.x, c.y, 10);
      }
    }
  }
  cazas   = cazas.filter(c => !c.dead);
  bullets = bullets.filter(b => !b.dead);

  // Proyectil enemigo vs nave (el escudo lo absorbe)
  for (const b of enemyBullets) {
    if (b.dead || dist(ship, b) >= ship.radius + b.radius) continue;
    b.dead = true;
    if (ship.shieldTimer > 0) {
      explode(b.x, b.y, 4);
    } else if (ship.invincible <= 0) {
      killShip();
      break;
    }
  }
  enemyBullets = enemyBullets.filter(b => !b.dead);

  // Nave vs asteroide / caza (el escudo los destruye sin quitar vida)
  if (ship.shieldTimer > 0) {
    for (const a of asteroids) {
      if (!a.dead && dist(ship, a) < ship.radius + a.radius * 0.82) {
        a.dead = true;
        explode(a.x, a.y, a.size * 5);
      }
    }
    for (const c of cazas) {
      if (!c.dead && dist(ship, c) < ship.radius + c.radius) {
        c.dead = true;
        explode(c.x, c.y, 10);
      }
    }
    asteroids = asteroids.filter(a => !a.dead);
    cazas     = cazas.filter(c => !c.dead);
  } else if (ship.invincible <= 0 && !ship.dead) {
    for (const a of asteroids) {
      if (dist(ship, a) < ship.radius + a.radius * 0.82) {
        killShip();
        break;
      }
    }
    if (!ship.dead) {
      for (const c of cazas) {
        if (dist(ship, c) < ship.radius + c.radius) {
          killShip();
          break;
        }
      }
    }
  }

  // Nivel completado
  if (asteroids.length === 0) nextLevel();
}

// ── Draw ──────────────────────────────────────────────────────────────────────
function drawLifeIcon(x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-Math.PI / 2);
  ctx.strokeStyle = '#fff';
  ctx.lineWidth   = 1.2;
  ctx.lineJoin    = 'round';
  ctx.beginPath();
  ctx.moveTo( 9,  0);
  ctx.lineTo(-6, -5);
  ctx.lineTo(-3,  0);
  ctx.lineTo(-6,  5);
  ctx.closePath();
  ctx.stroke();
  ctx.restore();
}

function drawHUD() {
  ctx.fillStyle = '#fff';
  ctx.font = '15px monospace';

  ctx.textAlign = 'left';
  ctx.fillText(`SCORE  ${score}`, 14, 26);

  if (state === 'playing') {
    if (ship.lelocidadTimer > 0) {
      const fromItem = ship.boostSource === 'velocodad';
      ctx.fillStyle = fromItem ? '#ff3df2' : '#66e0ff';
      ctx.fillText(`${fromItem ? 'VELOCODAD' : 'LELOCIDAD'} ${ship.lelocidadTimer.toFixed(1)}s`, 14, 46);
    } else if (ship.lelocidadCooldown > 0) {
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.fillText(`LELOCIDAD ${Math.ceil(ship.lelocidadCooldown)}s`, 14, 46);
    } else {
      ctx.fillStyle = '#7CFC00';
      ctx.fillText('LELOCIDAD [L] LISTO', 14, 46);
    }
    if (ship.shieldTimer > 0) {
      ctx.fillStyle = '#00e5ff';
      ctx.fillText(`ESCUDO ${ship.shieldTimer.toFixed(1)}s`, 14, 66);
    }
    ctx.fillStyle = '#fff';
  }

  ctx.textAlign = 'center';
  ctx.fillText(`NIVEL ${level}`, W / 2, 26);

  for (let i = 0; i < lives; i++)
    drawLifeIcon(W - 16 - i * 22, 18);

}

function drawOverlay(title, sub) {
  ctx.textAlign   = 'center';
  ctx.fillStyle   = '#fff';
  ctx.font        = 'bold 46px monospace';
  ctx.fillText(title, W / 2, H / 2 - 18);
  ctx.font        = '18px monospace';
  ctx.fillStyle   = 'rgba(255,255,255,0.65)';
  ctx.fillText(sub, W / 2, H / 2 + 22);
}

function draw() {
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, W, H);

  particles.forEach(p => p.draw());
  asteroids.forEach(a => a.draw());
  cazas.forEach(c => c.draw());
  bullets.forEach(b => b.draw());
  enemyBullets.forEach(b => b.draw());
  if (velocodad) velocodad.draw();
  if (escudoItem) escudoItem.draw();
  ship.draw();

  drawHUD();

  if (state === 'gameover')
    drawOverlay('GAME OVER', `PUNTAJE: ${score}   —   ESPACIO PARA REINICIAR`);
}

// ── Loop principal ────────────────────────────────────────────────────────────
let lastTime = null;

function loop(ts) {
  const dt = lastTime === null ? 0 : Math.min((ts - lastTime) / 1000, 0.05);
  lastTime = ts;
  update(dt);
  draw();
  requestAnimationFrame(loop);
}

initGame();
requestAnimationFrame(loop);
