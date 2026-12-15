const ROUND_SIZE = 10;
const INTRO = ['TOLL', 'NAP', 'GIFT', 'MOND', 'KIND', 'HAT', 'BOLT', 'MIST', 'FAST', 'ANGEL'];

export function clean(text) {
  return String(text ?? '').normalize('NFC').toUpperCase().replace(/[^A-ZÖÜ]/gu, '');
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

export function pool(bank, { languages = 'all', difficulty = 'all' } = {}) {
  const required = languages === 'all' ? null :
    languages === 'trio' ? ['en', 'de', 'hu'] : languages.split('-');
  const result = [];
  for (const puzzle of bank) {
    if (difficulty !== 'all' && puzzle.difficulty !== difficulty) continue;
    if (required && !required.every(code => puzzle.clues[code])) continue;
    const clues = required
      ? Object.fromEntries(required.map(code => [code, puzzle.clues[code]]))
      : { ...puzzle.clues };
    result.push({ ...puzzle, clues });
  }
  return result;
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

export function createRound(bank, config = {}, seen = [], first = false) {
  const { languages = 'all', difficulty = 'all' } = config;
  const candidates = pool(bank, config);
  if (first && languages === 'all' && difficulty === 'all') {
    const byAnswer = new Map(candidates.map(puzzle => [puzzle.answer, puzzle]));
    const opening = INTRO.map(answer => byAnswer.get(answer));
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
    return languages === 'all' ? mixedDraw(fresh) : fresh.slice(0, ROUND_SIZE);
  }
  used.sort((a, b) => last.get(a.number) - last.get(b.number));
  return shuffle(fresh.concat(used.slice(0, ROUND_SIZE - fresh.length)));
}
