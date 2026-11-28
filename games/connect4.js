export function initConnect4({ stage, setScore, sfx }) {
  const ROWS = 6;
  const COLS = 7;
  let board = Array.from({ length: ROWS }, () => Array(COLS).fill(0));
  let turn = 1; // 1 = Red (Player), 2 = Yellow (AI or P2)
  let vsAI = true;
  let over = false;
  let wins = 0;

  const wrap = document.createElement('div');
  wrap.style.cssText = 'display:flex;flex-direction:column;align-items:center;gap:12px;';

  const bar = document.createElement('div');
  bar.style.cssText = 'display:flex;gap:8px;align-items:center;flex-wrap:wrap;';
  const btnAI = document.createElement('button');
  btnAI.className = 'pill-btn active';
  btnAI.textContent = '🤖 נגד המחשב';
  const btn2P = document.createElement('button');
  btn2P.className = 'pill-btn';
  btn2P.textContent = '👥 2 שחקנים';

  btnAI.onclick = () => {
    vsAI = true;
    btnAI.classList.add('active');
    btn2P.classList.remove('active');
    reset();
  };
  btn2P.onclick = () => {
    vsAI = false;
    btn2P.classList.add('active');
    btnAI.classList.remove('active');
    reset();
  };
  bar.append(btnAI, btn2P);

  const status = document.createElement('div');
  status.style.cssText = 'font-weight:800;font-size:1rem;color:#00f0ff;';

  const gridEl = document.createElement('div');
  gridEl.style.cssText = `
    display:grid;grid-template-columns:repeat(7, 52px);gap:8px;
    background:#1d4ed8;padding:12px;border-radius:16px;border:3px solid #3b82f6;
  `;

  wrap.append(bar, status, gridEl);
  stage.appendChild(wrap);

  function reset() {
    board = Array.from({ length: ROWS }, () => Array(COLS).fill(0));
    turn = 1;
    over = false;
    status.textContent = 'תור: אדום 🔴';
    render();
  }

  function dropRow(col) {
    for (let r = ROWS - 1; r >= 0; r--) {
      if (board[r][col] === 0) return r;
    }
    return -1;
  }

  function checkWinner(player) {
    const dirs = [[0, 1], [1, 0], [1, 1], [1, -1]];
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        if (board[r][c] !== player) continue;
        for (const [dr, dc] of dirs) {
          let count = 0;
          for (let k = 0; k < 4; k++) {
            const nr = r + dr * k;
            const nc = c + dc * k;
            if (nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS && board[nr][nc] === player) count++;
          }
          if (count === 4) return true;
        }
      }
    }
    return false;
  }

  function aiPick() {
    const valid = [];
    for (let c = 0; c < COLS; c++) if (dropRow(c) !== -1) valid.push(c);
    if (!valid.length) return -1;

    // 1. Win if possible
    for (const c of valid) {
      const r = dropRow(c);
      board[r][c] = 2;
      if (checkWinner(2)) { board[r][c] = 0; return c; }
      board[r][c] = 0;
    }
    // 2. Block player win
    for (const c of valid) {
      const r = dropRow(c);
      board[r][c] = 1;
      if (checkWinner(1)) { board[r][c] = 0; return c; }
      board[r][c] = 0;
    }
    // 3. Prefer center
    valid.sort((a, b) => Math.abs(a - 3) - Math.abs(b - 3));
    return valid[0];
  }

  function playCol(col) {
    if (over) return;
    const r = dropRow(col);
    if (r === -1) return;

    board[r][col] = turn;
    sfx.play('blip');

    if (checkWinner(turn)) {
      over = true;
      if (turn === 1) {
        wins += 100;
        setScore(wins);
        sfx.play('win');
        status.textContent = '🏆 אדום ניצח!';
      } else {
        sfx.play('gameover');
        status.textContent = vsAI ? '🤖 המחשב ניצח!' : '🏆 צהוב ניצח!';
      }
      render();
      return;
    }

    if (board[0].every((v) => v !== 0)) {
      over = true;
      status.textContent = '🤝 תיקו!';
      render();
      return;
    }

    turn = turn === 1 ? 2 : 1;
    status.textContent = turn === 1 ? 'תור: אדום 🔴' : (vsAI ? 'תור: המחשב 🟡...' : 'תור: צהוב 🟡');
    render();

    if (vsAI && turn === 2 && !over) {
      setTimeout(() => {
        const c = aiPick();
        if (c !== -1) playCol(c);
      }, 320);
    }
  }

  function render() {
    gridEl.innerHTML = '';
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const cell = document.createElement('button');
        const val = board[r][c];
        const bg = val === 1 ? '#ff2e97' : val === 2 ? '#ffd13b' : '#090a14';
        cell.style.cssText = `
          width:52px;height:52px;border-radius:50%;border:2px solid #1e3a8a;
          background:${bg};cursor:pointer;transition:transform 0.12s;
        `;
        cell.addEventListener('click', () => {
          if (vsAI && turn === 2) return;
          playCol(c);
        });
        gridEl.appendChild(cell);
      }
    }
  }

  reset();
  return () => {};
}
