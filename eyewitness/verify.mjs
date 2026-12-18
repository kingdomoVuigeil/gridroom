import assert from 'node:assert/strict';
import {cases, trace} from './cases.js';

function* permutations(rest, taken = []) {
  if (!rest.length) yield taken;
  for (const id of rest) {
    yield* permutations(rest.filter(other => other !== id), [...taken, id]);
  }
}

// Independent sightlines, read from each board in row order.
// V is the victim, a digit is another spot, and # is an obstruction.
const expected = [
  '1V#V', '1VV#', 'V2V#', '1VV4V', 'V4V21', '1VVV3',
  'V0VV#3', 'V0V2V#', 'V2V454', 'V0V#V4', 'V0V2V2', '1VV4V#'
];
assert.equal(cases.length, expected.length);

let tested = 0;
for (const [index, c] of cases.entries()) {
  const title = c.title[0];
  const n = c.names.length;
  assert.equal(c.female.length, n, title);
  assert.equal(new Set(c.names.map(s => s[0])).size, n, title);
  assert.equal(c.spots.length, n, title);
  assert.equal(c.tiles.length, c.size, title);
  assert.ok(c.tiles.every(row => row.length === c.size && /^[.#w/\\]+$/.test(row)), title);
  const occupied = [c.target,...c.spots].map(([x,y]) => {
    assert.equal(c.tiles[y][x], '.', title);
    return x + c.size*y;
  });
  assert.equal(new Set(occupied).size,n+1,title);

  const rays = c.spots.map((_, id) => trace(c,id));
  const signature = rays.map(r => r.sees === -2 ? 'V' : r.sees === -1 ? '#' : r.sees).join('');
  assert.equal(signature, expected[index], title);
  for (const [id, {path,sees}] of rays.entries()) {
    assert.deepEqual(path[0], c.spots[id].slice(0,2), title);
    const [x,y] = path.at(-1);
    if (sees === -1) assert.equal(c.tiles[y][x], '#', title);
    else assert.deepEqual([x,y], sees === -2 ? c.target : c.spots[sees].slice(0,2), title);
    for (let k=1; k<path.length; k++) {
      const [a,b] = path[k-1], [u,v] = path[k];
      assert.equal(Math.abs(u-a)+Math.abs(v-b), 1, title);
    }
  }

  const choices = [...c.spots.keys()];
  const boards = [...permutations(choices)];
  tested += boards.length;
  const valid = boards.filter(board => c.clues.every(q => q.test([board]) === true));
  assert.deepEqual(valid, c.solution, title);
  assert.equal(valid.length, 1, title);
  const witnesses = choices.filter(i => rays[i].sees === -2);
  assert.ok(witnesses.length >= 2, title);
  const hidden = witnesses.filter(i => !rays.some(r => r.sees === i));
  assert.equal(hidden.length, 1, title);
  assert.equal(valid[0].indexOf(hidden[0]), c.killer, title);

  for (const clue of c.clues) {
    const note = title + ' / ' + clue.text[0];
    assert.equal(clue.test([Array(n).fill(-1)]), null, note);
    assert.ok(boards.every(a => typeof clue.test([a]) === 'boolean'), note);
    // Each clue eliminates at least one otherwise valid placement.
    assert.ok(boards.some(a => !clue.test([a]) &&
      c.clues.every(q => q === clue || q.test([a]))), note);
    for (let bits=0; bits<2**n; ++bits) {
      const part = valid[0].map((spot,i) => bits & (1 << i) ? spot : -1);
      assert.notEqual(clue.test([part]), false, note);
    }
  }
}

// All four directions for each mirror orientation.
for (const [mirror,turns] of [['/', 'ENWS'], ['\\', 'WSEN']]) {
  const edges = [[1,0],[2,1],[1,2],[0,1]];
  for (const [i,dir] of [...'NESW'].entries()) {
    const start = edges[(i+2)%4], target = edges['NESW'.indexOf(turns[i])];
    const c = {spots:[[...start,dir]], tiles:['...', '.'+mirror+'.', '...'], target};
    assert.deepEqual(trace(c,0), {path:[start,[1,1],target], sees:-2});
  }
}

console.log('Eyewitness:', cases.length, 'unique cases,', tested, 'placements checked.');
