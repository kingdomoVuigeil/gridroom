import assert from 'node:assert/strict';
import {cases, roomNames, violations} from './cases.js';
import {doorway} from './manor.js';
import './check-hard.mjs';

// Rebuild every possible journey independently from the floor plan. This
// checks uniqueness without assuming a culprit or trusting clue pruning.
function enumerate(c) {
  const { target, rooms, names, doors, clues } = c;
  const n = names.length;
  const routes = [];
  for (let from = 0; from < rooms.length; ++from) {
    if (from === target) continue;
    routes.push([from,from]);
    for (const [a,b] of doors) {
      if (a === from) routes.push([from,b]);
      if (b === from) routes.push([from,a]);
    }
  }
  const start = rooms.map(() => 0);
  const end = rooms.map(() => 0);
  end[target] = 1;
  const board = [Array(n).fill(-1), Array(n).fill(-1)];
  let total = 0, solved = 0;
  function place(p) {
    if (p === n) {
      if (end[target] !== 2) return;
      ++total;
      for (const clue of clues) if (clue.test(board) !== true) return;
      assert.deepEqual(board, c.solution, 'Unexpected solution for ' + c.title[1]);
      ++solved;
      return;
    }
    for (const [from,to] of routes) {
      if (start[from] === 2 || end[to] === 2) continue;
      start[from]++; end[to]++;
      board[0][p] = from; board[1][p] = to;
      place(p + 1);
      start[from]--; end[to]--;
    }
  }
  place(0);
  assert.equal(solved, 1, 'Expected one solution for ' + c.title[1]);
  return total;
}

function checkCase(c) {
  const {victim,names,female,rooms,target,solution,doors,clues,killer} = c;
  assert.equal(names.length, female.length);
  assert(female.every(g => g === 0 || g === 1));
  assert.equal(new Set([...names,victim].map(n => n[0])).size, names.length + 1);
  assert.equal(new Set(rooms).size, rooms.length);
  assert(rooms.every(r => roomNames[r]));
  const w = rooms.length / 2;
  for (const [a,b] of doors) {
    const d = Math.abs(a % w - b % w) + Math.abs(Math.floor(a/w) - Math.floor(b/w));
    assert(a >= 0 && b < rooms.length && a < b && d === 1);
  }
  assert.equal(doors.length, new Set(doors.map(d => d.join(','))).size);
  assert(killer >= 0 && solution[1][killer] === target);
  assert.deepEqual(violations(c, solution), []);
  const blank = solution.map(side => side.map(() => -1));
  assert(clues.every(f => f.test(blank) === null));
  for (const pair of [c.title,c.intro,...clues.map(f => f.text)]) {
    assert.equal(pair.length, 2);
    assert(pair.every(s => s.length && !s.includes('undefined')));
  }
  // No subset of the right answer should cause a contradiction.
  for (let i = 0; i < 2 ** (2 * names.length); ++i) {
    const b = solution.map((side,t) => side.map((r,p) => i & (1 << (p + t * side.length)) ? r : -1));
    assert.equal(violations(c,b).length, 0);
    assert(clues.every(f => f.test(b) !== false));
  }
  for (const lang of [0,1]) {
    const invalid = structuredClone(blank);
    invalid[0][0] = target;
    assert(violations(c, invalid, lang).length);
    invalid[0][0] = -1;
    invalid[1].fill((target+1) % rooms.length);
    assert.equal(violations(c, invalid, lang).length, 2);
    invalid[1] = blank[1].slice();
    invalid[0][0] = 0;
    invalid[1][0] = rooms.length - 1;
    assert(violations(c, invalid, lang).length);
  }
}

assert.deepEqual(cases.map(c => c.difficulty), [1,2,3,4].flatMap(d => Array(4).fill(d)));
// Check the clickable floor plans against the movement rules, including doors
// between rooms of different sizes and the two ends of each staircase.
for (const c of cases.filter(c => c.boxes)) {
  const {rooms, boxes, doors, stairs, solution} = c;
  assert(rooms.every(r => roomNames[r]));
  assert.deepEqual(violations(c,solution), []);
  assert.equal(new Set(stairs.flat()).size, stairs.length * 2);
  for (const floor of [0,1]) {
    const cells = new Set();
    for (const [f,x,y,w,h] of boxes) {
      if (f !== floor) continue;
      assert(x >= 0 && y >= 0 && x+w <= 120 && y+h <= 56);
      for (let u=x; u<x+w; ++u) for (let v=y; v<y+h; ++v) {
        const key = v*120 + u;
        assert(!cells.has(key), 'Overlapping rooms');
        cells.add(key);
      }
    }
    assert.equal(cells.size,120*56);
  }
  for(const [a,b] of doors) {
    if(boxes[a][0] === boxes[b][0]) doorway(boxes[a], boxes[b]);
  }
  for (let a=0; a<rooms.length; ++a) {
    if (a === c.target) continue;
    for (let b=0; b<rooms.length; ++b) {
      const step = solution.map(row => row.map(()=>-1));
      step[0][0]=a;
      step[1][0]=b;
      const allowed=a===b || doors.some(pair=>pair.includes(a) && pair.includes(b));
      for(const lang of [0,1]) assert.equal(!violations(c,step,lang).length,allowed);
    }
  }
}
for (const c of cases.filter(c => !c.boxes)) {
  checkCase(c);
  const total = enumerate(c);
  console.log(c.title[1] + ' ✓ 1 solution from ' + total + ' valid arrangements');
}
