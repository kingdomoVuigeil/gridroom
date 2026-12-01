import assert from 'node:assert/strict';
import beacon, { countSolutions as countBeacon } from './beacon.mjs';
import tidepath, { countSolutions as countTidepath } from './tidepath.mjs';
import canopy, { countSolutions as countCanopy } from './canopy.mjs';

for (const [game, countSolutions] of [[beacon, countBeacon], [tidepath, countTidepath], [canopy, countCanopy]]) {
  for (const level of game.levels) {
    const name = game.name + ' · ' + level.name;
    assert.equal(level.board.length, level.size, name + ' height');
    assert.ok(level.board.every(row => row.length === level.size), name + ' width');
    assert.equal(countSolutions(level), 1, name + ' solution count');

    const marks = new Set();
    assert.equal(game.check(level, marks).solved, false, name + ' blank board');
    while (marks.size < level.solution.length) {
      const { index, message } = game.hint(level, marks);
      assert.ok(message && level.solution.includes(index) && !marks.has(index), name + ' hint');
      marks.add(index);
    }

    assert.equal(game.check(level, new Set(level.solution)).solved, true, name + ' stored solution');
    assert.equal(game.check(level, marks).solved, true, name + ' hint solution');
    console.log(name + ' — one verified solution');
  }
}
