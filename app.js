import { sfx } from './audio.js';
import { initSnake } from './games/snake.js';
import { initTetris } from './games/tetris.js';
import { initPacman } from './games/pacman.js';
import { initMinesweeper } from './games/minesweeper.js';
import { initBreakout } from './games/breakout.js';
import { initSpaceInvaders } from './games/space-invaders.js';
import { initFrogger } from './games/frogger.js';
import { initPong } from './games/pong.js';
import { initConnect4 } from './games/connect4.js';
import { initGordiMath } from './games/gordi-math.js';
import { initMemoryIL } from './games/memory-il.js';

const GAMES = [
  {
    id: 'snake',
    title: 'סנייק (Snake)',
    searchTerms: 'snake סנייק נחש נוקיה nokia',
    icon: '🐍',
    category: 'arcade',
    categoryLabel: 'ארקייד',
    era: '90s',
    eraLabel: 'שנות ה-90',
    banner: 'linear-gradient(135deg, #0b3d20, #16a34a)',
    description: 'הקלאסיקה האגדית של נוקיה 3310! אספו תפוחים, תגדלו ואל תיתקעו בקירות או בעצמכם.',
    instructions: 'כוונו את הנחש בעזרת החצים כדי לאכול את התפוחים האדומים. כל תפוח מגדיל את הנחש ומאיץ את הקצב!',
    controls: [
      ['תנועה', 'חצים / WASD'],
      ['השהייה', 'Space']
    ],
    touch: true,
    init: initSnake
  },
  {
    id: 'tetris',
    title: 'טטריס (Tetris)',
    searchTerms: 'tetris טטריס לבנים קוביות',
    icon: '🧱',
    category: 'puzzle',
    categoryLabel: 'פאזל וחשיבה',
    era: '90s',
    eraLabel: 'שנות ה-90',
    banner: 'linear-gradient(135deg, #1e1b4b, #4f46e5)',
    description: 'סדרו את הלבנים הנופלות בשורות שלמות בלי להשאיר רווחים, וצברו נקודות בקצב עולה.',
    instructions: 'הזיזו וסובבו את החלקים כדי להשלים שורות אופקיות. השלמת 4 שורות יחד (Tetris!) מזכה בבונוס ענק.',
    controls: [
      ['הזזה', '◀ ▶'],
      ['סיבוב', '▲ / W'],
      ['הפלה מהירה', 'Space'],
      ['ירידה מהירה', '▼']
    ],
    touch: true,
    init: initTetris
  },
  {
    id: 'pacman',
    title: 'פקמן (Pac-Man)',
    searchTerms: 'pacman פקמן רוחות מבוך',
    icon: '🟡',
    category: 'arcade',
    categoryLabel: 'ארקייד',
    era: '90s',
    eraLabel: 'שנות ה-90',
    banner: 'linear-gradient(135deg, #422006, #eab308)',
    description: 'אכלו את כל הנקודות במבוך, התחמקו מהרוחות הצבעוניות ובלעו גלולות כוח כדי לצוד אותן!',
    instructions: 'אספו את כל הנקודות הצהובות במבוך. גלולת כוח גדולה הופכת את הרוחות לכחולות לזמן קצר.',
    controls: [
      ['תנועה', 'חצים / WASD']
    ],
    touch: true,
    init: initPacman
  },
  {
    id: 'minesweeper',
    title: 'שולה המוקשים',
    searchTerms: 'minesweeper שולה מוקשים ווינדוס windows',
    icon: '💣',
    category: 'puzzle',
    categoryLabel: 'פאזל וחשיבה',
    era: '2000s',
    eraLabel: 'שנות ה-2000',
    banner: 'linear-gradient(135deg, #1f2937, #4b5563)',
    description: 'משחק המחשב המיתולוגי מווינדוס XP/98! חשפו את כל המשבצות הבטוחות בלי לעלות על מוקש.',
    instructions: 'קליק שמאלי חושף משבצת, קליק ימני (או מצב דגל) מסמן מוקש. המספרים מראים כמה מוקשים צמודים למשבצת.',
    controls: [
      ['חשיפה', 'קליק שמאלי'],
      ['סימון דגל', 'קליק ימני']
    ],
    touch: false,
    init: initMinesweeper
  },
  {
    id: 'breakout',
    title: 'שובר לבנים (Breakout)',
    searchTerms: 'breakout arkanoid שובר לבנים כדור',
    icon: '🏓',
    category: 'arcade',
    categoryLabel: 'ארקייד',
    era: '90s',
    eraLabel: 'שנות ה-90',
    banner: 'linear-gradient(135deg, #4c0519, #e11d48)',
    description: 'הדפו את הכדור, שברו את כל קירות הלבנים ואספו בונוסים מיוחדים להרחבת המחבט!',
    instructions: 'הזיזו את המחבט בעזרת העכבר או החצים כדי לשמור על הכדור במשחק ולשבור את כל הלבנים.',
    controls: [
      ['הזזת מחבט', 'עכבר / ◀ ▶'],
      ['שיגור כדור', 'Space / קליק']
    ],
    touch: true,
    init: initBreakout
  },
  {
    id: 'space-invaders',
    title: 'פולשים מהחלל',
    searchTerms: 'space invaders פולשים חלל יריות חייזרים',
    icon: '👾',
    category: 'action',
    categoryLabel: 'פעולה ויריות',
    era: '90s',
    eraLabel: 'שנות ה-90',
    banner: 'linear-gradient(135deg, #0f172a, #7c3aed)',
    description: 'הגנו על כדור הארץ מפני גלי חייזרים שיורדים מלמעלה, התחבאו מאחורי בונקרים ופגעו בחללית הבונוס!',
    instructions: 'זוזו ימינה ושמאלה וירו לייזרים לעבר הפולשים לפני שיגיעו לקרקע. היזהרו מירי האויב!',
    controls: [
      ['תנועה', '◀ ▶ / A D'],
      ['ירי', 'Space / ▲']
    ],
    touch: true,
    init: initSpaceInvaders
  },
  {
    id: 'frogger',
    title: 'צפרדע קופצת (Frogger)',
    searchTerms: 'frogger צפרדע כביש נהר קפיצה',
    icon: '🐸',
    category: 'action',
    categoryLabel: 'פעולה ויריות',
    era: '2000s',
    eraLabel: 'שנות ה-2000',
    banner: 'linear-gradient(135deg, #064e3b, #059669)',
    description: 'חצו כביש סואן של מכוניות ונהר זורם על גבי בולי עץ כדי להגיע הביתה בשלום!',
    instructions: 'קפצו צעד אחר צעד: הימנעו ממכוניות בכביש ועלו על בולי העץ בנהר (אל תיפלו למים!).',
    controls: [
      ['קפיצה', 'חצים / WASD']
    ],
    touch: true,
    init: initFrogger
  },
  {
    id: 'pong',
    title: 'פונג (Pong)',
    searchTerms: 'pong פונג טניס שולחן פינג פונג',
    icon: '🎾',
    category: 'arcade',
    categoryLabel: 'ארקייד',
    era: '90s',
    eraLabel: 'שנות ה-90',
    banner: 'linear-gradient(135deg, #082f49, #0284c7)',
    description: 'דו-קרב הפינג-פונג הראשון בהיסטוריה! שחקו נגד המחשב או ראש בראש מול חבר על אותה מקלדת.',
    instructions: 'הגיעו ל-7 נקודות ראשונים. בכל החזרה הכדור מאיץ!',
    controls: [
      ['שחקן 1 (ימין)', '▲ / ▼'],
      ['שחקן 2 (שמאל)', 'W / S']
    ],
    touch: true,
    init: initPong
  },
  {
    id: 'connect4',
    title: 'ארבע בשורה',
    searchTerms: 'connect 4 ארבע בשורה אסטרטגיה לוח',
    icon: '🔴',
    category: 'puzzle',
    categoryLabel: 'פאזל וחשיבה',
    era: '2000s',
    eraLabel: 'שנות ה-2000',
    banner: 'linear-gradient(135deg, #1d4ed8, #2563eb)',
    description: 'הפילו דיסקיות ללוח וצרו רצף של 4 באותו צבע — לאורך, לרוחב או באלכסון. נגד המחשב או חבר!',
    instructions: 'לחצו על העמודה הרצויה כדי להפיל דיסקית. הראשון שמחבר 4 דיסקיות מנצח!',
    controls: [
      ['בחירת עמודה', 'עכבר / קליק']
    ],
    touch: false,
    init: initConnect4
  },
  {
    id: 'gordi-math',
    title: "המעבדה של ג'ורדי (קומפדיה)",
    searchTerms: "gordi ג'ורדי קומפדיה compedia חשבון מתמטיקה לימודי",
    icon: '🧪',
    category: 'compedia',
    categoryLabel: 'קומפדיה וישראלי',
    era: '90s',
    eraLabel: 'שנות ה-90',
    banner: 'linear-gradient(135deg, #0f766e, #14b8a6)',
    description: "בהשראת משחקי קומפדיה האגדיים! פתרו תרגילי חשבון בקצב מהיר, צברו רצף ותרוויחו זמן בונוס.",
    instructions: 'בחרו את התשובה הנכונה מתוך 4 אפשרויות לפני שייגמר הזמן. כל תשובה נכונה מוסיפה שניות ורצף!',
    controls: [
      ['בחירת תשובה', 'עכבר / קליק']
    ],
    touch: false,
    init: initGordiMath
  },
  {
    id: 'memory-il',
    title: 'משחק הזיכרון הישראלי',
    searchTerms: 'memory זיכרון קומפדיה איתמר ישראלי קלפים',
    icon: '🃏',
    category: 'compedia',
    categoryLabel: 'קומפדיה וישראלי',
    era: '2000s',
    eraLabel: 'שנות ה-2000',
    banner: 'linear-gradient(135deg, #7c2d12, #ea580c)',
    description: 'משחק זיכרון צבעוני בעברית בסגנון משחקי הילדות של קומפדיה עם 3 רמות קושי.',
    instructions: 'הפכו שני קלפים בכל תור ומצאו את כל הזוגות התואמים בכמה שפחות מהלכים.',
    controls: [
      ['הפיכת קלף', 'עכבר / קליק']
    ],
    touch: false,
    init: initMemoryIL
  }
];

