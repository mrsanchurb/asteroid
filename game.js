// Game canvas and context
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

// Game state
const game = {
  score: 0,
  lives: 3,
  level: 1,
  isGameOver: false,
  isPaused: false,
  ship: null,
  asteroids: [],
  bullets: [],
  particles: [],
  stars: [],
  powerups: [],
  ufos: [],
};

// Sound effects
const sounds = {
  shoot: new Audio("sounds/shoot.wav"),
  explosion: new Audio("sounds/explosion.wav"),
  thrust: new Audio("sounds/thrust.wav"),
  background: new Audio("sounds/background.mp3"),
};
sounds.background.loop = true;
sounds.background.play(); // Start background music

// High scores
let highScores = JSON.parse(localStorage.getItem("asteroidsHighScores")) || [];
function saveHighScore(score) {
  highScores.push(score);
  highScores.sort((a, b) => b - a);
  highScores = highScores.slice(0, 5); // Top 5
  localStorage.setItem("asteroidsHighScores", JSON.stringify(highScores));
}

// Ship class
class Ship {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.angle = -Math.PI / 2; // Point upward
    this.rotation = 0;
    this.thrust = 0;
    this.velocity = { x: 0, y: 0 };
    this.radius = 15;
    this.invulnerable = true;
    this.invulnerableTime = 180; // 3 seconds at 60fps
  }

  update() {
    // Rotation
    this.angle += this.rotation;

    // Thrust
    if (this.thrust > 0) {
      this.velocity.x += Math.cos(this.angle) * 0.15;
      this.velocity.y += Math.sin(this.angle) * 0.15;
      sounds.thrust.play();
    }

    // Apply friction
    this.velocity.x *= 0.99;
    this.velocity.y *= 0.99;

    // Limit velocity
    const maxSpeed = 8;
    const speed = Math.sqrt(this.velocity.x ** 2 + this.velocity.y ** 2);
    if (speed > maxSpeed) {
      this.velocity.x = (this.velocity.x / speed) * maxSpeed;
      this.velocity.y = (this.velocity.y / speed) * maxSpeed;
    }

    // Update position
    this.x += this.velocity.x;
    this.y += this.velocity.y;

    // Wrap around screen
    if (this.x < 0) this.x = canvas.width;
    if (this.x > canvas.width) this.x = 0;
    if (this.y < 0) this.y = canvas.height;
    if (this.y > canvas.height) this.y = 0;

    // Update invulnerability
    if (this.invulnerable) {
      this.invulnerableTime--;
      if (this.invulnerableTime <= 0) {
        this.invulnerable = false;
      }
    }
  }

  draw() {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angle);

    // Draw ship (triangle) with gradient
    const gradient = ctx.createLinearGradient(0, -15, 0, 15);
    gradient.addColorStop(
      0,
      this.invulnerable && Math.floor(Date.now() / 100) % 2 ? "#666" : "#ccc"
    );
    gradient.addColorStop(
      0.5,
      this.invulnerable && Math.floor(Date.now() / 100) % 2 ? "#888" : "#fff"
    );
    gradient.addColorStop(
      1,
      this.invulnerable && Math.floor(Date.now() / 100) % 2 ? "#444" : "#aaa"
    );

    ctx.fillStyle = gradient;
    ctx.strokeStyle =
      this.invulnerable && Math.floor(Date.now() / 100) % 2 ? "#888" : "#fff";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(15, 0);
    ctx.lineTo(-10, -10);
    ctx.lineTo(-10, 10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Draw thrust flame
    if (this.thrust > 0 && Math.floor(Date.now() / 50) % 2) {
      ctx.fillStyle = "#ff6600";
      ctx.beginPath();
      ctx.moveTo(-10, -5);
      ctx.lineTo(-18, 0);
      ctx.lineTo(-10, 5);
      ctx.closePath();
      ctx.fill();
    }

    ctx.restore();
  }

  shoot() {
    const bullet = new Bullet(
      this.x + Math.cos(this.angle) * 15,
      this.y + Math.sin(this.angle) * 15,
      this.angle,
      this.velocity
    );
    game.bullets.push(bullet);
    sounds.shoot.play();
  }
}

// Bullet class
class Bullet {
  constructor(x, y, angle, shipVelocity) {
    this.x = x;
    this.y = y;
    this.velocity = {
      x: Math.cos(angle) * 10 + shipVelocity.x,
      y: Math.sin(angle) * 10 + shipVelocity.y,
    };
    this.life = 60; // Bullets last 1 second at 60fps
  }

  update() {
    this.x += this.velocity.x;
    this.y += this.velocity.y;
    this.life--;

    // Wrap around screen
    if (this.x < 0) this.x = canvas.width;
    if (this.x > canvas.width) this.x = 0;
    if (this.y < 0) this.y = canvas.height;
    if (this.y > canvas.height) this.y = 0;
  }

