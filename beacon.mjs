const levels = [
  {
    name: 'First Light',
    size: 5,
    board: ['0...2', '.1...', '...0.', '.2...', '...1.'],
    solution: [3, 9, 11, 15, 22],
  },
  {
    name: 'Relay',
    size: 6,
    board: ['....1.', '.2....', '1...0.', '..1...', '.0...1', '...0..'],
    solution: [5, 8, 13, 21, 28, 30],
  },
  {
    name: 'Night Watch',
    size: 7,
    board: ['..1..1.', '.......', '1.2....', '......0', '1......', '.....1.', '.0.1..0'],
    solution: [6, 9, 15, 24, 33, 35, 46],
  },
];

const isPlayable = char => char === '.';
const clueLabel = char => /^[012]$/.test(char) ? char : '';
const coordinates = (index, size) => `${String.fromCharCode(65 + index % size)}${Math.floor(index / size) + 1}`;

function neighbors(index, size) {
  const cells = [];
  if (index >= size) cells.push(index - size);
  if (index < size * (size - 1)) cells.push(index + size);
  if (index % size > 0) cells.push(index - 1);
  if (index % size < size - 1) cells.push(index + 1);
  return cells;
}

function requirements({ size, board }) {
  const cells = [...board.join('')];
  const line = Array.from({ length: size }, (_, i) => i);
  const playable = index => isPlayable(cells[index]);
  const rows = line.map(row => ({
    name: `Row ${row + 1}`,
    cells: line.map(column => row * size + column).filter(playable),
    amount: 1,
  }));
  const columns = line.map(column => ({
    name: `Column ${String.fromCharCode(65 + column)}`,
    cells: line.map(row => row * size + column).filter(playable),
    amount: 1,
  }));
  const stations = [];
  cells.forEach((char, index) => {
    if (clueLabel(char)) {
      stations.push({
        name: `Station ${coordinates(index, size)}`,
        index,
        cells: neighbors(index, size).filter(playable),
        amount: Number(char),
      });
    }
  });
  return { rows, columns, stations };
}

function check(level, marks) {
  const board = level.board.join('');
  const invalid = [...marks].filter(index => !isPlayable(board[index]));
  if (invalid.length) {
    return { solved: false, conflicts: invalid, message: 'Place beacons on ordinary cells.' };
  }

  const { rows, columns, stations } = requirements(level);
  const counts = [...rows, ...columns, ...stations].map(requirement => ({
    ...requirement,
    marked: requirement.cells.filter(cell => marks.has(cell)),
  }));
  const overfilled = counts.filter(({ marked, amount }) => marked.length > amount);
  const conflicts = new Set();
  for (const { marked, index } of overfilled) {
    marked.forEach(cell => conflicts.add(cell));
    if (index !== undefined) conflicts.add(index);
  }
  if (conflicts.size) {
    return {
      solved: false,
      conflicts: [...conflicts],
      message: `${overfilled[0].name} has too many beacons.`,
    };
  }

  if (marks.size < level.size) {
    return { solved: false, conflicts: [], message: `${marks.size} of ${level.size} beacons placed.` };
  }

  const underfilled = counts.filter(({ marked, amount }) => marked.length < amount);
  if (underfilled.length) {
    const { name, amount, marked } = underfilled[0];
    return {
      solved: false,
      conflicts: underfilled.map(({ index }) => index).filter(index => index !== undefined),
      message: `${name} needs ${amount} ${amount === 1 ? 'beacon' : 'beacons'} and sees ${marked.length}.`,
    };
  }

  return { solved: true, conflicts: [], message: 'Every row, column, and station is satisfied.' };
}

function hint(level, marks) {
  const { size, solution } = level;
  const { rows, columns, stations } = requirements(level);
  const allRequirements = [...stations, ...rows, ...columns];
  const misplaced = [...marks].filter(index => !solution.includes(index));
  if (misplaced.length) {
    const index = misplaced[0];
    const coordinate = coordinates(index, size);
    const overfilled = allRequirements.find(requirement => requirement.cells.includes(index) &&
      requirement.cells.filter(cell => marks.has(cell)).length > requirement.amount);
    const reason = overfilled
      ? `${overfilled.name} has too many beacons.`
      : 'This placement makes it impossible to satisfy all the clues.';
    return { index, message: `Remove the beacon at ${coordinate}. ${reason}` };
  }
  if (marks.size === size) return { message: 'All beacons are in place.' };

  const ruledOut = new Map();
  let newExclusions = true;
  while (newExclusions) {
    newExclusions = false;
    for (const { name, amount, cells, index: station } of allRequirements) {
      const available = cells.filter(cell => !marks.has(cell) && !ruledOut.has(cell));
      const needed = amount - cells.filter(cell => marks.has(cell)).length;
      if (available.length === 0) continue;
      if (needed === 0) {
        available.forEach(cell => ruledOut.set(cell, name));
        newExclusions = true;
      } else if (needed === available.length) {
        const index = available[0];
        const reason = station === undefined
          ? `${name} has only one possible spot left.`
          : needed === 1
            ? `${name} needs one more beacon and has only one possible neighbor left.`
            : `${name} needs ${needed} more beacons and has exactly ${needed} possible neighbors.`;

        const exclusions = [...new Set(cells.flatMap(cell => ruledOut.has(cell) ? [ruledOut.get(cell)] : []))];
        const sources = exclusions.length && exclusions.length <= 2
          ? ` Check ${exclusions.join(' and ')} to see which cells are ruled out.`
          : '';
        return { index, message: `Place a beacon at ${coordinates(index, size)}. ${reason}${sources}` };
      }
    }
  }

  const index = solution.find(cell => !marks.has(cell));
  return { index, message: `Place a beacon at ${coordinates(index, size)} to complete the remaining clues.` };
}

export function countSolutions(level) {
  const { rows, stations } = requirements(level);
  const placed = new Set();
  const occupiedColumns = new Set();
  let count = 0;

  function search(row) {
    if (row === level.size) {
      if (stations.every(({ cells, amount }) => cells.filter(cell => placed.has(cell)).length === amount)) count++;
      return;
    }
    for (const cell of rows[row].cells) {
      const column = cell % level.size;
      if (occupiedColumns.has(column)) continue;
      occupiedColumns.add(column);
      placed.add(cell);
      search(row + 1);
      placed.delete(cell);
      occupiedColumns.delete(column);
    }
  }

  search(0);
  return count;
}

export default {
  id: 'beacon',
  name: 'Beacon',
  tagline: 'A signal in every line',
  description: 'Place beacons across the grid. Numbered stations tell you how many beacons are next to them.',
  mark: 'beacon',
  markPlural: 'beacons',
  rules: [
    'Place exactly one beacon in every row and every column.',
    'Each station number counts the beacons directly above, below, left, and right.',
    'Place beacons on ordinary cells. Numbered stations stay fixed.',
  ],
  levels,
  isPlayable,
  clueLabel,
  check,
  hint,
};