// State
let activeCategory = 'all';
let searchQuery = '';
let favorites = new Set(JSON.parse(localStorage.getItem('retro_favorites') || '[]'));
let playedSet = new Set(JSON.parse(localStorage.getItem('retro_played') || '[]'));
let currentGame = null;
let currentCleanup = null;

// DOM elements
const gamesGrid = document.getElementById('gamesGrid');
const compediaArchiveBanner = document.getElementById('compediaArchiveBanner');
const emptyState = document.getElementById('emptyState');
const searchInput = document.getElementById('searchInput');
const categoryButtons = document.getElementById('categoryButtons');
const resetFiltersBtn = document.getElementById('resetFiltersBtn');
const totalGamesCount = document.getElementById('totalGamesCount');
const playedCount = document.getElementById('playedCount');
const favoritesCount = document.getElementById('favoritesCount');

const toggleSoundBtn = document.getElementById('toggleSoundBtn');
const soundIcon = document.getElementById('soundIcon');
const soundLabel = document.getElementById('soundLabel');
const toggleCrtBtn = document.getElementById('toggleCrtBtn');

// Modal elements
const gameModal = document.getElementById('gameModal');
const modalBackdrop = document.getElementById('modalBackdrop');
const modalGameIcon = document.getElementById('modalGameIcon');
const modalGameTitle = document.getElementById('modalGameTitle');
const modalGameMeta = document.getElementById('modalGameMeta');
const modalInstructions = document.getElementById('modalInstructions');
const modalControls = document.getElementById('modalControls');
const gameStage = document.getElementById('gameStage');
const currentScoreEl = document.getElementById('currentScore');
const bestScoreEl = document.getElementById('bestScore');
const restartGameBtn = document.getElementById('restartGameBtn');
const fullscreenBtn = document.getElementById('fullscreenBtn');
const closeModalBtn = document.getElementById('closeModalBtn');
const touchControls = document.getElementById('touchControls');

