export function initTetris({ stage, setScore, sfx }) {
  const canvas = document.createElement('canvas');
  canvas.width = 420;
  canvas.height = 520;
  stage.appendChild(canvas);
  const ctx = canvas.getContext('2d');

  const COLS = 10;
  const ROWS = 20;
  const BLOCK = 26;
  const BOARD_X = 20;
  const BOARD_Y = 0;

  const COLORS = [
    null,
    '#00f0ff', // I
    '#ffd13b', // O
    '#a855f7', // T
    '#38f28b', // S
    '#ff2e97', // Z
    '#3b82f6', // J
    '#fb923c'  // L
  ];

  const SHAPES = [
    [],
    [[1, 1, 1, 1]],
    [[2, 2], [2, 2]],
    [[0, 3, 0], [3, 3, 3]],
    [[0, 4, 4], [4, 4, 0]],
    [[5, 5, 0], [0, 5, 5]],
    [[6, 0, 0], [6, 6, 6]],
    [[0, 0, 7], [7, 7, 7]]
  ];

  let board = Array.from({ length: ROWS }, () => Array(COLS).fill(0));
  let bag = [];
  let score = 0;
  let lines = 0;
  let level = 1;
  let gameOver = false;
  let dropCounter = 0;
  let lastTime = 0;
  let rafId = null;

  function nextFromBag() {
    if (bag.length === 0) {
      bag = [1, 2, 3, 4, 5, 6, 7];
      for (let i = bag.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [bag[i], bag[j]] = [bag[j], bag[i]];
      }
    }
    const id = bag.pop();
    return {
      matrix: SHAPES[id].map((r) => [...r]),
      x: Math.floor(COLS / 2) - Math.ceil(SHAPES[id][0].length / 2),
      y: 0
    };
  }

  let piece = nextFromBag();
  let nextPiece = nextFromBag();

  function collide(p, offX = 0, offY = 0, mat = p.matrix) {
    for (let y = 0; y < mat.length; y++) {
      for (let x = 0; x < mat[y].length; x++) {
        if (mat[y][x] === 0) continue;
        const nx = p.x + x + offX;
        const ny = p.y + y + offY;
        if (nx < 0 || nx >= COLS || ny >= ROWS) return true;
        if (ny >= 0 && board[ny][nx] !== 0) return true;
      }
    }
    return false;
  }

  function rotate(mat) {
    const rows = mat.length;
    const cols = mat[0].length;
    const res = Array.from({ length: cols }, () => Array(rows).fill(0));
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        res[x][rows - 1 - y] = mat[y][x];
      }
    }
    return res;
  }

  function merge() {
    piece.matrix.forEach((row, y) => {
      row.forEach((val, x) => {
        if (val !== 0 && piece.y + y >= 0) {
          board[piece.y + y][piece.x + x] = val;
        }
      });
    });
  }

  function clearLines() {
    let cleared = 0;
    for (let y = ROWS - 1; y >= 0; y--) {
      if (board[y].every((v) => v !== 0)) {
        board.splice(y, 1);
        board.unshift(Array(COLS).fill(0));
        cleared++;
        y++;
      }
    }
    if (cleared > 0) {
      const pts = [0, 100, 300, 500, 800][cleared] * level;
      score += pts;
      lines += cleared;
      level = Math.floor(lines / 10) + 1;
      setScore(score);
      sfx.play('clear');
    }
  }

  function lockPiece() {
    merge();
    clearLines();
    piece = nextPiece;
    nextPiece = nextFromBag();
    if (collide(piece)) {
      gameOver = true;
      sfx.play('gameover');
    }
  }

  function hardDrop() {
    while (!collide(piece, 0, 1)) {
      piece.y++;
      score += 2;
    }
    setScore(score);
    sfx.play('blip');
    lockPiece();
  }

  function onKeyDown(e) {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
      e.preventDefault();
    }
    if (gameOver) {
      if (e.key === ' ') {
        board = Array.from({ length: ROWS }, () => Array(COLS).fill(0));
        score = 0;
        lines = 0;
        level = 1;
        gameOver = false;
        piece = nextFromBag();
        nextPiece = nextFromBag();
        setScore(0);
      }
      return;
    }

    const k = e.key.toLowerCase();
    if (e.key === 'ArrowLeft' || k === 'a') {
      if (!collide(piece, -1, 0)) piece.x--;
    } else if (e.key === 'ArrowRight' || k === 'd') {
      if (!collide(piece, 1, 0)) piece.x++;
    } else if (e.key === 'ArrowDown' || k === 's') {
      if (!collide(piece, 0, 1)) {
        piece.y++;
        score += 1;
        setScore(score);
      } else {
        lockPiece();
      }
      dropCounter = 0;
    } else if (e.key === 'ArrowUp' || k === 'w') {
      const rotated = rotate(piece.matrix);
      if (!collide(piece, 0, 0, rotated)) {
        piece.matrix = rotated;
        sfx.play('blip');
      } else if (!collide(piece, -1, 0, rotated)) {
        piece.x--;
        piece.matrix = rotated;
      } else if (!collide(piece, 1, 0, rotated)) {
        piece.x++;
        piece.matrix = rotated;
      }
    } else if (e.key === ' ') {
      hardDrop();
    }
  }

  window.addEventListener('keydown', onKeyDown);

  function drawBlock(x, y, colorId, alpha = 1) {
    ctx.globalAlpha = alpha;
    ctx.fillStyle = COLORS[colorId];
    ctx.fillRect(BOARD_X + x * BLOCK + 1, BOARD_Y + y * BLOCK + 1, BLOCK - 2, BLOCK - 2);
    ctx.globalAlpha = 1;
  }

  function draw() {
    ctx.fillStyle = '#070914';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Board background
    ctx.fillStyle = '#0c1024';
    ctx.fillRect(BOARD_X, BOARD_Y, COLS * BLOCK, ROWS * BLOCK);
    ctx.strokeStyle = '#2a315c';
    ctx.strokeRect(BOARD_X, BOARD_Y, COLS * BLOCK, ROWS * BLOCK);

    // Placed blocks
    board.forEach((row, y) => {
      row.forEach((val, x) => {
        if (val !== 0) drawBlock(x, y, val);
      });
    });

    // Ghost piece
    let ghostY = piece.y;
    while (!collide(piece, 0, ghostY - piece.y + 1)) ghostY++;
    piece.matrix.forEach((row, y) => {
      row.forEach((val, x) => {
        if (val !== 0) drawBlock(piece.x + x, ghostY + y, val, 0.22);
      });
    });

    // Active piece
    piece.matrix.forEach((row, y) => {
      row.forEach((val, x) => {
        if (val !== 0) drawBlock(piece.x + x, piece.y + y, val);
      });
    });

    // Side panel (Next, Level, Lines)
    const sideX = BOARD_X + COLS * BLOCK + 24;
    ctx.fillStyle = '#9aa4d6';
    ctx.font = 'bold 15px Heebo, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('הבא בתור:', sideX, 34);

    nextPiece.matrix.forEach((row, y) => {
      row.forEach((val, x) => {
        if (val !== 0) {
          ctx.fillStyle = COLORS[val];
          ctx.fillRect(sideX + x * 22, 52 + y * 22, 20, 20);
        }
      });
    });

    ctx.fillStyle = '#eef1ff';
    ctx.fillText(`שלב: ${level}`, sideX, 180);
    ctx.fillText(`שורות: ${lines}`, sideX, 212);

    if (gameOver) {
      ctx.fillStyle = 'rgba(0,0,0,0.72)';
      ctx.fillRect(BOARD_X, BOARD_Y, COLS * BLOCK, ROWS * BLOCK);
      ctx.fillStyle = '#ff2e97';
      ctx.font = 'bold 26px Heebo, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('נגמר המשחק!', BOARD_X + (COLS * BLOCK) / 2, 240);
      ctx.fillStyle = '#fff';
      ctx.font = '15px Heebo, sans-serif';
      ctx.fillText('Space למשחק חדש', BOARD_X + (COLS * BLOCK) / 2, 275);
    }
  }

  function loop(time = 0) {
    const dt = time - lastTime;
    lastTime = time;
    if (!gameOver) {
      dropCounter += dt;
      const interval = Math.max(120, 680 - (level - 1) * 55);
      if (dropCounter > interval) {
        if (!collide(piece, 0, 1)) {
          piece.y++;
        } else {
          lockPiece();
        }
        dropCounter = 0;
      }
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
