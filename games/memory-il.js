export function initMemoryIL({ stage, setScore, sfx }) {
  const ICONS = ['👾', '🕹️', '💿', '📟', '🚀', '🐸', '💣', '🧪', '🍉', '🌵', '🚌', '⚽'];

  const wrap = document.createElement('div');
  wrap.style.cssText = 'display:flex;flex-direction:column;align-items:center;gap:12px;width:100%;';

  const topBar = document.createElement('div');
  topBar.style.cssText = 'display:flex;gap:8px;flex-wrap:wrap;justify-content:center;';

  let pairsCount = 8; // 4x4 default
  [
    { label: 'קל (4×3)', pairs: 6 },
    { label: 'רגיל (4×4)', pairs: 8 },
    { label: 'מאתגר (6×4)', pairs: 12 }
  ].forEach(({ label, pairs }) => {
    const b = document.createElement('button');
    b.className = 'pill-btn';
    b.style.fontSize = '0.82rem';
    b.textContent = label;
    b.onclick = () => {
      sfx.play('blip');
      pairsCount = pairs;
      start();
    };
    topBar.appendChild(b);
  });

  const infoEl = document.createElement('div');
  infoEl.style.cssText = 'font-weight:700;color:#00f0ff;font-size:0.95rem;';

  const gridEl = document.createElement('div');
  wrap.append(topBar, infoEl, gridEl);
  stage.appendChild(wrap);

  let cards = [];
  let flipped = [];
  let lock = false;
  let moves = 0;
  let matched = 0;

  function start() {
    const chosen = ICONS.slice(0, pairsCount);
    const deck = [...chosen, ...chosen].sort(() => Math.random() - 0.5);
    cards = deck.map((icon, idx) => ({ id: idx, icon, open: false, done: false }));
    flipped = [];
    lock = false;
    moves = 0;
    matched = 0;
    setScore(0);

    const cols = pairsCount === 12 ? 6 : 4;
    gridEl.style.cssText = `display:grid;grid-template-columns:repeat(${cols}, 68px);gap:10px;`;
    updateInfo();
    render();
  }

  function updateInfo() {
    infoEl.textContent = `מהלכים: ${moves}   |   זוגות שנמצאו: ${matched}/${pairsCount}`;
  }

  function render() {
    gridEl.innerHTML = '';
    cards.forEach((c) => {
      const btn = document.createElement('button');
      const revealed = c.open || c.done;
      btn.style.cssText = `
        width:68px;height:68px;border-radius:12px;font-size:2rem;cursor:pointer;
        border:2px solid ${c.done ? '#38f28b' : revealed ? '#00f0ff' : '#2a315c'};
        background:${c.done ? 'rgba(56,242,139,0.15)' : revealed ? '#1e2445' : '#121528'};
        color:#fff;display:grid;place-items:center;transition:transform 0.15s;
      `;
      btn.textContent = revealed ? c.icon : '❓';
      btn.onclick = () => onFlip(c);
      gridEl.appendChild(btn);
    });
  }

  function onFlip(card) {
    if (lock || card.open || card.done) return;
    card.open = true;
    sfx.play('blip');
    flipped.push(card);
    render();

    if (flipped.length === 2) {
      moves++;
      lock = true;
      const [a, b] = flipped;
      if (a.icon === b.icon) {
        a.done = true;
        b.done = true;
        matched++;
        flipped = [];
        lock = false;
        sfx.play('clear');
        const currentScore = Math.max(50, matched * 100 - moves * 5);
        setScore(currentScore);
        updateInfo();
        render();
        if (matched === pairsCount) {
          sfx.play('win');
          infoEl.textContent = `🏆 כל הכבוד! סיימתם ב-${moves} מהלכים!`;
        }
      } else {
        updateInfo();
        setTimeout(() => {
          a.open = false;
          b.open = false;
          flipped = [];
          lock = false;
          render();
        }, 700);
      }
    }
  }

  start();
  return () => {};
}
