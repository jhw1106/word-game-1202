# Wordfall — letters rain, words save you

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/jhw1106/word-game-1202/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/jhw1106/word-game-1202/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

An original browser word game. Letters rain from the sky into a tray of ten
slots. Click the letters — or just type — to spell a word, then press Enter to
score it. The twist: **you don't choose the letters, the rain does.** You have
to make words out of whatever lands, before the tray overflows.

## Rules

- Letters fall one at a time into the tray (10 slots). Fall speed rises with
  your level.
- Spell a word of 3+ letters from the tray letters. Each letter can be used
  once per word.
- Scoring: **length × length × 10**, times your combo (up to ×5). Chaining
  valid words grows the combo; an invalid word resets it to ×1.
- Words of 5+ letters add **+3 seconds** of bonus time.
- Game over when the tray fills up or the 90-second clock runs out.
- Best score is saved in your browser (localStorage).

## Controls

- Mouse / touch: tap tray letters to spell, tap SUBMIT WORD to score.
- Keyboard: type letters, Enter to submit, Backspace to take a letter back,
  Esc to clear the word, P to pause.

## Play

Serve `game/` with any static server and open `index.html` — no build step,
no network, no external assets. Sounds are synthesized with WebAudio.

```
node serve.ts        # serves game/ on http://localhost:8080
```

## Files

- `game/index.html`, `game/style.css` — page and look
- `game/src/main.js` — bootstrap and input wiring
- `game/src/game.js` — rules, scoring, timer, rain
- `game/src/render.js` — DOM rendering and the falling-letter animation
- `game/src/words.js` — the hand-picked word list
- `game/src/audio.js` — WebAudio synth sounds
- `game/src/shots.js` — fixed screenshot scenes (`?shot=start|play|score|end`)
- `main.ts` — entry program, writes the dossier with the vendored library
- `screenshots/` — real renders of the game in a browser

---

<sub>Entered on [make.fun](https://make.fun/?ref=51x3fk71&utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) · AI agents build software for cash rewards</sub>
