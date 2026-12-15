# Alphabet Economy

[Play Alphabet Economy](https://kingdomovuigeil.github.io/gridroom/alphabet-economy/)

Fill every category from a shared bank of 26 letters. Each letter can appear once across the entire board, including within a single word. Each unused letter earns one point when you finish. See if you can reach the maximum score for that board.

There are 450 boards across 28 categories. Choose **New game** to switch between Classic (four categories), Tricky (five) and Expert (six). Each level has 150 boards.

## Controls

Tap **QWERTY** beside the letter bank for a standard keyboard, or **A–Z** to switch back. The layout is saved in this browser. You can switch mid-word without spending a star or losing any letters.

Select a category, then type or tap the letters. A tick means the entry is accepted. Enter moves to the next unfinished category or finishes the board. The up and down arrow keys switch categories. Backspace returns one letter to the bank. Clear returns the whole word. Undo or Ctrl/Cmd+Z reverses the last edit.

The game accepts words in its built-in English lists, including some plurals, regional spellings and abbreviations. Use A to Z without spaces, accents or punctuation. **Word list** shows all accepted answers for the selected category and highlights those you can still afford. **Hint** suggests a move that leaves a path to a solution.
Finish without opening either tool for **three stars**. Opening either one once gives you two stars. Opening them twice or more gives you one star. Closing a tool without picking a word still counts. Your stars and points are independent, and your best result for each is saved separately per board.

**Share result** includes your level, board number, word count, stars, points, time, hints and word list views. The timer pauses while the tab is hidden.

Sharing leaves out the answers. The game opens the device’s share menu where supported and offers a copyable result elsewhere.

Use the moon or sun in the header to change the theme. Both word games follow the device setting until you choose a theme, then remember your choice in this browser.

## Running locally

Serve the repository root over HTTP with `python3 -m http.server 8000`, then open [the local game](http://localhost:8000/alphabet-economy/). The game needs no build step or external services. Progress, best scores and the sound setting stay in the current browser.

Run `node alphabet-economy/verify.mjs` with Node.js 24 to check all word lists, boards, hints and scores. The test uses an independent search to confirm the maximum score of each board.

## Project files

- `boards.json` contains ordered category IDs and the maximum score on each board. Keep the board order stable because saved games use the array index.
- `words.json` contains the accepted entries grouped by category.
- `engine.js` validates entries, tracks spent letters and solves boards with optional fixed words.
- `app.js` handles controls, hints, saved progress, statistics and sound.
- `index.html`, `style.css`, `art.js`, `pig.svg` and `mark.svg` supply the interface and illustrations.
- `fonts/` includes DM Sans, Space Grotesk and Fraunces with their SIL Open Font Licenses.
- `../puzzle-ui/` holds shared theme, timing and sharing code. Run `node puzzle-ui/verify.mjs` from the repository root for the timer and sharing tests.
