export function initFrogger({ stage, setScore, sfx }) {
  const canvas = document.createElement('canvas');
  const CELL = 40;
  const COLS = 13;
  const ROWS = 11;
  canvas.width = COLS * CELL;
  canvas.height = ROWS * CELL;
  stage.appendChild(canvas);
  const ctx = canvas.getContext('2d');

  let frog = { x: 6, y: 10 };
  let score = 0;
  let lives = 3;
  let gameOver = false;
  let rafId = null;

  const lanes = [
    { row: 1, type: 'log', speed: 1.5, items: [1, 5, 9], w: 2.6, color: '#92400e' },
    { row: 2, type: 'log', speed: -2.0, items: [0, 4, 8], w: 2.2, color: '#78350f' },
    { row: 3, type: 'log', speed: 1.8, items: [2, 7, 11], w: 2.8, color: '#92400e' },
    { row: 4, type: 'log', speed: -1.4, items: [1, 6, 10], w: 2.4, color: '#78350f' },
    { row: 6, type: 'car', speed: -2.3, items: [1, 6, 10], w: 1.4, color: '#ff2e97' },
    { row: 7, type: 'car', speed: 2.8, items: [0, 5, 9], w: 1.8, color: '#ffd13b' },
    { row: 8, type: 'car', speed: -2.0, items: [2, 7, 11], w: 1.4, color: '#00f0ff' },
    { row: 9, type: 'car', speed: 2.2, items: [1, 5, 9], w: 1.6, color: '#a855f7' }
  ];

  // Convert item offsets to pixel x
  const entities = lanes.map((l) => ({
    ...l,
    objs: l.items.map((col) => ({ x: col * CELL, w: l.w * CELL }))
  }));

  function resetFrog() {
    frog = { x: 6, y: 10 };
  }

  function onKeyDown(e) {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) e.preventDefault();
    if (gameOver) {
      if (e.key === ' ') {
        score = 0;
        lives = 3;
        gameOver = false;
        setScore(0);
        resetFrog();
      }
      return;
    }

    const k = e.key.toLowerCase();
    let moved = false;
    if ((e.key === 'ArrowUp' || k === 'w') && frog.y > 0) { frog.y--; moved = true; }
    else if ((e.key === 'ArrowDown' || k === 's') && frog.y < ROWS - 1) { frog.y++; moved = true; }
    else if ((e.key === 'ArrowLeft' || k === 'a') && frog.x > 0) { frog.x--; moved = true; }
    else if ((e.key === 'ArrowRight' || k === 'd') && frog.x < COLS - 1) { frog.x++; moved = true; }

    if (moved) {
      sfx.play('blip');
      if (frog.y === 0) {
        score += 150;
        setScore(score);
        sfx.play('win');
        resetFrog();
      }
    }
  }
  window.addEventListener('keydown', onKeyDown);

  function loseLife() {
    lives--;
    sfx.play('hit');
    if (lives <= 0) {
      gameOver = true;
      sfx.play('gameover');
    } else {
      resetFrog();
    }
  }

  function update() {
    if (gameOver) return;

    for (const lane of entities) {
      lane.objs.forEach((o) => {
        o.x += lane.speed;
        if (lane.speed > 0 && o.x > canvas.width) o.x = -o.w;
        if (lane.speed < 0 && o.x + o.w < 0) o.x = canvas.width;
      });
    }

    const fx = frog.x * CELL + CELL / 2;
    const activeLane = entities.find((l) => l.row === frog.y);
    if (activeLane) {
      const hit = activeLane.objs.some((o) => fx >= o.x && fx <= o.x + o.w);
      if (activeLane.type === 'car' && hit) {
        loseLife();
      } else if (activeLane.type === 'log') {
        if (!hit) {
          loseLife();
        } else {
          frog.x += activeLane.speed / CELL;
          if (frog.x < 0 || frog.x >= COLS) loseLife();
        }
      }
    }
  }

  function draw() {
    // Goal row
    ctx.fillStyle = '#064e3b';
    ctx.fillRect(0, 0, canvas.width, CELL);
    // River
    ctx.fillStyle = '#0c4a6e';
    ctx.fillRect(0, CELL, canvas.width, CELL * 4);
    // Safe median
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(0, CELL * 5, canvas.width, CELL);
    // Road
    ctx.fillStyle = '#111827';
    ctx.fillRect(0, CELL * 6, canvas.width, CELL * 4);
    // Start
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(0, CELL * 10, canvas.width, CELL);

    entities.forEach((lane) => {
      lane.objs.forEach((o) => {
        ctx.fillStyle = lane.color;
        ctx.fillRect(o.x, lane.row * CELL + 6, o.w, CELL - 12);
      });
    });

    // Frog
    ctx.fillStyle = '#38f28b';
    ctx.beginPath();
    ctx.arc(frog.x * CELL + CELL / 2, frog.y * CELL + CELL / 2, 13, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#eef1ff';
    ctx.font = 'bold 14px Heebo, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`חיים: ${'🐸'.repeat(lives)}`, 10, 25);

    if (gameOver) {
      ctx.fillStyle = 'rgba(0,0,0,0.72)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = '#ff2e97';
      ctx.font = 'bold 28px Heebo, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('נגמרו החיים!', canvas.width / 2, canvas.height / 2 - 10);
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
  };
}
