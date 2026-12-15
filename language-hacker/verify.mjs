import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  clean, grade, points, pool, createRound, validConfig, upgradeConfig, initialPair,
  preferredCode, classic, languages, levels, accentKeys, buildBank, dataFiles
} from './engine.js';
import {flag, labelFor, prompt, question} from './languages.js';
import {landmark} from './landmarks.js';

const read = file=>JSON.parse(readFileSync(new URL('./'+file+'.json',import.meta.url),'utf8'));
const [original,translations,...packs]=dataFiles.map(read);
const bank=buildBank(original,translations,packs);
const codes=Object.keys(languages);
assert.equal(codes.length,16);
assert.equal(original.length,500);
assert.equal(new Set(original.map(p=>p.answer)).size,500);
assert.equal(new Set(bank.map(p=>p.number)).size,bank.length);
assert.equal(preferredCode(['zh-CN','de-AT','hu']), 'de');
assert.equal(preferredCode(['nn-NO']), 'no');
assert.equal(preferredCode(['ja-JP']), 'en');
assert.equal(validConfig({primary:'es',languages:'es-es',difficulty:'all'}),false);
assert.equal(validConfig({primary:'pl',languages:'it-pl',difficulty:'all'}),false);
assert.equal(validConfig({primary:'fr',languages:'trio',difficulty:'all'}),false);
assert.equal(validConfig({primary:'es',languages:'es-xx',difficulty:'all'}),false);
for (const mode of ['en-de','en-hu','de-hu','all','trio']) {
  for (const primary of codes) {
    const migrated=upgradeConfig({languages:mode,difficulty:'standard'},primary);
    assert.ok(validConfig(migrated));
    assert.deepEqual(upgradeConfig(migrated,'en'),migrated);
    assert.deepEqual(pool(bank,migrated).map(p=>p.number),
      original.filter(p=>p.difficulty==='standard' && (mode==='all'||(mode==='trio'?classic:mode.split('-')).every(c=>p.clues[c]))).map(p=>p.number));
  }
}
// The meaning order follows the two languages. Choose both texts from the primary.
const gift = primary=>pool(bank,initialPair(primary)).find(p=>p.answer==='GIFT').clues;
assert.deepEqual(gift('de'),{de:'Schädlicher Stoff, etwa Arsen',en:'Geschenk'});
assert.deepEqual(gift('en'),{en:'A present',de:'Poison'});
assert.equal(createRound(bank,initialPair('de'),[],true)[0].answer,'GIFT');
let clueCount=0;
for (const p of bank) {
  assert.match(p.answer,/^\p{Lu}{2,12}$/u);
  assert.ok(p.codes.every(c=>codes.includes(c)));
  assert.equal(new Set(p.codes).size,p.codes.length);
  assert.ok(['standard','challenge'].includes(p.difficulty));
  for (const primary of typeof p.number==='number'?classic:p.codes) {
    const clues=p.texts[primary];
    assert.equal(clues.length,p.codes.length,p.number);
    assert.equal(new Set(clues).size,clues.length,p.number);
    for(const text of clues) {
      assert.ok(text && text.trim()===text && !/[<>]/.test(text),p.number+' '+text);
      const words=text.toUpperCase().split(/[^\p{L}]+/u);
      assert.ok(!words.includes(p.answer),'Answer in clue: '+p.number+' '+text);
      clueCount++;
    }
    Object.freeze(clues);
  }
  Object.freeze(p.texts); Object.freeze(p.codes); Object.freeze(p);
}
Object.freeze(bank);
assert.equal(clean(' 0 tO!! LL\n'), 'TOLL');
assert.equal(clean('öüo\u0308 u\u0308äÖÜáőűŰ-⚡'), 'ÖÜÖÜÄÖÜÁŐŰŰ');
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
const byId=new Map(bank.map(p=>[p.number,p]));
let runs=0, configurations=0, directions=0, minimum=Infinity;
for (const primary of codes) {
  assert.ok(validConfig(initialPair(primary)));
  assert.ok(question[primary] && prompt[primary]);
  assert.ok(flag(primary).startsWith('<svg') && !flag(primary).includes('undefined'));
  if (!classic.includes(primary)) assert.ok(landmark(primary).endsWith('</svg>'));
  const modes=codes.filter(code=>code!==primary).map(code=>primary+'-'+code);
  if (classic.includes(primary)) modes.push('all','trio');
  for (const mode of modes) {
    const pair=mode.includes('-');
    const config={primary,languages:mode,difficulty:'all'};
    const all=pool(bank,config);
    if(pair) {
      const [a,b]=mode.split('-');
      assert.ok(labelFor(a,b));
      const reversed=pool(bank,{...config,primary:b,languages:b+'-'+a});
      assert.deepEqual(reversed.map(p=>p.number),all.map(p=>p.number));
      minimum=Math.min(minimum,all.length);
      directions++;
    } else assert.equal(all.length,mode==='all'?500:44);
    const partition=new Set();
    for (const difficulty of Object.keys(levels)) {
      const options=Object.freeze({...config,difficulty});
      const eligible=pool(bank,options);
      assert.ok(eligible.length>=10,mode+' '+difficulty+' only '+eligible.length);
      const alphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZ'+accentKeys(eligible);
      const lookup=new Map(eligible.map(p=>[p.number,p]));
      assert.equal(new Set(eligible.map(p=>p.answer)).size,eligible.length);
      for(const puzzle of eligible) {
        const p=byId.get(puzzle.number);
        if(difficulty!=='all') {
          assert.equal(p.difficulty,difficulty);
          assert.ok(!partition.has(p.number));
          partition.add(p.number);
        }
        const wanted=pair?mode.split('-'):p.codes;
        if(pair) assert.deepEqual(Object.keys(puzzle.clues),wanted);
        assert.equal(Object.keys(puzzle.clues).length,wanted.length);
        for(const code of wanted)assert.equal(puzzle.clues[code],p.texts[primary][p.codes.indexOf(code)]);
        assert.ok([...puzzle.answer].every(c=>alphabet.includes(c)));
      }
      const seen=[];
      for(let i=0;i<Math.ceil(eligible.length/10)+2;i++){
        const last=new Map(seen.map((id,j)=>[id,j]));
        const fresh=eligible.filter(p=>!last.has(p.number));
        const used=eligible.filter(p=>last.has(p.number)).sort((a,b)=>last.get(a.number)-last.get(b.number));
        const batch=createRound(bank,options,Object.freeze([...seen]),i===0);
        assert.equal(batch.length,10);
        assert.equal(new Set(batch.map(p=>p.answer)).size,10);
        for(const p of batch)assert.deepEqual(p,lookup.get(p.number));
        const repeats=batch.filter(p=>last.has(p.number)).map(p=>p.number);
        assert.deepEqual(new Set(repeats),new Set(used.slice(0,Math.max(0,10-fresh.length)).map(p=>p.number)));
        if (mode==='all' && i<=1) {
          assert(batch.filter(p=>'hu' in p.clues).length>=4);
          assert(batch.some(p=>Object.keys(p.clues).length===3));
        }
        seen.push(...batch.map(p=>p.number));
        runs++;
      }
      assert.equal(new Set(seen).size,eligible.length);
      configurations++;
    }
    assert.equal(partition.size,all.length);
  }
}
assert.equal(directions,240);
assert.equal(configurations,738);
assert.deepEqual(createRound([],initialPair('en')),[]);
console.log('PASS',bank.length,'puzzles,',clueCount,'localized clues,',directions,'directions,',configurations,
  'settings,',runs,'rounds, minimum',minimum,'puzzles per pair.');
