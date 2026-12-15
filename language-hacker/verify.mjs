import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { clean, grade, points, pool, createRound } from './engine.js';

const bank = JSON.parse(readFileSync(new URL('./puzzles.json',import.meta.url), 'utf8'));
for (const puzzle of bank) {
  Object.freeze(puzzle.clues);
  Object.freeze(puzzle);
}
Object.freeze(bank);
assert.equal(bank.length, 500);
assert.equal(new Set(bank.map(p => p.answer)).size, 500);
assert.equal(new Set(bank.map(p => p.number)).size, 500);
assert.equal(clean(' 0 tO!! LL\n'), 'TOLL');
assert.equal(clean('öüo\u0308 u\u0308äÖÜáőűŰ-⚡'), 'ÖÜÖÜÖÜ');
assert.equal(clean(undefined), '');
assert.equal(points(), 100);
assert.equal(points(0, 1), 75);
assert.equal(points(1, 0), 80);
assert.equal(points(2, 1), 35);
assert.equal(points(3, 1), 15);
assert.equal(points(2, 2), 10);
assert.equal(points(0, 7), 10);
assert.equal(points(10, 0), 10);
assert.deepEqual(grade('TOLL', 'llll'), ['absent','absent','correct','correct']);
assert.deepEqual(grade('TOLL', 'LILT'), ['present','absent','correct','present']);
assert.deepEqual(grade('TOLL', 'LLOL'), ['present','absent','present','correct']);
assert.deepEqual(grade('HAT', 'AAA'), ['absent','correct','absent']);
assert.deepEqual(grade('HAT', 'A'), ['present','absent','absent']);
assert.deepEqual(grade('ÖL', 'lo\u0308'), ['present','present']);
assert.deepEqual(grade('FÜGE', 'FUGE'), ['correct','absent','correct','correct']);
assert.deepEqual(grade('BANK', ''), Array(4).fill('absent'));
assert.deepEqual(grade('HAT', 'HATS'), Array(3).fill('correct'));
for (const {answer} of bank) {
  assert.equal(clean(answer.toLowerCase().normalize('NFD')), answer);
  assert.deepEqual(grade(answer, answer.toLowerCase()), Array(answer.length).fill('correct'));
  for (const guess of [answer.split('').reverse().join(''), answer[0].repeat(answer.length)]) {
    // Independent check, counting exact letters and total claimed letters.
    const marks = grade(answer, guess);
    assert.equal(marks.length, answer.length);
    for (let i=0; i<answer.length; i++) {
      assert.equal(marks[i] === 'correct', answer[i] === guess[i]);
    }
    for (const letter of new Set(guess)) {
      const expected = Math.min([...answer].filter(c => c===letter).length, [...guess].filter(c => c===letter).length);
      assert.equal(marks.filter((m,i) => m!=='absent' && guess[i]===letter).length, expected);
    }
  }
}
const opener = createRound(bank,{languages:'all',difficulty:'all'},[],true);
assert.deepEqual(opener.slice(0,3).map(p=>p.answer),['TOLL','NAP','GIFT']);
assert(opener.every(p=>p.difficulty==='standard'));
assert.equal(new Set(opener.map(p=>p.number)).size,10);
assert.deepEqual(pool(bank,{}),bank);
let rounds=0, configurations=0;
for (const [languages,total] of Object.entries({all:500,'en-de':380,'en-hu':124,'de-hu':84,trio:44})) {
  for (const difficulty of ['all','standard','challenge']) {
    const config=Object.freeze({languages,difficulty});
    const eligible=pool(bank,config);
    assert.equal(eligible.length, difficulty==='all'?total:total/2);
    const lookup=new Map(eligible.map(p=>[p.number,p]));
    for (const p of eligible) {
      const original=bank.find(i=>i.number===p.number);
      assert.equal(p.answer,original.answer);
      assert.equal(p.difficulty,original.difficulty);
      if(difficulty!=='all')assert.equal(p.difficulty,difficulty);
      const codes = languages === 'all' ? Object.keys(original.clues) : languages === 'trio' ? ['en','de','hu'] : languages.split('-');
      assert.deepEqual(Object.keys(p.clues),codes);
      for (const c of codes) assert.equal(p.clues[c],original.clues[c]);
    }
    const seen=[];
    const cutoff=Math.ceil(eligible.length/10);
    for (let i=0;i<cutoff*3+1;i++) {
      const last=new Map(seen.map((id,j)=>[id,j]));
      const fresh=eligible.filter(p=>!last.has(p.number));
      const used=eligible.filter(p=>last.has(p.number)).sort((a,b)=>last.get(a.number)-last.get(b.number));
      const batch=createRound(bank,config,Object.freeze([...seen]),i===0);
      assert.equal(batch.length,10);
      assert.equal(new Set(batch.map(p=>p.number)).size,10);
      assert.equal(new Set(batch.map(p=>p.answer)).size,10);
      for (const p of batch) assert.deepEqual(p,lookup.get(p.number));
      const repeats=batch.filter(p=>last.has(p.number)).map(p=>p.number);
      assert.deepEqual(new Set(repeats),new Set(used.slice(0,Math.max(0,10-fresh.length)).map(p=>p.number)));
      if(languages==='all' && i<=1) {
        assert(batch.filter(p=>'hu' in p.clues).length>=4);
        assert(batch.some(p=>Object.keys(p.clues).length===3));
        assert(batch.some(p=>!p.clues.en));
        assert(batch.some(p=>!p.clues.de));
        assert(batch.some(p=>!p.clues.hu));
      }
      seen.push(...batch.map(p=>p.number));
      if(i+1===cutoff) {
        assert.equal(new Set(seen.slice(0,eligible.length-10)).size,eligible.length-10);
        assert.equal(new Set(seen).size,eligible.length);
      }
      rounds++;
    }
    configurations++;
    console.log(languages,difficulty,eligible.length,'eligible,',cutoff*3+1,'rounds OK');
  }
}
assert.deepEqual(createRound([],{}),[]);
console.log('PASS:',configurations,'configurations,',rounds,'rounds, all 500 puzzles.');
