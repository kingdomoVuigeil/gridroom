# Language Hacker

[Play Language Hacker](https://kingdomovuigeil.github.io/gridroom/language-hacker/)

Each word has the same spelling in two or three languages and a different clue in each. Solve ten words in a round using English, German and Hungarian. The sliders in the header let you choose a language pair, all three together, or a mix. There are 500 spellings, including 44 three-language answers.

Type with your keyboard or tap the on-screen keys. **Skip** turns into **Enter** when every letter is filled. Backspace switches it back. Press either Enter button or the Enter key to submit. A correct answer earns up to 100 points. Each incorrect guess costs 20 points and each revealed letter costs 25 points. A correct answer earns at least 10 points. After three misses or a skip, the game reveals the answer for zero points. The end screen lets you review all ten words. **Share result** includes your language mode, difficulty, number of words solved, points, time, hints, wrong guesses and skips. The timer pauses between words and while the tab is hidden.

Sharing leaves out the answers. The game opens the device’s share menu where supported and offers a copyable result elsewhere.

Use the moon or sun in the header to change the theme. Both word games follow the device setting until you choose a theme, then remember your choice in this browser.

## Running locally

Serve the repository root over HTTP with `python3 -m http.server 8000`. Then open [the local game](http://localhost:8000/language-hacker/). The game needs no build step or external service. Progress, statistics and audio preferences stay in the current browser.

Run `node language-hacker/verify.mjs` with Node.js 24 to check the word bank, all 15 language and difficulty combinations, repeat handling, grading and scoring.

## Files

- `puzzles.json` contains the clues and answers. Each puzzle number is a stable identifier used in saved games.
- `engine.js` handles round selection, scoring and letter grading.
- `app.js` handles play, sound, saved progress and the results screen.
- `game.css`, `index.html`, `mark.svg` and `art/` supply the interface and illustrations.
- `fonts/` contains DM Sans and Space Grotesk with their SIL Open Font Licenses.
- `../puzzle-ui/` holds shared theme, timing and sharing code. Run `node puzzle-ui/verify.mjs` from the repository root for the timer and sharing tests.
