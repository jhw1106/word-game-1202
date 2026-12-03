// Wordfall bootstrap: wires the game to the page, keyboard and buttons.
import { Wordfall } from './game.js';
import { Renderer } from './render.js';
import { applyShot } from './shots.js';

const game = new Wordfall();
const renderer = new Renderer(game);
game.onChange = (s) => renderer.render(s);
game.loadBest();

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
if (shot) {
  // Screenshot mode: a fixed scene, no timers running.
  applyShot(game, renderer, shot);
} else {
  renderer.render(game.state);
}

document.getElementById('startBtn').addEventListener('click', () => game.start());
document.getElementById('againBtn').addEventListener('click', () => game.start());
document.getElementById('submitBtn').addEventListener('click', () => game.submit());
document.getElementById('clearBtn').addEventListener('click', () => game.clearWord());
document.getElementById('pauseBtn').addEventListener('click', () => game.togglePause());

// Keyboard: type letters to pick them from the tray, Enter to score,
// Backspace to take a letter back, Escape to clear, P to pause.
document.addEventListener('keydown', (e) => {
  const s = game.state;
  if (s.phase === 'menu' && (e.key === 'Enter' || e.key === ' ')) { game.start(); return; }
  if (s.phase === 'over' && e.key === 'Enter') { game.start(); return; }
  if (s.phase === 'paused' && (e.key === 'p' || e.key === 'P' || e.key === 'Escape')) { game.togglePause(); return; }
  if (s.phase !== 'playing') return;
  if (e.key === 'Enter') { game.submit(); return; }
  if (e.key === 'Backspace') { game.unpickLast(); e.preventDefault(); return; }
  if (e.key === 'Escape') { game.clearWord(); return; }
  if (e.key === 'p' || e.key === 'P') { game.togglePause(); return; }
  if (/^[a-zA-Z]$/.test(e.key)) {
    const letter = e.key.toLowerCase();
    const tile = s.tray.find((t) => t.letter === letter && !t.used);
    if (tile) game.pick(tile.id);
  }
});

// Expose the game for play-testing in the browser console.
window.__wordfall = game;
