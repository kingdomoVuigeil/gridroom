# Language Hacker

[Play Language Hacker](https://kingdomovuigeil.github.io/gridroom/language-hacker/)

Find a word spelled the same way in two languages. Each flag shows which language the meaning belongs to. Both clues and the definitions in the end-of-round review are in your **primary language**. For example, with German first and English second, the two clues for GIFT are “Schädlicher Stoff, etwa Arsen” and “Geschenk”.

Tap a flag or **New game** to choose your languages and difficulty. All 120 pairs work in both directions. The arrows between the cards switch the primary language during play. Your word, guesses, hints, time and score stay with the round. The game remembers your choice on this device.

The 16 languages are Croatian, Czech, Danish, Dutch, English, French, German, Hungarian, Italian, Norwegian (Bokmål), Polish, Portuguese, Romanian, Slovak, Spanish and Swedish. The first round uses the first supported language in the browser preferences with English or German as its partner. New browsers without a match start with English and German.

**Mixed** and **Trio** in the second language list keep the original English, German and Hungarian game modes. They are available with any of those three primary languages.

## Playing

Each round has ten different words. The new pairs have at least 20 words each across Standard and Challenge. The original 500 puzzles include 44 three-language answers. A spelling can have different sets of meanings in different pairs. Some clues use inflected forms or regional terms. In closely related languages both meanings may exist in both languages.

Use your physical keyboard or tap the on-screen keys. Accents count. The keyboard includes the accented letters used in the chosen word set. **Skip** turns into **Enter** when every letter is filled. Backspace switches it back. Press either Enter button or the Enter key to submit. A correct answer earns up to 100 points. Each incorrect guess costs 20 points and each revealed letter costs 25 points. A correct answer earns at least 10 points. After three misses or a skip, the game reveals the answer for zero points.

The end screen lets you review all ten words. **Share result** includes your language direction, difficulty, solved count, score, time, hints, wrong guesses, skips and game link. It omits the answers. The timer pauses between words and while the tab is hidden. Use the moon or sun in the header to change the theme.

## Running locally

Serve the repository root over HTTP with `python3 -m http.server 8000`. Then open [the local game](http://localhost:8000/language-hacker/). There is no build step or external translation service. Progress, statistics and audio preferences stay in your browser.

Run `node language-hacker/verify.mjs` with Node.js 24 to check all language directions, difficulty settings, classic modes, keyboard coverage, answer grading and scoring. Run `node puzzle-ui/verify.mjs` for the timer and sharing tests.

## Files

- `puzzles.json` contains the original English clues. `translations.json` provides German and Hungarian clues in the same order, keyed by the original puzzle number.
- `pairs-*.json` contains the additional pairs. For a key A-B, each row holds the answer, meanings A and B written in A, then meanings A and B written in B. The pair key and spelling form a stable ID for both directions.
- `engine.js` selects and grades puzzles. `languages.js` supplies labels and flags. `app.js` handles play, sound, saved progress and results.
- `game.css`, `index.html`, `mark.svg`, `art/` and `landmarks.js` supply the interface and illustrations.
- `fonts/` contains DM Sans and Space Grotesk with their SIL Open Font Licenses.
- `../puzzle-ui/` holds shared theme, timing and sharing code.
