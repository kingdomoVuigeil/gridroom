# Gridroom

[Play Gridroom](https://kingdomovuigeil.github.io/gridroom/)

Three placement puzzles, each with a 5 × 5, 6 × 6, and 7 × 7 board.

- **Beacon** has one beacon in every row and column. Numbered stations count their neighboring beacons.
- **Tidepath** has a single water path between two gates. Shore numbers count nearby path cells.
- **Canopy** uses wildflower arrows to place trees. Each flower sees one tree and each tree is seen by two flowers.

Use **Place** to add or remove a piece and **Mark empty** to cross out a square. Right-clicking a playable square also toggles a cross. Use Tab to enter the board, the arrow keys to navigate, and Enter or Space to play. Hints explain a deduction and highlight a square. The browser saves progress on each board.

## Detective games

- [Blackout](https://kingdomovuigeil.github.io/gridroom/blackout/) · Reconstruct where each guest stood before and after the power outage. Find the guest who reached the victim. The 16 cases progress from Very easy to Hard.
- [Blackout cases 13–16](https://kingdomovuigeil.github.io/gridroom/blackout/?case=13) · Investigate two floors. Each guest can stay put, pass through one door or use a staircase with matching letters. Use the room guide to check exhibit colors and connections. The victim takes up a place in the room but is excluded from guest counts.
- [Eyewitness](https://kingdomovuigeil.github.io/gridroom/eyewitness/) · Match the guests to the sightlines on the floor plan. Look through glass and follow reflections to find the unseen witness who committed the murder.

Both games are available in German and English. Choose a portrait and tap a room or arrow to place it. Tap a placed piece to remove it. The game stores progress and stars in your browser. Append `?case=1` to a game URL and replace the number to share a particular case. Eyewitness includes 12 cases.

## Word games

[Language Hacker](https://kingdomovuigeil.github.io/gridroom/language-hacker/) and [Alphabet Economy](https://kingdomovuigeil.github.io/gridroom/alphabet-economy/).

## Run locally

From the repository folder, run `python -m http.server 4173` and open [localhost:4173](http://localhost:4173/). No install or build step is required.

Run `node verify.mjs` to confirm that every board has exactly one solution and that the stored solution satisfies its rules. Board layouts, clues, and rules live in the three game modules.

Run `node blackout/verify.mjs` and `node eyewitness/verify.mjs` with Node.js 22.18+ to enumerate the legal placements and verify each mystery has exactly one solution.
