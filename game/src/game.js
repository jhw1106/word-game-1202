// Wordfall game state and rules: letters rain into a tray, the player spells
// words from them, valid words score and clear their letters, and the game
// ends when the tray overflows or the clock runs out.
import { isWord } from './words.js';
import { sfx } from './audio.js';

export const TRAY_SIZE = 10;
export const GAME_SECONDS = 90;
export const MIN_WORD = 3;

// Letter frequency weights for the rain: common letters fall more often,
// rare letters (q, z, x, j) fall rarely, so the tray stays spellable.
const LETTER_BAG =
  'eeeeeeeeeeeeaaaaaaaaaiiiiiiiiioooooooonnnnnnrrrrrrttttttllllssssuuuuddddgggg' +
  'bbccmmppffhhvvwwyykjxqz';

export function makeState() {
  return {
    phase: 'menu', // menu | playing | paused | over
    score: 0,
    best: 0,
    timeLeft: GAME_SECONDS,
    combo: 1,
    level: 1,
    wordsFound: 0,
    longestWord: '',
    tray: [], // { id, letter, used } — used means picked into the current word
    current: [], // tray ids picked, in spelling order
    feedback: '',
    feedbackBad: false,
    overReason: '',
    fallMs: 2400,
    elapsedMs: 0,
  };
}

function randomLetter(rng) {
  return LETTER_BAG[Math.floor(rng() * LETTER_BAG.length)];
}

export class Wordfall {
  constructor(onChange) {
    this.state = makeState();
    this.onChange = onChange; // called after every state change, for rendering
    this.nextId = 1;
    this.rng = Math.random;
    this.fallTimer = null;
    this.clockTimer = null;
    this.lastTick = 0;
  }

  loadBest() {
    try {
      this.state.best = Number(localStorage.getItem('wordfall-best') || 0) || 0;
    } catch { this.state.best = 0; }
  }

  saveBest() {
    try { localStorage.setItem('wordfall-best', String(this.state.best)); } catch { /* private mode */ }
  }

  start() {
    this.state = makeState();
    this.loadBest();
    this.state.phase = 'playing';
    this.nextId = 1;
    this.dropLetter();
    this.dropLetter();
    this.dropLetter();
    this.dropLetter();
    this.dropLetter();
    this.lastTick = performance.now();
    this.clockTimer = setInterval(() => this.tickClock(), 250);
    this.scheduleFall();
    this.emit();
  }

  scheduleFall() {
    clearTimeout(this.fallTimer);
    this.fallTimer = setTimeout(() => this.dropLetter(), this.state.fallMs);
  }

  /** Rain one letter into the tray. Overflow ends the game. */
  dropLetter(letter) {
    const s = this.state;
    if (s.phase !== 'playing') return;
    if (s.tray.length >= TRAY_SIZE) { this.endGame('tray'); return; }
    const tile = { id: this.nextId++, letter: letter || randomLetter(this.rng), used: false };
    s.tray.push(tile);
    sfx.land();
    if (s.tray.length >= TRAY_SIZE) { this.endGame('tray'); return; }
    this.scheduleFall();
    this.emit();
  }

  tickClock() {
    const s = this.state;
    if (s.phase !== 'playing') return;
    const now = performance.now();
    s.elapsedMs += now - this.lastTick;
    this.lastTick = now;
    s.timeLeft = Math.max(0, GAME_SECONDS - Math.floor(s.elapsedMs / 1000));
    if (s.timeLeft <= 0) { this.endGame('time'); return; }
    this.emit();
  }

  /** Pick a tray letter into the word being spelled. */
  pick(id) {
    const s = this.state;
    if (s.phase !== 'playing') return;
    const tile = s.tray.find((t) => t.id === id);
    if (!tile || tile.used) return;
    tile.used = true;
    s.current.push(id);
    sfx.pick();
    this.emit();
  }

  /** Put the last picked letter back in the tray. */
  unpickLast() {
    const s = this.state;
    if (s.phase !== 'playing' || s.current.length === 0) return;
    const id = s.current.pop();
    const tile = s.tray.find((t) => t.id === id);
    if (tile) tile.used = false;
    this.emit();
  }

  clearWord() {
    const s = this.state;
    for (const id of s.current) {
      const tile = s.tray.find((t) => t.id === id);
      if (tile) tile.used = false;
    }
    s.current = [];
    this.emit();
  }

  currentWord() {
    const s = this.state;
    return s.current.map((id) => s.tray.find((t) => t.id === id)?.letter ?? '').join('');
  }

  /** Score the spelled word, or reject it with feedback. */
  submit() {
    const s = this.state;
    if (s.phase !== 'playing') return;
    const word = this.currentWord();
    if (word.length < MIN_WORD) {
      this.reject(`"${word || '…'}" is too short — words need ${MIN_WORD}+ letters`);
      return;
    }
    if (!isWord(word)) {
      this.reject(`"${word.toUpperCase()}" isn't in the word list`);
      return;
    }
    const len = word.length;
    const points = len * len * 10 * s.combo;
    s.score += points;
    s.wordsFound += 1;
    if (len > s.longestWord.length) s.longestWord = word;
    const usedIds = new Set(s.current);
    s.tray = s.tray.filter((t) => !usedIds.has(t.id));
    s.current = [];
    s.feedback = `+${points} — ${word.toUpperCase()}!`;
    s.feedbackBad = false;
    if (len >= 5) {
      s.elapsedMs -= 3000; // +3 seconds bonus time
      s.feedback += '  +3s';
    }
    const oldCombo = s.combo;
    s.combo = Math.min(5, s.combo + 1);
    sfx.score(len);
    if (s.combo > oldCombo) sfx.comboUp();
    const newLevel = 1 + Math.floor(s.score / 250);
    if (newLevel > s.level) {
      s.level = newLevel;
      s.fallMs = Math.max(900, 2400 - (s.level - 1) * 220);
      s.feedback += `  LEVEL ${s.level} — rain falls faster!`;
      sfx.levelUp();
    }
    this.emit();
  }

  reject(message) {
    const s = this.state;
    s.feedback = message;
    s.feedbackBad = true;
    s.combo = 1;
    sfx.invalid();
    this.emit();
  }

  togglePause() {
    const s = this.state;
    if (s.phase === 'playing') {
      s.phase = 'paused';
      clearTimeout(this.fallTimer);
      this.lastTick = performance.now();
    } else if (s.phase === 'paused') {
      s.phase = 'playing';
      this.lastTick = performance.now();
      this.scheduleFall();
    }
    this.emit();
  }

  endGame(reason) {
    const s = this.state;
    if (s.phase === 'over') return;
    clearTimeout(this.fallTimer);
    clearInterval(this.clockTimer);
    s.phase = 'over';
    s.overReason = reason === 'tray'
      ? 'The tray overflowed — too many letters, not enough words!'
      : "Time's up — the rain wins this round!";
    const isBest = s.score > s.best;
    if (isBest) { s.best = s.score; this.saveBest(); }
    s.isBest = isBest;
    sfx.gameOver();
    this.emit();
  }

  emit() { if (this.onChange) this.onChange(this.state); }
}
