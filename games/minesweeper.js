export function initMinesweeper({ stage, setScore, sfx }) {
  const wrapper = document.createElement('div');
  wrapper.style.cssText = 'display:flex;flex-direction:column;align-items:center;gap:12px;width:100%;';

  const topBar = document.createElement('div');
  topBar.style.cssText = 'display:flex;gap:10px;align-items:center;flex-wrap:wrap;justify-content:center;';

  const diffs = {
    easy: { label: 'קל (9x9)', rows: 9, cols: 9, mines: 10 },
    med: { label: 'בינוני (12x12)', rows: 12, cols: 12, mines: 22 },
    hard: { label: 'קשה (14x16)', rows: 14, cols: 16, mines: 38 }
  };
  let currentDiff = 'easy';
  let flagMode = false;

  Object.entries(diffs).forEach(([key, cfg]) => {
    const btn = document.createElement('button');
    btn.textContent = cfg.label;
    btn.className = 'pill-btn';
    btn.style.fontSize = '0.82rem';
    btn.onclick = () => {
      sfx.play('blip');
      currentDiff = key;
      startBoard();
    };
    topBar.appendChild(btn);
  });

  const flagToggle = document.createElement('button');
  flagToggle.className = 'pill-btn';
  flagToggle.style.fontSize = '0.82rem';
  flagToggle.textContent = '🚩 מצב דגל: כבוי';
  flagToggle.onclick = () => {
    flagMode = !flagMode;
    flagToggle.classList.toggle('active', flagMode);
    flagToggle.textContent = flagMode ? '🚩 מצב דגל: פעיל' : '🚩 מצב דגל: כבוי';
  };
  topBar.appendChild(flagToggle);

  const statusBar = document.createElement('div');
  statusBar.style.cssText = 'font-weight:700;color:#ffd13b;font-size:0.95rem;';

  const gridEl = document.createElement('div');
  wrapper.append(topBar, statusBar, gridEl);
  stage.appendChild(wrapper);

  let board = [];
  let firstClick = true;
  let ended = false;
  let timer = 0;
  let timerId = null;

  const numColors = ['', '#38bdf8', '#4ade80', '#f87171', '#818cf8', '#fb923c', '#2dd4bf', '#e879f9', '#cbd5e1'];

  function startBoard() {
    clearInterval(timerId);
    const { rows, cols, mines } = diffs[currentDiff];
    firstClick = true;
    ended = false;
    timer = 0;
    setScore(0);

    board = Array.from({ length: rows }, () =>
      Array.from({ length: cols }, () => ({ mine: false, open: false, flag: false, count: 0 }))
    );

    gridEl.style.cssText = `display:grid;grid-template-columns:repeat(${cols}, 30px);gap:3px;background:#1e2445;padding:8px;border-radius:10px;border:2px solid #2a315c;`;
    updateStatus(mines);
    render();
  }

  function updateStatus(minesLeft) {
    statusBar.textContent = `💣 מוקשים נותרים: ${minesLeft}   |   ⏱️ זמן: ${timer} שניות`;
  }

  function placeMines(safeR, safeC) {
    const { rows, cols, mines } = diffs[currentDiff];
    let placed = 0;
    while (placed < mines) {
      const r = Math.floor(Math.random() * rows);
      const c = Math.floor(Math.random() * cols);
      if (board[r][c].mine || (Math.abs(r - safeR) <= 1 && Math.abs(c - safeC) <= 1)) continue;
      board[r][c].mine = true;
      placed++;
    }
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (board[r][c].mine) continue;
        let cnt = 0;
        for (let dr = -1; dr <= 1; dr++) {
          for (let dc = -1; dc <= 1; dc++) {
            const nr = r + dr;
            const nc = c + dc;
            if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && board[nr][nc].mine) cnt++;
          }
        }
        board[r][c].count = cnt;
      }
    }
    timerId = setInterval(() => {
      if (!ended) {
        timer++;
        updateStatus(diffs[currentDiff].mines - countFlags());
      }
    }, 1000);
  }

  function countFlags() {
    return board.flat().filter((c) => c.flag).length;
  }

  function reveal(r, c) {
    const { rows, cols } = diffs[currentDiff];
    const cell = board[r][c];
    if (cell.open || cell.flag) return;
    cell.open = true;
    if (cell.count === 0 && !cell.mine) {
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          const nr = r + dr;
          const nc = c + dc;
          if (nr >= 0 && nr < rows && nc >= 0 && nc < cols) reveal(nr, nc);
        }
      }
    }
  }

  function checkWin() {
    const { rows, cols, mines } = diffs[currentDiff];
    const opened = board.flat().filter((c) => c.open).length;
    if (opened === rows * cols - mines) {
      ended = true;
      clearInterval(timerId);
      const finalScore = Math.max(100, (rows * cols * 10) - timer * 3);
      setScore(finalScore);
      sfx.play('win');
      statusBar.textContent = `🏆 ניצחתם ב-${timer} שניות!`;
    }
  }

  function render() {
    gridEl.innerHTML = '';
    board.forEach((row, r) => {
      row.forEach((cell, c) => {
        const btn = document.createElement('button');
        btn.style.cssText = `
          width:30px;height:30px;border-radius:6px;border:1px solid #353f74;
          font-weight:900;font-size:0.9rem;cursor:pointer;display:grid;place-items:center;
          background:${cell.open ? '#0b0e1d' : '#262d59'};color:${numColors[cell.count] || '#fff'};
        `;
        if (cell.open) {
          if (cell.mine) {
            btn.textContent = '💣';
            btn.style.background = '#7f1d1d';
          } else if (cell.count > 0) {
            btn.textContent = String(cell.count);
          }
        } else if (cell.flag) {
          btn.textContent = '🚩';
        }

        btn.addEventListener('click', () => {
          if (ended) return;
          if (flagMode) {
            if (!cell.open) {
              cell.flag = !cell.flag;
              sfx.play('blip');
              updateStatus(diffs[currentDiff].mines - countFlags());
              render();
            }
            return;
          }
          if (cell.flag || cell.open) return;
          if (firstClick) {
            firstClick = false;
            placeMines(r, c);
          }
          if (cell.mine) {
            ended = true;
            clearInterval(timerId);
            board.flat().forEach((x) => { if (x.mine) x.open = true; });
            sfx.play('gameover');
            statusBar.textContent = '💥 בום! עליתם על מוקש.';
          } else {
            sfx.play('eat');
            reveal(r, c);
            checkWin();
          }
          render();
        });

        btn.addEventListener('contextmenu', (e) => {
          e.preventDefault();
          if (ended || cell.open) return;
          cell.flag = !cell.flag;
          sfx.play('blip');
          updateStatus(diffs[currentDiff].mines - countFlags());
          render();
        });

        gridEl.appendChild(btn);
      });
    });
  }

  startBoard();
  return () => clearInterval(timerId);
}