  draw() {
    ctx.fillStyle = "#fff";
    ctx.beginPath();
    ctx.arc(this.x, this.y, 2, 0, Math.PI * 2);
    ctx.fill();
  }

  isDead() {
    return this.life <= 0;
  }
}

// Asteroid class
class Asteroid {
  constructor(x, y, size) {
    this.x = x;
    this.y = y;
    this.size = size; // 1 = small, 2 = medium, 3 = large
    this.radius = size * 15;

    const angle = Math.random() * Math.PI * 2;
    const speed = (4 - size) * 0.5 + Math.random();
    this.velocity = {
      x: Math.cos(angle) * speed,
      y: Math.sin(angle) * speed,
    };

    this.rotation = (Math.random() - 0.5) * 0.05;
    this.angle = 0;

    // Random color
    this.hue = Math.random() * 360;

    // Generate random asteroid shape
    this.points = [];
    const numPoints = 8 + Math.floor(Math.random() * 4);
    for (let i = 0; i < numPoints; i++) {
      const angle = (i / numPoints) * Math.PI * 2;
      const distance = this.radius * (0.7 + Math.random() * 0.3);
      this.points.push({
        x: Math.cos(angle) * distance,
        y: Math.sin(angle) * distance,
      });
    }
  }

  update() {
    this.x += this.velocity.x;
    this.y += this.velocity.y;
    this.angle += this.rotation;

    // Wrap around screen
    if (this.x < -this.radius) this.x = canvas.width + this.radius;
    if (this.x > canvas.width + this.radius) this.x = -this.radius;
    if (this.y < -this.radius) this.y = canvas.height + this.radius;
    if (this.y > canvas.height + this.radius) this.y = -this.radius;
  }

  draw() {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angle);

    // Create radial gradient for texture with random color
    const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, this.radius);
    gradient.addColorStop(0, `hsl(${this.hue}, 70%, 60%)`);
    gradient.addColorStop(0.7, `hsl(${this.hue}, 50%, 40%)`);
    gradient.addColorStop(1, `hsl(${this.hue}, 30%, 20%)`);

    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.moveTo(this.points[0].x, this.points[0].y);
    for (let i = 1; i < this.points.length; i++) {
      ctx.lineTo(this.points[i].x, this.points[i].y);
    }
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = `hsl(${this.hue}, 30%, 20%)`;
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.restore();
  }

  split() {
    const newAsteroids = [];
    if (this.size > 1) {
      // Create 2 smaller asteroids
      for (let i = 0; i < 2; i++) {
        newAsteroids.push(new Asteroid(this.x, this.y, this.size - 1));
      }
    }
    return newAsteroids;
  }

  getPoints() {
    return [100, 50, 20][this.size - 1];
  }
}

// Particle class for explosions
class Particle {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    const angle = Math.random() * Math.PI * 2;
    const speed = Math.random() * 3 + 1;
    this.velocity = {
      x: Math.cos(angle) * speed,
      y: Math.sin(angle) * speed,
    };
    this.life = 30;
    this.maxLife = 30;
  }

  update() {
    this.x += this.velocity.x;
    this.y += this.velocity.y;
    this.life--;
  }

  draw() {
    const alpha = this.life / this.maxLife;
    ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
    ctx.beginPath();
    ctx.arc(this.x, this.y, 2, 0, Math.PI * 2);
    ctx.fill();
  }

  isDead() {
    return this.life <= 0;
  }
}

// Star class for background
class Star {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.size = Math.random() * 2 + 1; // Size between 1-3 pixels
    this.brightness = Math.random() * 0.8 + 0.2; // Brightness between 0.2-1.0
    this.twinkleSpeed = Math.random() * 0.02 + 0.01; // Twinkle speed
    this.twinkleOffset = Math.random() * Math.PI * 2; // Random starting phase
  }

  update() {
    // Stars twinkle by changing brightness over time
    this.twinkleOffset += this.twinkleSpeed;
  }

  draw() {
    const currentBrightness =
      this.brightness * (0.5 + 0.5 * Math.sin(this.twinkleOffset));
    ctx.fillStyle = `rgba(255, 255, 255, ${currentBrightness})`;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    ctx.fill();
  }
}

// PowerUp class
class PowerUp {
  constructor(x, y, type) {
    this.x = x;
    this.y = y;
    this.type = type; // 'shield', 'multishot'
    this.radius = 10;
  }
  update() {
    // Similar to Asteroid update, but maybe slower
    // For now, no movement
  }
  draw() {
    ctx.fillStyle = "#ff0";
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.fill();
  }
}

