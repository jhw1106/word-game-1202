// Wordfall rendering: plain DOM, no canvas. Letters fall as tiles that slide
// from the top of the sky down into the tray, so the rain is visible.
import { TRAY_SIZE } from './game.js';

const $ = (id) => document.getElementById(id);

export class Renderer {
  constructor(game) {
    this.game = game;
    this.rainEl = $('rain');
    this.trayEl = $('tray');
    this.spellEl = $('spellbar');
    this.feedbackEl = $('feedback');
    this.renderedIds = new Set();
  }

  render(s) {
    $('score').textContent = s.score;
    $('time').textContent = s.timeLeft;
    $('time').classList.toggle('low', s.timeLeft <= 10 && s.phase === 'playing');
    $('combo').textContent = 'x' + s.combo;
    $('level').textContent = s.level;
    $('best').textContent = s.best;
    $('menuBest').textContent = s.best;

    this.renderTray(s);
    this.renderSpell(s);
    this.renderFeedback(s);

    $('menu').classList.toggle('hidden', s.phase !== 'menu');
    $('gameover').classList.toggle('hidden', s.phase !== 'over');
    if (s.phase === 'over') {
      $('overTitle').textContent = s.overReason.includes('overflow') ? 'TRAY OVERFLOW!' : "TIME'S UP!";
      $('overReason').textContent = s.overReason;
      $('finalScore').textContent = s.score;
      $('finalWords').textContent = s.wordsFound;
      $('finalLongest').textContent = s.longestWord ? s.longestWord.toUpperCase() : '—';
      $('newBest').classList.toggle('hidden', !s.isBest);
    }
    $('pauseBtn').textContent = s.phase === 'paused' ? 'RESUME' : 'PAUSE';
  }

  renderTray(s) {
    // Remove tiles that left the tray (scored words) or were never rendered.
    const live = new Set(s.tray.map((t) => t.id));
    for (const id of [...this.renderedIds]) {
      if (!live.has(id)) {
        this.renderedIds.delete(id);
        const el = this.trayEl.querySelector(`[data-id="${id}"]`);
        if (el) el.remove();
      }
    }
    // One slot per tray position; a fresh letter falls in from the sky.
    for (let i = 0; i < TRAY_SIZE; i++) {
      const tile = s.tray[i];
      let slot = this.trayEl.children[i];
      if (!slot) {
        slot = document.createElement('div');
        slot.className = 'slot';
        this.trayEl.appendChild(slot);
      }
      if (!tile) {
        slot.className = 'slot';
        slot.textContent = '';
        slot.removeAttribute('data-id');
        slot.onclick = null;
        continue;
      }
      const isNew = !this.renderedIds.has(tile.id);
      slot.className = 'slot filled' + (tile.used ? ' used' : '');
      slot.textContent = tile.letter.toUpperCase();
      slot.dataset.id = tile.id;
      if (isNew) {
        this.renderedIds.add(tile.id);
        this.animateFall(slot, i);
      }
      slot.onclick = tile.used ? null : () => this.game.pick(tile.id);
    }
    // Highlight the next free slot so the eye knows where rain lands.
    const nextFree = s.tray.findIndex((t) => !t.used);
    [...this.trayEl.children].forEach((slot, i) => {
      slot.classList.toggle('next', i === nextFree && s.phase === 'playing');
    });
  }

  animateFall(slot, index) {
    // The tile starts high in the sky and slides down into its slot.
    const sky = slot.closest('#sky').getBoundingClientRect();
    const rect = slot.getBoundingClientRect();
    const startY = -(rect.top - sky.top) - 10;
    const ghost = document.createElement('div');
    ghost.className = 'falling';
    ghost.textContent = slot.textContent;
    ghost.style.left = `${rect.left - sky.left}px`;
    ghost.style.top = `${rect.top - sky.top}px`;
    ghost.style.transform = `translateY(${startY}px)`;
    ghost.style.opacity = '0';
    this.rainEl.appendChild(ghost);
    requestAnimationFrame(() => {
      ghost.style.transition = 'transform 0.55s ease-in, opacity 0.25s ease-in';
      ghost.style.transform = 'translateY(0)';
      ghost.style.opacity = '1';
    });
    setTimeout(() => ghost.remove(), 650);
  }

  renderSpell(s) {
    const word = this.game.currentWord();
    this.spellEl.innerHTML = '';
    for (const ch of word) {
      const span = document.createElement('span');
      span.textContent = ch.toUpperCase();
      this.spellEl.appendChild(span);
    }
    const cursor = document.createElement('span');
    cursor.className = 'cursor';
    this.spellEl.appendChild(cursor);
    if (s.feedbackBad) {
      this.spellEl.classList.remove('shake');
      void this.spellEl.offsetWidth; // restart the shake animation
      this.spellEl.classList.add('shake');
    }
  }

  renderFeedback(s) {
    if (!s.feedback) { this.feedbackEl.textContent = ''; return; }
    if (this.feedbackEl.dataset.text !== s.feedback) {
      this.feedbackEl.dataset.text = s.feedback;
      this.feedbackEl.className = s.feedbackBad ? 'bad' : '';
      this.feedbackEl.innerHTML = '';
      const pop = document.createElement('span');
      pop.className = 'pop';
      pop.textContent = s.feedback;
      this.feedbackEl.appendChild(pop);
    }
  }
}
