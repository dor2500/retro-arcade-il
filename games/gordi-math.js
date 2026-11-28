export function initGordiMath({ stage, setScore, sfx }) {
  const wrap = document.createElement('div');
  wrap.style.cssText = 'display:flex;flex-direction:column;align-items:center;gap:16px;width:100%;max-width:460px;padding:10px;';

  const header = document.createElement('div');
  header.style.cssText = 'display:flex;justify-content:space-between;width:100%;font-weight:800;font-size:0.95rem;';

  const levelEl = document.createElement('span');
  levelEl.style.color = '#00f0ff';
  const streakEl = document.createElement('span');
  streakEl.style.color = '#ffd13b';
  const timerEl = document.createElement('span');
  timerEl.style.color = '#ff2e97';
  header.append(levelEl, streakEl, timerEl);

  const mascot = document.createElement('div');
  mascot.style.cssText = 'font-size:3.2rem;line-height:1;';
  mascot.textContent = '🧪';

  const promptBox = document.createElement('div');
  promptBox.style.cssText = `
    width:100%;background:#121528;border:2px solid #2a315c;border-radius:16px;
    padding:24px;text-align:center;font-size:2rem;font-weight:900;color:#eef1ff;
    direction:ltr;
  `;

  const msgEl = document.createElement('div');
  msgEl.style.cssText = 'min-height:24px;font-weight:700;font-size:0.95rem;';

  const choicesGrid = document.createElement('div');
  choicesGrid.style.cssText = 'display:grid;grid-template-columns:repeat(2, 1fr);gap:12px;width:100%;';

  wrap.append(header, mascot, promptBox, msgEl, choicesGrid);
  stage.appendChild(wrap);

  let score = 0;
  let streak = 0;
  let level = 1;
  let timeLeft = 45;
  let ended = false;
  let currentAnswer = 0;
  let timerId = null;

  function updateStats() {
    levelEl.textContent = `שלב ${level}`;
    streakEl.textContent = `🔥 רצף: ${streak}`;
    timerEl.textContent = `⏱️ ${timeLeft} שנ'`;
  }

  function nextQuestion() {
    if (ended) return;
    const maxNum = 8 + level * 6;
    const ops = level === 1 ? ['+', '-'] : ['+', '-', '×'];
    const op = ops[Math.floor(Math.random() * ops.length)];

    let a = Math.floor(Math.random() * maxNum) + 2;
    let b = Math.floor(Math.random() * maxNum) + 2;
    if (op === '-' && b > a) [a, b] = [b, a];
    if (op === '×') {
      a = Math.floor(Math.random() * (6 + level * 2)) + 2;
      b = Math.floor(Math.random() * 9) + 2;
    }

    currentAnswer = op === '+' ? a + b : op === '-' ? a - b : a * b;
    promptBox.textContent = `${a} ${op} ${b} = ?`;

    const opts = new Set([currentAnswer]);
    while (opts.size < 4) {
      const delta = Math.floor(Math.random() * 9) - 4;
      const cand = currentAnswer + (delta === 0 ? 5 : delta);
      if (cand >= 0) opts.add(cand);
    }

    const shuffled = [...opts].sort(() => Math.random() - 0.5);
    choicesGrid.innerHTML = '';
    shuffled.forEach((val) => {
      const btn = document.createElement('button');
      btn.textContent = String(val);
      btn.style.cssText = `
        background:#1e2445;color:#eef1ff;border:2px solid #353f74;border-radius:12px;
        padding:14px;font-size:1.35rem;font-weight:900;cursor:pointer;transition:all 0.15s;
      `;
      btn.onmouseenter = () => { btn.style.borderColor = '#00f0ff'; };
      btn.onmouseleave = () => { btn.style.borderColor = '#353f74'; };
      btn.onclick = () => handleAnswer(val);
      choicesGrid.appendChild(btn);
    });
  }

  function handleAnswer(val) {
    if (ended) return;
    if (val === currentAnswer) {
      streak++;
      const pts = 20 + streak * 5;
      score += pts;
      level = Math.floor(score / 150) + 1;
      timeLeft = Math.min(60, timeLeft + 2);
      setScore(score);
      sfx.play('eat');
      mascot.textContent = '🥳';
      msgEl.style.color = '#38f28b';
      msgEl.textContent = `כל הכבוד! +${pts} נקודות`;
    } else {
      streak = 0;
      timeLeft = Math.max(1, timeLeft - 3);
      sfx.play('hit');
      mascot.textContent = '😅';
      msgEl.style.color = '#ff2e97';
      msgEl.textContent = `אופס! התשובה הנכונה הייתה ${currentAnswer}`;
    }
    updateStats();
    nextQuestion();
  }

  function start() {
    score = 0;
    streak = 0;
    level = 1;
    timeLeft = 45;
    ended = false;
    setScore(0);
    updateStats();
    nextQuestion();

    timerId = setInterval(() => {
      timeLeft--;
      updateStats();
      if (timeLeft <= 0) {
        ended = true;
        clearInterval(timerId);
        sfx.play('gameover');
        mascot.textContent = '🏆';
        promptBox.textContent = 'הזמן נגמר!';
        msgEl.style.color = '#ffd13b';
        msgEl.textContent = `צברתם ${score} נקודות במעבדה של ג'ורדי!`;
        choicesGrid.innerHTML = '';
        const again = document.createElement('button');
        again.className = 'play-btn';
        again.style.gridColumn = '1 / -1';
        again.textContent = 'שחקו שוב 🔄';
        again.onclick = start;
        choicesGrid.appendChild(again);
      }
    }, 1000);
  }

  start();
  return () => clearInterval(timerId);
}