function getBestScore(gameId) {
  return Number(localStorage.getItem(`retro_best_${gameId}`) || 0);
}

function saveBestScore(gameId, score) {
  const prev = getBestScore(gameId);
  if (score > prev) {
    localStorage.setItem(`retro_best_${gameId}`, String(score));
    bestScoreEl.textContent = String(score);
    return true;
  }
  return false;
}

function updateHeaderStats() {
  totalGamesCount.textContent = String(GAMES.length);
  playedCount.textContent = String(playedSet.size);
  favoritesCount.textContent = String(favorites.size);
}

function updateSoundBtn() {
  soundIcon.textContent = sfx.enabled ? '🔊' : '🔇';
  soundLabel.textContent = sfx.enabled ? 'סאונד פעיל' : 'מושתק';
  toggleSoundBtn.classList.toggle('active', sfx.enabled);
}

function renderGames() {
  const q = searchQuery.trim().toLowerCase();
  const filtered = GAMES.filter((g) => {
    const matchesCat =
      activeCategory === 'all' ||
      g.category === activeCategory ||
      g.era === activeCategory ||
      (activeCategory === 'favorites' && favorites.has(g.id));

    const matchesQuery =
      !q ||
      g.title.toLowerCase().includes(q) ||
      g.description.toLowerCase().includes(q) ||
      g.searchTerms.toLowerCase().includes(q);

    return matchesCat && matchesQuery;
  });

  gamesGrid.innerHTML = '';
  emptyState.classList.toggle('hidden', filtered.length > 0);
  compediaArchiveBanner.classList.toggle('hidden', activeCategory !== 'compedia');

  filtered.forEach((game) => {
    const isFav = favorites.has(game.id);
    const best = getBestScore(game.id);
    const card = document.createElement('article');
    card.className = 'game-card';
    card.innerHTML = `
      <div class="card-banner" style="background: ${game.banner};">
        <span class="card-era">${game.eraLabel}</span>
        <button class="fav-btn" data-fav="${game.id}" title="${isFav ? 'הסר ממועדפים' : 'הוסף למועדפים'}">
          ${isFav ? '⭐' : '☆'}
        </button>
        <span aria-hidden="true">${game.icon}</span>
      </div>
      <div class="card-body">
        <div class="card-title-row">
          <h3>${game.title}</h3>
          <span class="card-tag">${game.categoryLabel}</span>
        </div>
        <p class="card-desc">${game.description}</p>
        <div class="card-footer">
          <span class="card-best">שיא: <strong>${best}</strong></span>
          <button class="play-btn" data-play="${game.id}">שחקו עכשיו ▶</button>
        </div>
      </div>
    `;

    card.querySelector('[data-fav]').addEventListener('click', (e) => {
      e.stopPropagation();
      sfx.play('blip');
      if (favorites.has(game.id)) {
        favorites.delete(game.id);
      } else {
        favorites.add(game.id);
      }
      localStorage.setItem('retro_favorites', JSON.stringify([...favorites]));
      updateHeaderStats();
      renderGames();
    });

    card.querySelector('[data-play]').addEventListener('click', () => openGame(game));
    gamesGrid.appendChild(card);
  });
}