// UFO class
class UFO {
  constructor() {
    this.x = Math.random() * canvas.width;
    this.y = 0;
    this.velocity = { x: 2, y: 1 };
    this.radius = 20;
  }
  update() {
    this.x += this.velocity.x;
    this.y += this.velocity.y;
    // Wrap screen
    if (this.x < 0) this.x = canvas.width;
    if (this.x > canvas.width) this.x = 0;
    if (this.y < 0) this.y = canvas.height;
    if (this.y > canvas.height) this.y = 0;
    // Occasionally shoot
    if (Math.random() < 0.005) this.shoot();
  }
  draw() {
    ctx.strokeStyle = "#f00";
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.stroke();
  }
  shoot() {
    // Similar to Ship.shoot()
    const bullet = new Bullet(
      this.x,
      this.y + this.radius,
      Math.PI / 2, // Downward
      { x: 0, y: 0 }
    );
    game.bullets.push(bullet);
  }
}

// Keyboard input
const keys = {};

document.addEventListener("keydown", (e) => {
  keys[e.key] = true;

  if (e.key === " " && !game.isPaused) {
    e.preventDefault();
    if (game.isGameOver) {
      resetGame();
    } else if (game.ship) {
      game.ship.shoot();
    }
  }

  if (e.key === "p" || e.key === "P") {
    e.preventDefault();
    if (!game.isGameOver) {
      game.isPaused = !game.isPaused;
    }
  }
});

document.addEventListener("keyup", (e) => {
  keys[e.key] = false;
});

// Collision detection
function checkCollision(obj1, obj2, radius1, radius2) {
  const dx = obj1.x - obj2.x;
  const dy = obj1.y - obj2.y;
  const distance = Math.sqrt(dx * dx + dy * dy);
  return distance < radius1 + radius2;
}

// Create explosion particles
function createExplosion(x, y, count = 10) {
  for (let i = 0; i < count; i++) {
    game.particles.push(new Particle(x, y));
  }
  sounds.explosion.play();
}

// Initialize starfield background
function initStars() {
  game.stars = [];
  const starCount = 150; // Number of stars

  for (let i = 0; i < starCount; i++) {
    const x = Math.random() * canvas.width;
    const y = Math.random() * canvas.height;
    game.stars.push(new Star(x, y));
  }
}

// Initialize level
function initLevel() {
  game.asteroids = [];
  game.powerups = [];
  game.ufos = [];
  const asteroidCount = 3 + game.level;

  for (let i = 0; i < asteroidCount; i++) {
    let x, y;
    // Spawn asteroids away from ship
    do {
      x = Math.random() * canvas.width;
      y = Math.random() * canvas.height;
    } while (
      game.ship &&
      Math.sqrt((x - game.ship.x) ** 2 + (y - game.ship.y) ** 2) < 150
    );

    game.asteroids.push(new Asteroid(x, y, 3));
  }
}

// Reset game
function resetGame() {
  game.score = 0;
  game.lives = 3;
  game.level = 1;
  game.isGameOver = false;
  game.ship = new Ship(canvas.width / 2, canvas.height / 2);
  game.bullets = [];
  game.particles = [];
  game.powerups = [];
  game.ufos = [];
  initStars();
  initLevel();
  updateUI();
  document.getElementById("gameOver").style.display = "none";
}

// Update UI
function updateUI() {
  document.getElementById("score").textContent = `Score: ${game.score}`;
  document.getElementById("lives").textContent = `Lives: ${game.lives}`;
  document.getElementById("level").textContent = `Level: ${game.level}`;
}

