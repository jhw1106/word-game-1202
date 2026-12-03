// Wordfall sounds: tiny WebAudio synth, no audio files, no network.
let ctx = null;
let muted = false;

function ensureCtx() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

function tone(freq, startIn, dur, type, vol) {
  const ac = ensureCtx();
  if (!ac || muted) return;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ac.currentTime + startIn);
  gain.gain.setValueAtTime(0.0001, ac.currentTime + startIn);
  gain.gain.exponentialRampToValueAtTime(vol, ac.currentTime + startIn + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + startIn + dur);
  osc.connect(gain);
  gain.connect(ac.destination);
  osc.start(ac.currentTime + startIn);
  osc.stop(ac.currentTime + startIn + dur + 0.05);
}

export const sfx = {
  /** Short click when a letter is picked. */
  pick() { tone(620, 0, 0.07, 'triangle', 0.18); },
  /** Soft pop when a letter lands in the tray. */
  land() { tone(300, 0, 0.08, 'sine', 0.12); },
  /** Rising chime for a scored word; higher for longer words. */
  score(len) {
    const base = 440 + len * 40;
    tone(base, 0, 0.12, 'sine', 0.22);
    tone(base * 1.25, 0.08, 0.14, 'sine', 0.22);
    tone(base * 1.5, 0.16, 0.2, 'sine', 0.2);
  },
  /** Low buzz for an invalid word. */
  invalid() {
    tone(160, 0, 0.16, 'sawtooth', 0.12);
    tone(120, 0.1, 0.2, 'sawtooth', 0.12);
  },
  /** Combo grows: quick two-note lift. */
  comboUp() { tone(700, 0, 0.08, 'triangle', 0.16); tone(880, 0.07, 0.1, 'triangle', 0.16); },
  /** Level up fanfare. */
  levelUp() {
    [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.09, 0.16, 'triangle', 0.2));
  },
  /** Game over: three descending notes. */
  gameOver() {
    [392, 330, 262].forEach((f, i) => tone(f, i * 0.18, 0.3, 'sine', 0.2));
  },
  setMuted(m) { muted = m; },
};
