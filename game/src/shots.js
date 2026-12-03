// Wordfall screenshot scenes: ?shot=start | play | score | end, with &seed=.
// Each scene sets up a fixed, readable game state so the screenshots show the
// menu, a round in progress, a scored word, and the game-over screen.
import { TRAY_SIZE } from './game.js';

function setTray(game, letters, usedIndexes = []) {
  const s = game.state;
  s.tray = letters.split('').map((letter, i) => ({
    id: i + 1,
    letter,
    used: usedIndexes.includes(i),
  }));
  s.current = usedIndexes.map((i) => i + 1);
  game.nextId = letters.length + 1;
}

export function applyShot(game, renderer, shot) {
  const s = game.state;
  game.loadBest();
  s.best = 1240;
  if (shot === 'start') {
    s.phase = 'menu';
    setTray(game, 'WORDFALL'.slice(0, 8));
  } else if (shot === 'play') {
    s.phase = 'playing';
    s.score = 320;
    s.combo = 3;
    s.level = 2;
    s.timeLeft = 64;
    s.wordsFound = 4;
    setTray(game, 'RAINBOWS', [0, 1, 2]);
    s.feedback = '';
  } else if (shot === 'score') {
    s.phase = 'playing';
    s.score = 810;
    s.combo = 4;
    s.level = 3;
    s.timeLeft = 71;
    s.wordsFound = 6;
    s.longestWord = 'rainbow';
    setTray(game, 'FALLINGX', [0, 1, 2, 3]);
    s.feedback = '+490 — RAINBOW!  +3s';
    s.feedbackBad = false;
  } else if (shot === 'end') {
    s.phase = 'over';
    s.score = 1240;
    s.wordsFound = 11;
    s.longestWord = 'rainbow';
    s.overReason = "Time's up — the rain wins this round!";
    s.isBest = true;
    setTray(game, 'XZQJKVPBM');
  }
  renderer.render(s);
}
