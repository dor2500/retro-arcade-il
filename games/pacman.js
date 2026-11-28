export function initPacman({ stage, setScore, sfx }) {
  const canvas = document.createElement('canvas');
  const TILE = 24;
  // 19x19 classic-style maze: 1=wall, 0=dot, 2=power, 3=empty
  const BASE_MAP = [
    [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
    [1,2,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,2,1],
    [1,0,1,1,0,1,1,1,0,1,0,1,1,1,0,1,1,0,1],
    [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
    [1,0,1,1,0,1,0,1,1,1,1,1,0,1,0,1,1,0,1],
    [1,0,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0,0,1],
    [1,1,1,1,0,1,1,1,3,1,3,1,1,1,0,1,1,1,1],
    [3,3,3,1,0,1,3,3,3,3,3,3,3,1,0,1,3,3,3],
    [1,1,1,1,0,1,3,1,1,3,1,1,3,1,0,1,1,1,1],
    [3,0,0,0,0,3,3,1,3,3,3,1,3,3,0,0,0,0,3],
    [1,1,1,1,0,1,3,1,1,1,1,1,3,1,0,1,1,1,1],
    [3,3,3,1,0,1,3,3,3,3,3,3,3,1,0,1,3,3,3],
    [1,1,1,1,0,1,3,1,1,1,1,1,3,1,0,1,1,1,1],
    [1,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,1],
    [1,0,1,1,0,1,1,1,0,1,0,1,1,1,0,1,1,0,1],
    [1,2,0,1,0,0,0,0,0,3,0,0,0,0,0,1,0,2,1],
    [1,1,0,1,0,1,0,1,1,1,1,1,0,1,0,1,0,1,1],
    [1,0,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0,0,1],
    [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]
  ];
  const ROWS = BASE_MAP.length;
  const COLS = BASE_MAP[0].length;
  canvas.width = COLS * TILE;
  canvas.height = ROWS * TILE + 30;
  stage.appendChild(canvas);
  const ctx = canvas.getContext('2d');

  let map = BASE_MAP.map((r) => [...r]);
  let pac = { x: 9, y: 15, dx: 0, dy: 0, nextDx: 0, nextDy: 0 };
  let ghosts = [
    { x: 9, y: 9, dx: 1, dy: 0, color: '#ff2e97' },
    { x: 8, y: 9, dx: -1, dy: 0, color: '#00f0ff' },
    { x: 10, y: 9, dx: 0, dy: -1, color: '#fb923c' },
    { x: 9, y: 7, dx: 1, dy: 0, color: '#a855f7' }
  ];
  let score = 0;
  let lives = 3;
  let powerTimer = 0;
  let state = 'play'; // play | win | over
  let tickCount = 0;
  let lastTick = 0;
  let rafId = null;

  function canMove(x, y) {
    const wx = (x + COLS) % COLS;
    if (y < 0 || y >= ROWS) return false;
    return map[y][wx] !== 1;
  }

  function onKeyDown(e) {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) e.preventDefault();
    const k = e.key.toLowerCase();
    if (e.key === 'ArrowUp' || k === 'w') { pac.nextDx = 0; pac.nextDy = -1; }
    else if (e.key === 'ArrowDown' || k === 's') { pac.nextDx = 0; pac.nextDy = 1; }
    else if (e.key === 'ArrowLeft' || k === 'a') { pac.nextDx = -1; pac.nextDy = 0; }
    else if (e.key === 'ArrowRight' || k === 'd') { pac.nextDx = 1; pac.nextDy = 0; }
    else if (e.key === ' ' && state !== 'play') {
      map = BASE_MAP.map((r) => [...r]);
      score = 0;
      lives = 3;
      powerTimer = 0;
      state = 'play';
      setScore(0);
      resetPositions();
    }
  }
  window.addEventListener('keydown', onKeyDown);

  function resetPositions() {
    pac = { x: 9, y: 15, dx: 0, dy: 0, nextDx: 0, nextDy: 0 };
    ghosts[0] = { ...ghosts[0], x: 9, y: 9, dx: 1, dy: 0 };
    ghosts[1] = { ...ghosts[1], x: 8, y: 9, dx: -1, dy: 0 };
    ghosts[2] = { ...ghosts[2], x: 10, y: 9, dx: 0, dy: -1 };
    ghosts[3] = { ...ghosts[3], x: 9, y: 7, dx: 1, dy: 0 };
  }

  function step() {
    tickCount++;
    if (powerTimer > 0) powerTimer--;

    if (canMove(pac.x + pac.nextDx, pac.y + pac.nextDy)) {
      pac.dx = pac.nextDx;
      pac.dy = pac.nextDy;
    }
    if (canMove(pac.x + pac.dx, pac.y + pac.dy)) {
      pac.x = (pac.x + pac.dx + COLS) % COLS;
      pac.y += pac.dy;
    }

    const cell = map[pac.y][pac.x];
    if (cell === 0) {
      map[pac.y][pac.x] = 3;
      score += 10;
      setScore(score);
      sfx.play('eat');
    } else if (cell === 2) {
      map[pac.y][pac.x] = 3;
      score += 50;
      powerTimer = 38;
      setScore(score);
      sfx.play('power');
    }

    // Check remaining dots
    const dotsLeft = map.some((r) => r.some((v) => v === 0 || v === 2));
    if (!dotsLeft) {
      state = 'win';
      sfx.play('win');
      return;
    }

    // Move ghosts every tick (slightly slower when frightened)
    if (powerTimer === 0 || tickCount % 2 === 0) {
      ghosts.forEach((g) => {
        const dirs = [
          { dx: 1, dy: 0 },
          { dx: -1, dy: 0 },
          { dx: 0, dy: 1 },
          { dx: 0, dy: -1 }
        ].filter((d) => canMove(g.x + d.dx, g.y + d.dy));

        const nonReverse = dirs.filter((d) => !(d.dx === -g.dx && d.dy === -g.dy));
        const choices = nonReverse.length ? nonReverse : dirs;
        if (choices.length) {
          // 50% greedy chase (or flee if frightened), 50% random
          choices.sort((a, b) => {
            const da = Math.hypot((g.x + a.dx) - pac.x, (g.y + a.dy) - pac.y);
            const db = Math.hypot((g.x + b.dx) - pac.x, (g.y + b.dy) - pac.y);
            return powerTimer > 0 ? db - da : da - db;
          });
          const pick = Math.random() < 0.65 ? choices[0] : choices[Math.floor(Math.random() * choices.length)];
          g.dx = pick.dx;
          g.dy = pick.dy;
          g.x = (g.x + g.dx + COLS) % COLS;
          g.y += g.dy;
        }
      });
    }

    // Collisions
    for (const g of ghosts) {
      if (g.x === pac.x && g.y === pac.y) {
        if (powerTimer > 0) {
          score += 200;
          setScore(score);
          sfx.play('clear');
          g.x = 9;
          g.y = 9;
        } else {
          lives--;
          sfx.play('hit');
          if (lives <= 0) {
            state = 'over';
            sfx.play('gameover');
          } else {
            resetPositions();
          }
          break;
        }
      }
    }
  }

  function draw() {
    ctx.fillStyle = '#040611';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    for (let y = 0; y < ROWS; y++) {
      for (let x = 0; x < COLS; x++) {
        const v = map[y][x];
        if (v === 1) {
          ctx.fillStyle = '#1d4ed8';
          ctx.fillRect(x * TILE + 2, y * TILE + 2, TILE - 4, TILE - 4);
        } else if (v === 0) {
          ctx.fillStyle = '#ffd13b';
          ctx.beginPath();
          ctx.arc(x * TILE + TILE / 2, y * TILE + TILE / 2, 3, 0, Math.PI * 2);
          ctx.fill();
        } else if (v === 2) {
          ctx.fillStyle = '#ffd13b';
          ctx.beginPath();
          ctx.arc(x * TILE + TILE / 2, y * TILE + TILE / 2, 6.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    // Pac-Man
    const px = pac.x * TILE + TILE / 2;
    const py = pac.y * TILE + TILE / 2;
    const mouth = (tickCount % 2 === 0) ? 0.28 : 0.06;
    let angle = 0;
    if (pac.dx === -1) angle = Math.PI;
    else if (pac.dy === -1) angle = -Math.PI / 2;
    else if (pac.dy === 1) angle = Math.PI / 2;

    ctx.fillStyle = '#ffd13b';
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.arc(px, py, TILE / 2 - 2, angle + mouth, angle + Math.PI * 2 - mouth);
    ctx.closePath();
    ctx.fill();

    // Ghosts
    ghosts.forEach((g) => {
      const gx = g.x * TILE + TILE / 2;
      const gy = g.y * TILE + TILE / 2;
      ctx.fillStyle = powerTimer > 0 ? '#2563eb' : g.color;
      ctx.beginPath();
      ctx.arc(gx, gy - 2, TILE / 2 - 3, Math.PI, 0);
      ctx.lineTo(gx + TILE / 2 - 3, gy + TILE / 2 - 3);
      ctx.lineTo(gx - TILE / 2 + 3, gy + TILE / 2 - 3);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.fillRect(gx - 5, gy - 4, 3, 3);
      ctx.fillRect(gx + 2, gy - 4, 3, 3);
    });

    // Bottom status
    ctx.fillStyle = '#eef1ff';
    ctx.font = 'bold 14px Heebo, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`חיים: ${'💛'.repeat(lives)}`, 12, canvas.height - 8);

    if (state !== 'play') {
      ctx.fillStyle = 'rgba(0,0,0,0.72)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = state === 'win' ? '#38f28b' : '#ff2e97';
      ctx.font = 'bold 28px Heebo, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(state === 'win' ? 'ניצחתם את המבוך!' : 'הרוחות תפסו אתכם!', canvas.width / 2, canvas.height / 2 - 10);
      ctx.fillStyle = '#fff';
      ctx.font = '15px Heebo, sans-serif';
      ctx.fillText('לחצו Space למשחק חדש', canvas.width / 2, canvas.height / 2 + 24);
    }
  }

  function loop(ts) {
    if (state === 'play' && ts - lastTick >= 150) {
      step();
      lastTick = ts;
    }
    draw();
    rafId = requestAnimationFrame(loop);
  }
  rafId = requestAnimationFrame(loop);

  return () => {
    cancelAnimationFrame(rafId);
    window.removeEventListener('keydown', onKeyDown);
  };
}
