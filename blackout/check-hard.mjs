import assert from 'node:assert/strict';
import { hardCases } from './hard.js';

// Enumerate entire legal journeys, assigning the most constrained guest first.
// Never read the intended solution or killer while deciding which routes to try.
function search({rooms, doors, names, target, clues}, limit = Infinity) {
  const count = names.length;
  const board = [Array(count).fill(-1), Array(count).fill(-1)];
  const occupied = [rooms.map(() => 0), rooms.map(() => 0)];
  occupied[1][target] = 1;
  const routes = rooms.flatMap((_,r) => [[r,r]]);
  for (const [a,b] of doors) routes.push([a,b], [b,a]);
  const possible = () => clues.every(c => c.test(board) !== false);

  const choices = names.map((_,person) => {
    const list = [];
    for (const [a,b] of routes) {
      if (a === target) continue;
      board[0][person] = a;
      board[1][person] = b;
      if (possible()) list.push([a,b]);
    }
    board[0][person] = board[1][person] = -1;
    return { person, list };
  });
  choices.sort((a,b) => a.list.length - b.list.length);

  const solutions = [];
  function visit(i) {
    if (i === count) {
      if (occupied[1][target] !== 2) return;
      assert(clues.every(c => c.test(board) === true), 'Unresolved clue on a full board');
      solutions.push(board.map(b => b.slice()));
      return;
    }
    const { person, list } = choices[i];
    for (const [a,b] of list) {
      if (occupied[0][a] >= 2 || occupied[1][b] >= 2) continue;
      if (i === count - 1 && occupied[1][target] === 1 && b !== target) continue;
      board[0][person] = a;
      board[1][person] = b;
      occupied[0][a]++;
      occupied[1][b]++;
      if (possible()) visit(i + 1);
      occupied[0][a]--;
      occupied[1][b]--;
      board[0][person] = board[1][person] = -1;
      if (solutions.length >= limit) return;
    }
  }
  visit(0);
  return solutions;
}

function checkLayout({rooms, boxes, doors, stairs, items}) {
  assert.equal(new Set(rooms).size, rooms.length);
  assert.equal(boxes.length, rooms.length);
  assert.equal(items.length, rooms.length);
  for (const [kind,color] of items) {
    assert(['vase','key','clock','lamp'].includes(kind));
    assert(['red','blue','green','yellow'].includes(color));
  }
  for (const [floor,x,y,w,h] of boxes) {
    assert(floor === 0 || floor === 1);
    assert([x,y,w,h].every(Number.isFinite));
    assert(w > 0 && h > 0);
  }
  const edge = ([a,b]) => a < b ? a + '-' + b : b + '-' + a;
  assert.equal(new Set(doors.map(edge)).size, doors.length);
  assert.equal(new Set(stairs.map(edge)).size, stairs.length);
  for (const [a,b] of doors) {
    assert(a !== b && boxes[a] && boxes[b]);
    assert.equal(boxes[a][0] !== boxes[b][0], stairs.some(pair => edge(pair) === edge([a,b])));
  }
  assert(stairs.every(s => doors.some(d => edge(d) === edge(s))));
  const seen = new Set([0]);
  for (const room of seen) {
    for (const pair of doors) if (pair.includes(room)) pair.forEach(r => seen.add(r));
  }
  assert.equal(seen.size, rooms.length);
}

let stairMurders = 0;
assert.equal(hardCases.length, 4);
for (const c of hardCases) {
  checkLayout(c);
  const { names, victim, female, clues, boxes, solution, target, killer } = c;
  assert.equal(names.length, 6);
  assert.equal(new Set([...names,victim].map(n => n[0])).size, 7);
  assert(female.length === 6 && female.every(x => x === 0 || x === 1));
  assert.equal(c.difficulty, 4);
  for (const pair of [c.title, c.intro, ...clues.map(f => f.text)]) {
    assert.equal(pair.length, 2);
    assert(pair.every(s => s.length && !/undefined|[;:—]/.test(s)), pair.join(' / '));
  }
  // In particular, assigning people in any order must never reject a correct board.
  for (let mask = 0; mask < 4096; ++mask) {
    const board = solution.map((phase,t) => phase.map((r,p) => mask & (1 << (p + 6*t)) ? r : -1));
    for (const clue of clues) {
      const state = clue.test(board);
      assert(state === null || state === true, clue.text[1]);
      if (!mask) assert.equal(state, null);
      if (mask === 4095) assert.equal(state, true);
    }
  }
  const answers = search(c);
  assert.equal(answers.length, 1, c.title[1] + ' must have exactly one solution');
  assert.deepEqual(answers[0], solution);
  assert.equal(answers[0][1].indexOf(target), killer);
  assert(killer >= 0);
  const usedStairs = i => boxes[solution[0][i]][0] !== boxes[solution[1][i]][0];
  assert(names.some((_,i) => usedStairs(i)));
  if (usedStairs(killer)) stairMurders++;
  // A genuinely necessary clue rules out at least one other legal completion.
  for (const clue of clues) {
    const without = { ...c, clues: clues.filter(f => f !== clue) };
    assert.equal(search(without, 2).length, 2, 'Redundant clue: ' + clue.text[1]);
  }
  console.log(c.title[1] + ' ✓ one solution, one culprit, every clue needed');
}
assert(stairMurders > 0);
