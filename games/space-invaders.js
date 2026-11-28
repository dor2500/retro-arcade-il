export function initSpaceInvaders({ stage, setScore, sfx }) {
  const canvas = document.createElement('canvas');
  canvas.width = 560;
  canvas.height = 460;
  stage.appendChild(canvas);
  const ctx = canvas.getContext('2d');

  let player = { x: 260, w: 38, h: 18 };
  let bullets = [];
  let enemyBullets = [];
  let enemies = [];
  let enemyDir = 1;
  let score = 0;
  let lives = 3;
  let wave = 1;
  let keys = {};
  let gameOver = false;
  let shootCooldown = 0;
  let rafId = null;

  function spawnWave() {
    enemies = [];
    const rows = 4;
    const cols = 9;
    const colors = ['#ff2e97', '#a855f7', '#00f0ff', '#38f28b'];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        enemies.push({
          x: 55 + c * 48,
          y: 48 + r * 36,
          w: 30,
          h: 22,
          color: colors[r % colors.length],
          alive: true
        });
      }
    }
    bullets = [];
    enemyBullets = [];
  }

  function onKeyDown(e) {
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', ' '].includes(e.key)) e.preventDefault();
    keys[e.key] = true;
    if (gameOver && e.key === ' ') {
      score = 0;
      lives = 3;
      wave = 1;
      gameOver = false;
      setScore(0);
      spawnWave();
    }
  }
  function onKeyUp(e) {
    keys[e.key] = false;
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  spawnWave();

  function update() {
    if (gameOver) return;

    if (keys['ArrowLeft'] || keys['a']) player.x -= 5.5;
    if (keys['ArrowRight'] || keys['d']) player.x += 5.5;
    player.x = Math.max(10, Math.min(canvas.width - player.w - 10, player.x));

    if (shootCooldown > 0) shootCooldown--;
    if ((keys[' '] || keys['ArrowUp']) && shootCooldown === 0) {
      bullets.push({ x: player.x + player.w / 2, y: canvas.height - 36, vy: -7.5 });
      shootCooldown = 16;
      sfx.play('shoot');
    }

    bullets = bullets.filter((b) => {
      b.y += b.vy;
      for (const e of enemies) {
        if (e.alive && b.x >= e.x && b.x <= e.x + e.w && b.y >= e.y && b.y <= e.y + e.h) {
          e.alive = false;
          score += 30;
          setScore(score);
          sfx.play('eat');
          return false;
        }
      }
      return b.y > 0;
    });

    const alive = enemies.filter((e) => e.alive);
    if (alive.length === 0) {
      wave++;
      sfx.play('win');
      spawnWave();
      return;
    }

    const speed = 1.0 + wave * 0.25 + (36 - alive.length) * 0.04;
    let hitEdge = false;
    alive.forEach((e) => {
      e.x += enemyDir * speed;
      if (e.x <= 8 || e.x + e.w >= canvas.width - 8) hitEdge = true;
    });
    if (hitEdge) {
      enemyDir *= -1;
      alive.forEach((e) => {
        e.y += 16;
        if (e.y + e.h >= canvas.height - 42) {
          gameOver = true;
          sfx.play('gameover');
        }
      });
    }

    if (Math.random() < 0.025 + wave * 0.005) {
      const shooter = alive[Math.floor(Math.random() * alive.length)];
      enemyBullets.push({ x: shooter.x + shooter.w / 2, y: shooter.y + shooter.h, vy: 4 + wave * 0.3 });
    }

    enemyBullets = enemyBullets.filter((b) => {
      b.y += b.vy;
      if (
        b.x >= player.x &&
        b.x <= player.x + player.w &&
        b.y >= canvas.height - 34 &&
        b.y <= canvas.height - 16
      ) {
        lives--;
        sfx.play('hit');
        if (lives <= 0) {
          gameOver = true;
          sfx.play('gameover');
        }
        return false;
      }
      return b.y < canvas.height;
    });
  }

  function draw() {
    ctx.fillStyle = '#050713';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Player ship
    ctx.fillStyle = '#00f0ff';
    ctx.fillRect(player.x, canvas.height - 30, player.w, 12);
    ctx.fillRect(player.x + player.w / 2 - 5, canvas.height - 38, 10, 8);

    // Enemies
    enemies.forEach((e) => {
      if (!e.alive) return;
      ctx.fillStyle = e.color;
      ctx.fillRect(e.x, e.y, e.w, e.h);
      ctx.fillStyle = '#050713';
      ctx.fillRect(e.x + 6, e.y + 6, 5, 5);
      ctx.fillRect(e.x + e.w - 11, e.y + 6, 5, 5);
    });

    ctx.fillStyle = '#ffd13b';
    bullets.forEach((b) => ctx.fillRect(b.x - 2, b.y, 4, 10));

    ctx.fillStyle = '#ff2e97';
    enemyBullets.forEach((b) => ctx.fillRect(b.x - 2, b.y, 4, 10));

    ctx.fillStyle = '#eef1ff';
    ctx.font = 'bold 14px Heebo, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`גל: ${wave}   |   חיים: ${'🚀'.repeat(lives)}`, 14, 24);

    if (gameOver) {
      ctx.fillStyle = 'rgba(0,0,0,0.72)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = '#ff2e97';
      ctx.font = 'bold 28px Heebo, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('הפולשים ניצחו!', canvas.width / 2, canvas.height / 2 - 10);
      ctx.fillStyle = '#fff';
      ctx.font = '15px Heebo, sans-serif';
      ctx.fillText('לחצו Space למשחק חדש', canvas.width / 2, canvas.height / 2 + 24);
    }
  }

  function loop() {
    update();
    draw();
    rafId = requestAnimationFrame(loop);
  }
  rafId = requestAnimationFrame(loop);

  return () => {
    cancelAnimationFrame(rafId);
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('keyup', onKeyUp);
  };
}
