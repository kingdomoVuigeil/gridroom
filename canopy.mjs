const directions = {
  '^': {row: -1, column: 0, label: '↑'},
  v: {row: 1, column: 0, label: '↓'},
  '<': {row: 0, column: -1, label: '←'},
  '>': {row: 0, column: 1, label: '→'},
};

const levels = [
  {
    name: 'First Shoots',
    size: 5,
    board: ['.#...', '..v..', '>..>.', '....<', '>^...'],
    solution: [14, 16, 22],
  },
  {
    name: 'Fern Hollow',
    size: 6,
    board: ['....<#', '...v#v', '....#.', '>....^', '^.>...', '>^..^.'],
    solution: [0, 17, 19, 28, 33],
  },
  {
    name: 'Old Growth',
    size: 7,
    board: ['.>...#v', '.....<.', '.>...<.', '^#.>...', '..^#>v.', '..#.^..', '....>..'],
    solution: [2, 7, 17, 25, 34, 47],
  },
];

const geometry = new WeakMap();

function inspectBoard(level) {
  if (geometry.has(level)) return geometry.get(level);

  const {size} = level;
  const cells = [...level.board.join('')];
  const flowers = new Map();
  const viewers = Array.from({length: cells.length}, () => []);
  for (const [index, cell] of cells.entries()) {
    const direction = directions[cell];
    if (!direction) continue;

    const plots = [];
    let row = Math.floor(index / size) + direction.row;
    let column = index % size + direction.column;
    while (row >= 0 && row < size && column >= 0 && column < size) {
      const plot = row * size + column;
      if (cells[plot] === '#') break;
      if (cells[plot] === '.') {
        plots.push(plot);
        viewers[plot].push(index);
      }
      row += direction.row;
      column += direction.column;
    }
    flowers.set(index, plots);
  }
  const candidates = new Map();
  for (const [flower, plots] of flowers) {
    candidates.set(flower, plots.filter((plot) => viewers[plot].length === 2));
  }
  const result = {flowers, viewers, candidates};
  geometry.set(level, result);
  return result;
}

function openPlots(board, flower, unshaded) {
  return board.candidates.get(flower).filter((plot) =>
    board.viewers[plot].every((viewer) => unshaded.has(viewer)));
}

export function countSolutions(level) {
  const board = inspectBoard(level);
  function count(unshaded) {
    if (unshaded.size === 0) return 1;

    let options = null;
    for (const flower of unshaded) {
      const plots = openPlots(board, flower, unshaded);
      if (plots.length === 0) return 0;
      if (options === null || plots.length < options.length) options = plots;
    }

    let total = 0;
    for (const plot of options) {
      const remaining = new Set(unshaded);
      for (const viewer of board.viewers[plot]) remaining.delete(viewer);
      total += count(remaining);
    }
    return total;
  }

  return count(new Set(board.flowers.keys()));
}

function check(level, marks) {
  const {flowers, viewers} = inspectBoard(level);
  const conflicts = new Set();
  let unsuitable = false;
  for (const plot of marks) {
    if (viewers[plot]?.length === 2) continue;
    conflicts.add(plot);
    unsuitable = true;
  }

  let crowded = false;
  let shaded = 0;
  for (const [flower, plots] of flowers) {
    const trees = plots.filter((plot) => marks.has(plot));
    if (trees.length === 1) shaded++;
    if (trees.length > 1) {
      conflicts.add(flower);
      for (const tree of trees) conflicts.add(tree);
      crowded = true;
    }
  }

  let message = `${shaded} of ${flowers.size} wildflowers shaded.`;
  const solved = shaded === flowers.size && conflicts.size === 0;
  if (solved) message = 'Every wildflower has shade. Canopy complete!';
  else if (unsuitable) message = 'Each tree must be visible to exactly two wildflowers.';
  else if (crowded) message = 'A wildflower can see more than one tree.';
  return {solved, conflicts: [...conflicts], message};
}

function hint(level, marks) {
  const board = inspectBoard(level);
  const misplaced = [...marks].find((plot) => !level.solution.includes(plot));
  if (misplaced !== undefined) {
    const viewers = board.viewers[misplaced] ?? [];
    if (viewers.length !== 2) {
      const flowers = viewers.length === 1 ? 'wildflower' : 'wildflowers';
      return {
        index: misplaced,
        message: `Only trees visible to exactly two wildflowers can stay. This tree is visible to ${viewers.length} ${flowers}. Remove it.`,
      };
    }
    if (viewers.some((flower) => board.flowers.get(flower).some((plot) => plot !== misplaced && marks.has(plot)))) {
      return {index: misplaced, message: 'A wildflower can see this tree and another one. Remove the highlighted tree.'};
    }
    return {index: misplaced, message: 'This tree leaves no way to shade every flower. Remove it and trace the arrows again.'};
  }

  const remaining = new Set(board.flowers.keys());
  for (const plot of marks) {
    for (const flower of board.viewers[plot]) remaining.delete(flower);
  }
  for (const flower of remaining) {
    const plots = openPlots(board, flower, remaining);
    if (plots.length !== 1) continue;
    const row = Math.floor(flower / level.size) + 1;
    const column = flower % level.size + 1;
    return {
      index: plots[0],
      message: `The flower in row ${row}, column ${column} has one place left for a tree that can shade two flowers. Plant the highlighted square.`,
    };
  }
  if (remaining.size === 0) return {message: 'Every wildflower already has shade.'};
  const next = level.solution.find((plot) => !marks.has(plot));
  return {index: next, message: 'Plant a tree in the highlighted square to shade two wildflowers.'};
}

export default {
  id: 'canopy',
  name: 'Canopy',
  tagline: 'Grow shade for wildflowers.',
  description: 'Plant trees where two wildflower arrows meet. Give every flower a spot of shade.',
  mark: 'tree',
  markPlural: 'trees',
  rules: [
    'Plant trees on empty squares. Every wildflower must see exactly one tree in the direction of its arrow.',
    'Every tree must be visible to exactly two wildflowers.',
    'Arrows continue past other wildflowers and stop at rocks or the board edge.',
  ],
  levels,
  isPlayable: (cell) => cell === '.',
  clueLabel: (cell) => directions[cell]?.label ?? '',
  check,
  hint,
};
