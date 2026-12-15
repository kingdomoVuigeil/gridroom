// The primary language chooses the text of BOTH clues. The labels identify the
// languages in which the shared spelling has those meanings.
export const languages = {
  en:'English', de:'Deutsch', hu:'Magyar', fr:'Français', es:'Español',
  it:'Italiano', pt:'Português', nl:'Nederlands', pl:'Polski', cs:'Čeština',
  sk:'Slovenčina', hr:'Hrvatski', ro:'Română', sv:'Svenska', da:'Dansk', no:'Norsk'
};
export const classic = ['en','de','hu'];
export const dataFiles=['puzzles','translations','pairs-de-en','pairs-fr-hu','pairs-south','pairs-central','pairs-north'];
export const levels = {all:'Mixed',standard:'Standard',challenge:'Challenge'};

export function validConfig(config) {
  if (!config || !Object.hasOwn(levels,config.difficulty) || typeof config.languages!=='string') return false;
  const {languages:mode,primary}=config;
  if (mode==='all' || mode==='trio') return classic.includes(primary);
  const codes=mode.split('-');
  return codes.length===2 && codes[0]===primary && codes[0]!==codes[1]
    && codes.every(code=>Object.hasOwn(languages,code));
}

export function preferredCode(locales) {
  for (const locale of locales) {
    const code=locale.toLowerCase().split('-')[0];
    if (['nb','nn'].includes(code)) return 'no';
    if (Object.hasOwn(languages,code)) return code;
  }
  return 'en';
}

export function initialPair(primary) {
  return {primary,languages:[primary,primary==='en'?'de':'en'].join('-'),difficulty:'all'};
}

// Existing rounds keep their IDs and progress, including the original mixed mode.
export function upgradeConfig(config,preferred) {
  if (!config || config.primary!==undefined) return config;
  const mode=config.languages;
  const choices=mode==='all'||mode==='trio'?classic:mode.split('-');
  const primary=choices.includes(preferred)?preferred:choices[0];
  const ordered=choices.length===2?[primary,choices.find(c=>c!==primary)].join('-'):mode;
  return {...config,primary,languages:ordered};
}

export function buildBank(original,translations,packs) {
  const bank=original.map(({number,answer,difficulty,clues})=>{
    const codes=Object.keys(clues);
    const texts={en:Object.values(clues),de:translations.de[number],hu:translations.hu[number]};
    return {number,answer,difficulty,codes,texts};
  });
  for (const pack of packs) {
    for (const [pair,byLevel] of Object.entries(pack)) {
      const codes=pair.split('-');
      const [a,b]=codes;
      for (const [difficulty,rows] of Object.entries(byLevel)) {
        for (const [answer,aa,ab,ba,bb] of rows) {
          bank.push({number:pair+'/'+answer,answer,difficulty,codes,texts:{[a]:[aa,ab],[b]:[ba,bb]}});
        }
      }
    }
  }
  return bank;
}

const ROUND_SIZE = 10;
const INTRO = ['TOLL', 'NAP', 'GIFT', 'MOND', 'KIND', 'HAT', 'BOLT', 'MIST', 'FAST', 'ANGEL'];

export function clean(text) {
  return String(text ?? '').normalize('NFC').replace(/[^\p{Script=Latin}]/gu, '').toUpperCase();
}

export function points(errors = 0, hints = 0) {
  const count = value => Math.max(0, Math.trunc(value) || 0);
  return Math.max(10, 100 - 20 * count(errors) - 25 * count(hints));
}

export function grade(answer, guess) {
  const target = clean(answer);
  const input = clean(guess).slice(0, target.length);
  const marks = Array(target.length).fill('absent');
  const remaining = new Map();

  // Reserve exact matches before spending any letters on misplaced guesses.
  for (let i = 0; i < target.length; i++) {
    const letter = target[i];
    if (letter === input[i]) marks[i] = 'correct';
    else remaining.set(letter, (remaining.get(letter) || 0) + 1);
  }
  for (let i = 0; i < input.length; i++) {
    const n = remaining.get(input[i]);
    if (marks[i] !== 'correct' && n > 0) {
      marks[i] = 'present';
      remaining.set(input[i], n - 1);
    }
  }
  return marks;
}

export function pool(bank, config) {
  if (!validConfig(config)) return [];
  const {languages:mode,primary,difficulty}=config;
  const required=mode==='all'?null:mode==='trio'?classic:mode.split('-');
  const result=[];
  for (const {number,answer,codes,texts,difficulty:level} of bank) {
    if (difficulty!=='all' && level!==difficulty) continue;
    if (!required && typeof number!=='number') continue;
    if (required && !required.every(c=>codes.includes(c))) continue;
    const order=required||codes;
    const display=order.includes(primary)?[primary,...order.filter(c=>c!==primary)]:order;
    const clues=Object.fromEntries(display.map(code=>[code,texts[primary][codes.indexOf(code)]]));
    result.push({number,answer,difficulty:level,clues});
  }
  return result;
}

export function accentKeys(candidates) {
  return [...new Set(candidates.map(p=>p.answer).join('').replace(/[A-Z]/g,''))].sort().join('');
}

function shuffle(items) {
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
}

// In mixed rounds reserve four slots for Hungarian, including one triple.
// Extra words can fill any slot once a particular language group runs out.
function mixedDraw(fresh) {
  const groups = { enDe: [], enHu: [], deHu: [], trio: [] };
  for (const puzzle of fresh) {
    const { en, de, hu } = puzzle.clues;
    const group = !hu ? 'enDe' : !de ? 'enHu' : !en ? 'deHu' : 'trio';
    groups[group].push(puzzle);
  }
  const picked = [
    ...groups.enDe.splice(0, 6), ...groups.enHu.splice(0, 2),
    ...groups.deHu.splice(0, 1), ...groups.trio.splice(0, 1)
  ];
  if (picked.length < ROUND_SIZE) {
    const spare = shuffle(Object.values(groups).flat());
    picked.push(...spare.slice(0, ROUND_SIZE - picked.length));
  }
  return shuffle(picked);
}

export function createRound(bank, config, seen = [], first = false) {
  const {languages:mode,difficulty} = config;
  const candidates = pool(bank, config);
  if (first && mode === 'all' && difficulty === 'all') {
    const byAnswer = new Map(candidates.map(puzzle => [puzzle.answer, puzzle]));
    const opening = INTRO.map(answer => byAnswer.get(answer));
    if (opening.every(Boolean)) return opening;
  }

  if (first && difficulty==='all' && ['en-de','de-en'].includes(mode)) {
    const byAnswer=new Map(candidates.map(p=>[p.answer,p]));
    const opening=['GIFT','KIND','HAT','ANGEL','MIST','TOLL','FAST','ROCK','BANK','RING'].map(w=>byAnswer.get(w));
    if (opening.every(Boolean)) return opening;
  }
  // With duplicate history entries only the latest occurrence determines age.
  const last = new Map(seen.map((number, index) => [number, index]));
  const fresh = [], used = [];
  for (const puzzle of candidates) {
    (last.has(puzzle.number) ? used : fresh).push(puzzle);
  }
  shuffle(fresh);
  if (fresh.length >= ROUND_SIZE) {
    return mode === 'all' ? mixedDraw(fresh) : fresh.slice(0, ROUND_SIZE);
  }
  used.sort((a, b) => last.get(a.number) - last.get(b.number));
  return shuffle(fresh.concat(used.slice(0, ROUND_SIZE - fresh.length)));
}