function openGame(game) {
  sfx.play('power');
  closeCurrentGame();
  currentGame = game;

  playedSet.add(game.id);
  localStorage.setItem('retro_played', JSON.stringify([...playedSet]));
  updateHeaderStats();

  modalGameIcon.textContent = game.icon;
  modalGameTitle.textContent = game.title;
  modalGameMeta.textContent = `${game.categoryLabel} • ${game.eraLabel}`;
  modalInstructions.textContent = game.instructions;
  modalControls.innerHTML = game.controls
    .map(([label, keys]) => `<li><span>${label}</span><kbd>${keys}</kbd></li>`)
    .join('');

  currentScoreEl.textContent = '0';
  bestScoreEl.textContent = String(getBestScore(game.id));
  touchControls.classList.toggle('hidden', !game.touch);

  gameModal.classList.remove('hidden');
  document.body.style.overflow = 'hidden';

  launchGameInstance();
}

function launchGameInstance() {
  if (!currentGame) return;
  if (typeof currentCleanup === 'function') {
    currentCleanup();
    currentCleanup = null;
  }
  gameStage.innerHTML = '';
  currentScoreEl.textContent = '0';

  const ctx = {
    stage: gameStage,
    setScore(score) {
      currentScoreEl.textContent = String(score);
      saveBestScore(currentGame.id, score);
    },
    sfx
  };

  currentCleanup = currentGame.init(ctx);
}

