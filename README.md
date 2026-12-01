# Gridroom

[Play Gridroom](https://kingdomovuigeil.github.io/gridroom/)

Three placement puzzles, each with a 5 × 5, 6 × 6, and 7 × 7 board.

- **Beacon** has one beacon in every row and column. Numbered stations count their neighboring beacons.
- **Tidepath** has a single water path between two gates. Shore numbers count nearby path cells.
- **Canopy** uses wildflower arrows to place trees. Each flower sees one tree and each tree is seen by two flowers.

Use **Place** to add or remove a piece and **Mark empty** to cross out a square. Right-clicking a playable square also toggles a cross. Use Tab to enter the board, the arrow keys to navigate, and Enter or Space to play. Hints explain a deduction and highlight a square. The browser saves progress on each board.

## Run locally

From the repository folder, run `python -m http.server 4173` and open [localhost:4173](http://localhost:4173/). No install or build step is required.

Run `node verify.mjs` to confirm that every board has exactly one solution and that the stored solution satisfies its rules. Board layouts, clues, and rules live in the three game modules.
