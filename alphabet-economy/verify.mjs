// Run with Node.js 24 or newer. No packages or server required.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { alphabet, names, mask, normalize, dictionary, evaluate, remaining, solve, suggest, starsFor } from './engine.js';

const read = async file => JSON.parse(await readFile(new URL(file, import.meta.url), 'utf8'));
const [words, boards] = await Promise.all([read('./words.json'), read('./boards.json')]);
const dict = dictionary(words);
assert.equal(alphabet, 'ABCDEFGHIJKLMNOPQRSTUVWXYZ');
assert.equal(boards.length, 450);
assert.deepEqual(Object.keys(words).sort(), Object.keys(names).sort());
assert.equal(new Set(Object.values(names)).size, 28);
assert.equal(normalize(' São   Tomé! '), 'SAOTOME');
assert.equal(mask(''), 0);
assert.equal(mask('ABBA'), -1);
assert.equal(mask('RED1'), -1);
assert.equal(mask(alphabet), 2 ** 26 - 1);

const costs = {};
let entries = 0;
for (const [id, list] of Object.entries(words)) {
  assert.ok(list.length > 0, 'Empty category: ' + id);
  assert.equal(dict[id].valid.size, list.length, 'Duplicate or unplayable entry: ' + id);
  entries += list.length;
  costs[id] = list.map(word => {
    assert.match(word, /^[a-z]{2,26}$/);
    assert.equal(new Set(word).size, word.length, 'Repeated letter in ' + word);
    assert.ok(dict[id].valid.has(word.toUpperCase()));
    const bits = [...word].reduce((n, c) => n + 2 ** (c.charCodeAt(0) - 97), 0);
    assert.equal(mask(word.toUpperCase()), bits);
    return [word.length, bits];
  }).sort((a, b) => a[0] - b[0]);
}

// The stored target checks the solver's letter efficiency, independent of player scores.
// Use raw lists, including anagrams, without engine search or option pruning.
function canBeat(ids, target) {
  const groups = ids.map(id => costs[id]).sort((a, b) => a.length - b.length);
  const lower = Array(groups.length + 1).fill(0);
  for (let i = groups.length - 1; i >= 0; i--) {
    lower[i] = groups[i][0][0] + lower[i + 1];
  }
  function visit(index, used, budget) {
    if (index === groups.length) return true;
    for (const [length, bits] of groups[index]) {
      if (length + lower[index + 1] > budget) break;
      if (!(used & bits) && visit(index + 1, used | bits, budget - length)) return true;
    }
    return false;
  }
  return visit(0, 0, alphabet.length - target - 1);
}

function checkAnswer(ids, answer, expectedLeft) {
  const context = ids.join(', ') + ' / ' + String(answer);
  assert.ok(Array.isArray(answer), 'No solution: ' + context);
  assert.equal(answer.length, ids.length, context);
  answer.forEach((word, i) => assert.ok(words[ids[i]].includes(word.toLowerCase()), context));
  const letters = answer.join('');
  assert.equal(new Set(letters).size, letters.length, context);
  assert.equal(alphabet.length - letters.length, expectedLeft, context);
  assert.equal(remaining(answer), expectedLeft, context);
  const evaluated = evaluate(dict, ids, answer);
  assert.equal(evaluated.count, ids.length, context);
  assert.equal(evaluated.points, ids.length, context);
  assert.ok(evaluated.valid.every(Boolean), context);
  assert.equal(evaluated.left, expectedLeft, context);
  answer.forEach((word, i) => {
    for (const letter of word) assert.equal(evaluated.owners.get(letter), i, context);
  });
}

