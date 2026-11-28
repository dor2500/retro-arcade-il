export function initSnake({ stage, setScore, sfx }) {
  const canvas = document.createElement('canvas');
  canvas.width = 440;
  canvas.height = 440;
  stage.appendChild(canvas);
  const ctx = canvas.getContext('2d');

  const grid = 20;
  const cells = canvas.width / grid;
  let snake = [{ x: 10, y: 10 }, { x: 9, y: 10 }, { x: 8, y: 10 }];
  let dir = { x: 1, y: 0 };
  let nextDir = { x: 1, y: 0 };
  let food = spawnFood();
  let score = 0;
  let paused = false;
  let gameOver = false;
  let speed = 115;
  let lastTick = 0;
  let rafId = null;

  function spawnFood() {
    while (true) {
      const pos = {
        x: Math.floor(Math.random() * cells),
        y: Math.floor(Math.random() * cells)
      };
      if (!snake.some((s) => s.x === pos.x && s.y === pos.y)) return pos;
    }
  }

  function onKeyDown(e) {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
      e.preventDefault();
    }
    if (e.key === ' ') {
      if (gameOver) {
        snake = [{ x: 10, y: 10 }, { x: 9, y: 10 }, { x: 8, y: 10 }];
        dir = { x: 1, y: 0 };
        nextDir = { x: 1, y: 0 };
        food = spawnFood();
        score = 0;
        speed = 115;
        gameOver = false;
        setScore(0);
      } else {
        paused = !paused;
      }
      return;
    }

    const k = e.key.toLowerCase();
    if ((e.key === 'ArrowUp' || k === 'w') && dir.y !== 1) nextDir = { x: 0, y: -1 };
    else if ((e.key === 'ArrowDown' || k === 's') && dir.y !== -1) nextDir = { x: 0, y: 1 };
    else if ((e.key === 'ArrowLeft' || k === 'a') && dir.x !== 1) nextDir = { x: -1, y: 0 };
    else if ((e.key === 'ArrowRight' || k === 'd') && dir.x !== -1) nextDir = { x: 1, y: 0 };
  }

  window.addEventListener('keydown', onKeyDown);

  function update() {
    dir = nextDir;
    const head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };

    if (
      head.x < 0 ||
      head.x >= cells ||
      head.y < 0 ||
      head.y >= cells ||
      snake.some((s) => s.x === head.x && s.y === head.y)
    ) {
      gameOver = true;
      sfx.play('gameover');
      return;
    }

    snake.unshift(head);
    if (head.x === food.x && head.y === food.y) {
      score += 10;
      setScore(score);
      sfx.play('eat');
      food = spawnFood();
      speed = Math.max(58, speed - 2);
    } else {
      snake.pop();
    }
  }

  function draw() {
    ctx.fillStyle = '#07140d';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // subtle Nokia grid
    ctx.strokeStyle = 'rgba(56, 242, 139, 0.06)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= cells; i++) {
      ctx.beginPath();
      ctx.moveTo(i * grid, 0);
      ctx.lineTo(i * grid, canvas.height);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i * grid);
      ctx.lineTo(canvas.width, i * grid);
      ctx.stroke();
    }

    // Food
    ctx.fillStyle = '#ff2e97';
    ctx.beginPath();
    ctx.arc(food.x * grid + grid / 2, food.y * grid + grid / 2, grid / 2 - 2, 0, Math.PI * 2);
    ctx.fill();

    // Snake
    snake.forEach((seg, idx) => {
      ctx.fillStyle = idx === 0 ? '#38f28b' : '#16a34a';
      ctx.fillRect(seg.x * grid + 1, seg.y * grid + 1, grid - 2, grid - 2);
    });

    if (paused || gameOver) {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.65)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = gameOver ? '#ff2e97' : '#00f0ff';
      ctx.font = 'bold 28px Heebo, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(gameOver ? 'המשחק נגמר!' : 'מושהה', canvas.width / 2, canvas.height / 2 - 12);
      ctx.fillStyle = '#eef1ff';
      ctx.font = '16px Heebo, sans-serif';
      ctx.fillText(
        gameOver ? 'לחצו Space למשחק חדש' : 'לחצו Space להמשך',
        canvas.width / 2,
        canvas.height / 2 + 22
      );
    }
  }

  function loop(ts) {
    if (!paused && !gameOver && ts - lastTick >= speed) {
      update();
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
