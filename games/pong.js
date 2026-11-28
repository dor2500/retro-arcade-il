export function initPong({ stage, setScore, sfx }) {
  const wrap = document.createElement('div');
  wrap.style.cssText = 'display:flex;flex-direction:column;align-items:center;gap:10px;';

  const modeBar = document.createElement('div');
  modeBar.style.cssText = 'display:flex;gap:8px;';
  let twoPlayer = false;

  const btn1P = document.createElement('button');
  btn1P.className = 'pill-btn active';
  btn1P.textContent = '🤖 נגד המחשב';
  const btn2P = document.createElement('button');
  btn2P.className = 'pill-btn';
  btn2P.textContent = '👥 2 שחקנים';

  btn1P.onclick = () => {
    twoPlayer = false;
    btn1P.classList.add('active');
    btn2P.classList.remove('active');
    resetMatch();
  };
  btn2P.onclick = () => {
    twoPlayer = true;
    btn2P.classList.add('active');
    btn1P.classList.remove('active');
    resetMatch();
  };
  modeBar.append(btn1P, btn2P);

  const canvas = document.createElement('canvas');
  canvas.width = 620;
  canvas.height = 400;
  wrap.append(modeBar, canvas);
  stage.appendChild(wrap);
  const ctx = canvas.getContext('2d');

  const padW = 12;
  const padH = 82;
  let leftY = 160;
  let rightY = 160;
  let leftScore = 0;
  let rightScore = 0;
  let ball = { x: 310, y: 200, vx: 4.5, vy: 3.2, r: 8 };
  let keys = {};
  let winner = null;
  let rafId = null;

  function resetBall(dir = 1) {
    ball = {
      x: canvas.width / 2,
      y: canvas.height / 2,
      vx: 4.6 * dir,
      vy: (Math.random() * 4 - 2) || 2,
      r: 8
    };
  }

  function resetMatch() {
    leftScore = 0;
    rightScore = 0;
    winner = null;
    leftY = 160;
    rightY = 160;
    setScore(0);
    resetBall(Math.random() > 0.5 ? 1 : -1);
  }

  function onKeyDown(e) {
    if (['ArrowUp', 'ArrowDown', ' '].includes(e.key)) e.preventDefault();
    keys[e.key] = true;
    if (e.key === ' ' && winner) resetMatch();
  }
  function onKeyUp(e) {
    keys[e.key] = false;
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);

  function update() {
    if (winner) return;

    // Right paddle (Player 1)
    if (keys['ArrowUp']) rightY -= 6;
    if (keys['ArrowDown']) rightY += 6;
    rightY = Math.max(0, Math.min(canvas.height - padH, rightY));

    // Left paddle (AI or Player 2)
    if (twoPlayer) {
      if (keys['w'] || keys['W']) leftY -= 6;
      if (keys['s'] || keys['S']) leftY += 6;
    } else {
      const target = ball.y - padH / 2;
      leftY += Math.sign(target - leftY) * Math.min(4.2, Math.abs(target - leftY));
    }
    leftY = Math.max(0, Math.min(canvas.height - padH, leftY));

    ball.x += ball.vx;
    ball.y += ball.vy;

    if (ball.y - ball.r < 0 || ball.y + ball.r > canvas.height) {
      ball.vy *= -1;
      sfx.play('blip');
    }

    // Left collision
    if (ball.x - ball.r <= 24 && ball.y >= leftY && ball.y <= leftY + padH && ball.vx < 0) {
      const rel = (ball.y - (leftY + padH / 2)) / (padH / 2);
      ball.vx = Math.min(10, Math.abs(ball.vx) * 1.07);
      ball.vy = rel * 6;
      sfx.play('eat');
    }

    // Right collision
    if (ball.x + ball.r >= canvas.width - 24 && ball.y >= rightY && ball.y <= rightY + padH && ball.vx > 0) {
      const rel = (ball.y - (rightY + padH / 2)) / (padH / 2);
      ball.vx = -Math.min(10, Math.abs(ball.vx) * 1.07);
      ball.vy = rel * 6;
      sfx.play('eat');
    }

    if (ball.x < 0) {
      rightScore++;
      setScore(rightScore * 100);
      sfx.play('clear');
      if (rightScore >= 7) {
        winner = 'שחקן 1 (ימין) ניצח!';
        sfx.play('win');
      } else {
        resetBall(-1);
      }
    } else if (ball.x > canvas.width) {
      leftScore++;
      sfx.play('hit');
      if (leftScore >= 7) {
        winner = twoPlayer ? 'שחקן 2 (שמאל) ניצח!' : 'המחשב ניצח!';
        sfx.play('gameover');
      } else {
        resetBall(1);
      }
    }
  }

  function draw() {
    ctx.fillStyle = '#050814';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.setLineDash([8, 8]);
    ctx.strokeStyle = '#2a315c';
    ctx.beginPath();
    ctx.moveTo(canvas.width / 2, 0);
    ctx.lineTo(canvas.width / 2, canvas.height);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = '#ff2e97';
    ctx.fillRect(12, leftY, padW, padH);
    ctx.fillStyle = '#00f0ff';
    ctx.fillRect(canvas.width - 24, rightY, padW, padH);

    ctx.fillStyle = '#ffd13b';
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#eef1ff';
    ctx.font = 'bold 34px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(String(leftScore), canvas.width / 2 - 50, 46);
    ctx.fillText(String(rightScore), canvas.width / 2 + 50, 46);

    if (winner) {
      ctx.fillStyle = 'rgba(0,0,0,0.7)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = '#38f28b';
      ctx.font = 'bold 28px Heebo, sans-serif';
      ctx.fillText(winner, canvas.width / 2, canvas.height / 2 - 10);
      ctx.fillStyle = '#fff';
      ctx.font = '16px Heebo, sans-serif';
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