const opening = boards[0].ids;
assert.deepEqual(opening, ['animal', 'colour', 'fruit', 'body']);
const example = ['CAT', 'RED', 'PLUM', 'SKIN'];
checkAnswer(opening, example, 12);
// Both solutions earn four points even though one spends three more letters.
const shorter = ['OX', 'RED', 'FIG', 'JAW'];
checkAnswer(opening, shorter, 15);
assert.deepEqual(solve(dict, opening, example), example);
assert.deepEqual(suggest(dict, opening, example, 0), example);
assert.equal(evaluate(dict, opening, ['', '', '', '']).points, 0);
assert.equal(evaluate(dict, opening, ['RED', 'CAT', 'FIG', '']).points, 1);
const conflict = ['CAT', 'RED', 'FIG', 'LIP'];
assert.deepEqual(evaluate(dict, opening, conflict).valid, [true, true, false, false]);
assert.equal(evaluate(dict, opening, conflict).left, 15);
assert.equal(evaluate(dict, opening, conflict).points, 2);
assert.equal(solve(dict, opening, conflict), null);
assert.equal(solve(dict, opening, ['CAT', 'RED', 'APPLE']), null);
assert.equal(solve(dict, opening, ['ZZZ']), null);
assert.equal(solve(dict, opening, ['RED']), null);
assert.equal(evaluate(dict, opening, ['', '', 'APPLE', '']).count, 0);

// CAT fits by itself but blocks the only colour. Keep PLUM and change CAT.
const tiny = dictionary({ animal: ['CAT', 'DOG'], colour: ['TAN'], fruit: ['PLUM'] });
const tinyIds = ['animal', 'colour', 'fruit'];
const stuck = ['CAT', '', 'PLUM'];
assert.equal(solve(tiny, tinyIds, stuck), null);
assert.deepEqual(suggest(tiny, tinyIds, stuck, 1), ['DOG', 'TAN', 'PLUM']);

const unique = new Set(), covered = new Set(), sizes = { 4: 0, 5: 0, 6: 0 };
let rows = 0;
for (const { ids, target } of boards) {
  assert.ok(Object.hasOwn(sizes, ids.length));
  sizes[ids.length]++;
  const signature = [...ids].sort().join('/');
  assert.equal(new Set(ids).size, ids.length, 'Repeated category: ' + signature);
  assert.ok(!unique.has(signature), 'Repeated board: ' + signature);
  unique.add(signature);
  for (const id of ids) {
    assert.ok(Object.hasOwn(names, id), 'Unexpected category: ' + id);
    covered.add(id);
  }
  assert.ok(Number.isInteger(target) && target >= 0 && target <= 26 - 2 * ids.length);
  const answer = solve(dict, ids);
  checkAnswer(ids, answer, target);
  assert.ok(!canBeat(ids, target), 'Target is too low: ' + signature);
  assert.deepEqual(suggest(dict, ids, answer, 0), answer);
  checkAnswer(ids, suggest(dict, ids, ids.map(() => ''), 0), target);
  for (let i = 0; i < ids.length; i++) {
    rows++;
    const partial = Object.freeze(answer.map((word, j) => i === j ? '' : word));
    assert.equal(evaluate(dict, ids, partial).points, ids.length - 1);
    const fixed = solve(dict, ids, partial);
    const hint = suggest(dict, ids, partial, i);
    for (const completion of [fixed, hint]) {
      checkAnswer(ids, completion, target);
      partial.forEach((word, j) => {
        if (word) assert.equal(completion[j], word, 'Changed a compatible word on ' + signature);
      });
    }
  }
}
assert.deepEqual(sizes, { 4: 150, 5: 150, 6: 150 });
assert.equal(covered.size, Object.keys(names).length);
for (const hints of [0,1,2,4,10]) {
  for (const lists of [0,1,2,4,10]) {
    const expected = hints+lists===0 ? 3 : hints+lists===1 ? 2 : 1;
    assert.equal(starsFor({hints,lists}),expected);
    assert.ok(starsFor({hints,lists,legacyHelp:true}) < 3);
  }
}
console.log('PASS:', unique.size, 'unique boards,', covered.size,
  'categories,', entries, 'entries,', rows, 'fixed-word and hint checks, category points and star ratings.');