// Game loop
function gameLoop() {
  // Clear canvas
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Update and draw stars
  game.stars.forEach((star) => {
    star.update();
    star.draw();
  });

  if (game.isPaused) {
    ctx.fillStyle = "#fff";
    ctx.font = "48px Courier New";
    ctx.textAlign = "center";
    ctx.fillText("PAUSED", canvas.width / 2, canvas.height / 2);
    requestAnimationFrame(gameLoop);
    return;
  }

  if (game.isGameOver) {
    // Draw game over screen
    ctx.fillStyle = "#fff";
    ctx.font = "48px Courier New";
    ctx.textAlign = "center";
    ctx.fillText("GAME OVER", canvas.width / 2, canvas.height / 2);
    ctx.font = "24px Courier New";
    ctx.fillText(
      `Final Score: ${game.score}`,
      canvas.width / 2,
      canvas.height / 2 + 50
    );
    ctx.font = "18px Courier New";
    highScores.forEach((score, i) => {
      ctx.fillText(
        `${i + 1}. ${score}`,
        canvas.width / 2,
        canvas.height / 2 + 80 + i * 20
      );
    });
    requestAnimationFrame(gameLoop);
    return;
  }

  // Update ship
  if (game.ship) {
    game.ship.rotation = 0;
    game.ship.thrust = 0;

    if (keys["ArrowLeft"]) game.ship.rotation = -0.08;
    if (keys["ArrowRight"]) game.ship.rotation = 0.08;
    if (keys["ArrowUp"]) game.ship.thrust = 1;

    game.ship.update();
    game.ship.draw();
  }

  // Update and draw bullets
  game.bullets = game.bullets.filter((bullet) => {
    bullet.update();
    bullet.draw();
    return !bullet.isDead();
  });

  // Update and draw asteroids
  game.asteroids.forEach((asteroid) => {
    asteroid.update();
    asteroid.draw();
  });

  // Update and draw powerups
  game.powerups.forEach((powerup) => {
    powerup.update();
    powerup.draw();
  });

  // Update and draw ufos
  game.ufos.forEach((ufo) => {
    ufo.update();
    ufo.draw();
  });

  // Spawn UFO if score > 1000 and no UFOs
  if (game.score > 1000 && game.ufos.length === 0) {
    game.ufos.push(new UFO());
  }

  // Update and draw particles
  game.particles = game.particles.filter((particle) => {
    particle.update();
    particle.draw();
    return !particle.isDead();
  });

  // Check bullet-asteroid collisions
  for (let i = game.bullets.length - 1; i >= 0; i--) {
    const bullet = game.bullets[i];
    for (let j = game.asteroids.length - 1; j >= 0; j--) {
      const asteroid = game.asteroids[j];
      if (checkCollision(bullet, asteroid, 2, asteroid.radius)) {
        // Remove bullet
        game.bullets.splice(i, 1);

        // Split asteroid
        const newAsteroids = asteroid.split();
        game.asteroids.splice(j, 1);
        game.asteroids.push(...newAsteroids);

        // Update score
        game.score += asteroid.getPoints();
        updateUI();

        // Create explosion
        createExplosion(asteroid.x, asteroid.y, 8);

        // Possibly spawn powerup
        if (Math.random() < 0.1) {
          game.powerups.push(new PowerUp(asteroid.x, asteroid.y, "shield"));
        }
        break;
      }
    }
    // Check bullet-ufo collisions
    if (i >= game.bullets.length) continue; // Bullet might be removed
    for (let j = game.ufos.length - 1; j >= 0; j--) {
      const ufo = game.ufos[j];
      if (checkCollision(bullet, ufo, 2, ufo.radius)) {
        // Remove bullet and ufo
        game.bullets.splice(i, 1);
        game.ufos.splice(j, 1);
        // Update score
        game.score += 200;
        updateUI();
        // Create explosion
        createExplosion(ufo.x, ufo.y, 15);
        break;
      }
    }
  }

  // Check ship-asteroid collisions
  if (game.ship && !game.ship.invulnerable) {
    for (let i = game.asteroids.length - 1; i >= 0; i--) {
      const asteroid = game.asteroids[i];
      if (
        checkCollision(game.ship, asteroid, game.ship.radius, asteroid.radius)
      ) {
        // Destroy ship
        createExplosion(game.ship.x, game.ship.y, 20);
        game.lives--;
        updateUI();

        if (game.lives > 0) {
          // Respawn ship
          game.ship = new Ship(canvas.width / 2, canvas.height / 2);
        } else {
          // Game over
          game.ship = null;
          game.isGameOver = true;
          saveHighScore(game.score);
          document.getElementById("gameOver").style.display = "block";
        }
        break;
      }
    }
  }

  // Check ship-ufo collisions
  if (game.ship && !game.ship.invulnerable) {
    for (let i = game.ufos.length - 1; i >= 0; i--) {
      const ufo = game.ufos[i];
      if (checkCollision(game.ship, ufo, game.ship.radius, ufo.radius)) {
        // Destroy ship
        createExplosion(game.ship.x, game.ship.y, 20);
        game.lives--;
        updateUI();

        if (game.lives > 0) {
          // Respawn ship
          game.ship = new Ship(canvas.width / 2, canvas.height / 2);
        } else {
          // Game over
          game.ship = null;
          game.isGameOver = true;
          saveHighScore(game.score);
          document.getElementById("gameOver").style.display = "block";
        }
        break;
      }
    }
  }

  // Check ship-powerup collisions
  if (game.ship) {
    for (let i = game.powerups.length - 1; i >= 0; i--) {
      const powerup = game.powerups[i];
      if (
        checkCollision(game.ship, powerup, game.ship.radius, powerup.radius)
      ) {
        // Apply powerup effect
        if (powerup.type === "shield") {
          game.ship.invulnerable = true;
          game.ship.invulnerableTime = 300; // 5 seconds
        }
        // Remove powerup
        game.powerups.splice(i, 1);
      }
    }
  }

  // Check if level is complete
  if (game.asteroids.length === 0 && !game.isGameOver) {
    game.level++;
    updateUI();
    initLevel();
  }

  requestAnimationFrame(gameLoop);
}

// Start the game
resetGame();
gameLoop();