function closeCurrentGame() {
  if (typeof currentCleanup === 'function') {
    currentCleanup();
    currentCleanup = null;
  }
  currentGame = null;
  gameStage.innerHTML = '';
  gameModal.classList.add('hidden');
  document.body.style.overflow = '';
  renderGames();
}

// Event Listeners
categoryButtons.addEventListener('click', (e) => {
  const btn = e.target.closest('.cat-btn');
  if (!btn) return;
  sfx.play('blip');
  document.querySelectorAll('.cat-btn').forEach((b) => b.classList.remove('active'));
  btn.classList.add('active');
  activeCategory = btn.dataset.category;
  renderGames();
});

searchInput.addEventListener('input', (e) => {
  searchQuery = e.target.value;
  renderGames();
});

resetFiltersBtn.addEventListener('click', () => {
  searchQuery = '';
  searchInput.value = '';
  activeCategory = 'all';
  document.querySelectorAll('.cat-btn').forEach((b) => {
    b.classList.toggle('active', b.dataset.category === 'all');
  });
  renderGames();
});

toggleSoundBtn.addEventListener('click', () => {
  sfx.toggle();
  updateSoundBtn();
});

toggleCrtBtn.addEventListener('click', () => {
  sfx.play('blip');
  const isOn = document.body.classList.toggle('crt-on');
  document.body.classList.toggle('crt-off', !isOn);
  toggleCrtBtn.classList.toggle('active', isOn);
});

restartGameBtn.addEventListener('click', () => {
  sfx.play('blip');
  launchGameInstance();
});

closeModalBtn.addEventListener('click', closeCurrentGame);
modalBackdrop.addEventListener('click', closeCurrentGame);

fullscreenBtn.addEventListener('click', () => {
  const win = document.querySelector('.modal-window');
  if (!document.fullscreenElement) {
    win.requestFullscreen?.().catch(() => {});
  } else {
    document.exitFullscreen?.().catch(() => {});
  }
});

window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && currentGame) {
    closeCurrentGame();
  }
});

// Touch D-pad key dispatch
touchControls.querySelectorAll('button[data-key]').forEach((btn) => {
  const fire = (type) => {
    const key = btn.dataset.key;
    const code = key === 'Space' ? 'Space' : key;
    window.dispatchEvent(new KeyboardEvent(type, { key: key === 'Space' ? ' ' : key, code, bubbles: true }));
  };
  btn.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    fire('keydown');
  });
  btn.addEventListener('pointerup', (e) => {
    e.preventDefault();
    fire('keyup');
  });
});

// Init
updateSoundBtn();
updateHeaderStats();
renderGames();
