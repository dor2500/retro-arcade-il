export function initBreakout({ stage, setScore, sfx }) {
  const canvas = document.createElement('canvas');
  canvas.width = 560;
  canvas.height = 440;
  stage.appendChild(canvas);
  const ctx = canvas.getContext('2d');

  let paddle = { x: 230, w: 100, h: 14 };
  let ball = { x: 280, y: 390, vx: 4.2, vy: -4.2, r: 8, stuck: true };
  let score = 0;
  let lives = 3;
  let level = 1;
  let keys = {};
  let powerups = [];
  let state = 'play'; // play | over | win
  let rafId = null;

  const rowColors = ['#ff2e97', '#fb923c', '#ffd13b', '#38f28b', '#00f0ff'];
  let bricks = [];

  function buildBricks() {
    bricks = [];
    const rows = Math.min(6, 4 + level);
    const cols = 8;
    const bw = 60;
    const bh = 20;
    const gap = 6;
    const offsetX = 19;
    const offsetY = 44;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        bricks.push({
          x: offsetX + c * (bw + gap),
          y: offsetY + r * (bh + gap),
          w: bw,
          h: bh,
          color: rowColors[r % rowColors.length],
          alive: true
        });
      }
    }
  }

  function resetBall() {
    ball = {
      x: paddle.x + paddle.w / 2,
      y: canvas.height - 38,
      vx: (Math.random() > 0.5 ? 1 : -1) * (4 + level * 0.4),
      vy: -(4.2 + level * 0.4),
      r: 8,
      stuck: true
    };
  }

  function onMouseMove(e) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const mx = (e.clientX - rect.left) * scaleX;
    paddle.x = Math.max(0, Math.min(canvas.width - paddle.w, mx - paddle.w / 2));
  }

  function onClick() {
    if (state !== 'play') {
      score = 0;
      lives = 3;
      level = 1;
      paddle.w = 100;
      state = 'play';
      setScore(0);
      buildBricks();
      resetBall();
    } else if (ball.stuck) {
      ball.stuck = false;
      sfx.play('blip');
    }
  }

  function onKeyDown(e) {
    if (['ArrowLeft', 'ArrowRight', ' '].includes(e.key)) e.preventDefault();
    keys[e.key] = true;
    if (e.key === ' ') onClick();
  }
  function onKeyUp(e) {
    keys[e.key] = false;
  }

  canvas.addEventListener('mousemove', onMouseMove);
  canvas.addEventListener('click', onClick);
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);

  buildBricks();
  resetBall();

  function update() {
    if (state !== 'play') return;

    if (keys['ArrowLeft'] || keys['a']) paddle.x -= 7;
    if (keys['ArrowRight'] || keys['d']) paddle.x += 7;
    paddle.x = Math.max(0, Math.min(canvas.width - paddle.w, paddle.x));

    if (ball.stuck) {
      ball.x = paddle.x + paddle.w / 2;
      return;
    }

    ball.x += ball.vx;
    ball.y += ball.vy;

    if (ball.x - ball.r < 0 || ball.x + ball.r > canvas.width) {
      ball.vx *= -1;
      sfx.play('blip');
    }
    if (ball.y - ball.r < 0) {
      ball.vy *= -1;
      sfx.play('blip');
    }

    // Paddle bounce
    const py = canvas.height - 28;
    if (
      ball.vy > 0 &&
      ball.y + ball.r >= py &&
      ball.y - ball.r <= py + paddle.h &&
      ball.x >= paddle.x &&
      ball.x <= paddle.x + paddle.w
    ) {
      const hitPos = (ball.x - (paddle.x + paddle.w / 2)) / (paddle.w / 2);
      ball.vx = hitPos * 6.2;
      ball.vy = -Math.abs(ball.vy);
      sfx.play('eat');
    }

    // Bricks
    for (const b of bricks) {
      if (!b.alive) continue;
      if (
        ball.x + ball.r > b.x &&
        ball.x - ball.r < b.x + b.w &&
        ball.y + ball.r > b.y &&
        ball.y - ball.r < b.y + b.h
      ) {
        b.alive = false;
        ball.vy *= -1;
        score += 20;
        setScore(score);
        sfx.play('clear');
        if (Math.random() < 0.18) {
          powerups.push({ x: b.x + b.w / 2, y: b.y + b.h / 2, vy: 2.5 });
        }
        break;
      }
    }

    // Powerups
    powerups = powerups.filter((p) => {
      p.y += p.vy;
      if (p.y >= py && p.y <= py + paddle.h && p.x >= paddle.x && p.x <= paddle.x + paddle.w) {
        paddle.w = Math.min(160, paddle.w + 22);
        score += 50;
        setScore(score);
        sfx.play('power');
        return false;
      }
      return p.y < canvas.height;
    });

    if (bricks.every((b) => !b.alive)) {
      level++;
      sfx.play('win');
      buildBricks();
      resetBall();
    }

    if (ball.y - ball.r > canvas.height) {
      lives--;
      sfx.play('hit');
      if (lives <= 0) {
        state = 'over';
        sfx.play('gameover');
      } else {
        resetBall();
      }
    }
  }

  function draw() {
    ctx.fillStyle = '#060814';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    bricks.forEach((b) => {
      if (!b.alive) return;
      ctx.fillStyle = b.color;
      ctx.fillRect(b.x, b.y, b.w, b.h);
    });

    powerups.forEach((p) => {
      ctx.fillStyle = '#38f28b';
      ctx.beginPath();
      ctx.arc(p.x, p.y, 7, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.fillStyle = '#00f0ff';
    ctx.fillRect(paddle.x, canvas.height - 28, paddle.w, paddle.h);

    ctx.fillStyle = '#ffd13b';
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#eef1ff';
    ctx.font = 'bold 14px Heebo, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`שלב: ${level}   |   חיים: ${'❤️'.repeat(lives)}`, 14, 24);

    if (ball.stuck && state === 'play') {
      ctx.fillStyle = '#9aa4d6';
      ctx.textAlign = 'center';
      ctx.fillText('לחצו Space או קליק לשיגור הכדור', canvas.width / 2, canvas.height / 2 + 40);
    }

    if (state === 'over') {
      ctx.fillStyle = 'rgba(0,0,0,0.7)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = '#ff2e97';
      ctx.font = 'bold 28px Heebo, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('נגמר המשחק!', canvas.width / 2, canvas.height / 2 - 10);
      ctx.fillStyle = '#fff';
      ctx.font = '15px Heebo, sans-serif';
      ctx.fillText('לחצו Space או קליק למשחק חדש', canvas.width / 2, canvas.height / 2 + 24);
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
    canvas.removeEventListener('mousemove', onMouseMove);
    canvas.removeEventListener('click', onClick);
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('keyup', onKeyUp);
  };
}
