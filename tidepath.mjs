const levels = [
  {
    name: "First Crossing",
    size: 5,
    board: ["....2", "1.4..", "1...S", "...11", "..E.."],
    solution: [1, 2, 3, 6, 8, 9, 11, 12, 17],
  },
  {
    name: "Sandbar Bend",
    size: 6,
    board: ["#.0.E1", "1.#1..", "S1....", "....3.", "...2..", "2....."],
    solution: [10, 16, 17, 18, 23, 24, 25, 28, 29, 31, 32, 33, 34],
  },
  {
    name: "Headland",
    size: 7,
    board: [".1E.#.0", "...1#..", "2...01.", "......S", "..1....", "...3.2.", "......."],
    solution: [9, 15, 16, 21, 22, 26, 28, 32, 33, 35, 36, 37, 39, 44, 45, 46],
  },
];

const isPlayable = (symbol) => symbol === ".";
const isEndpoint = (symbol) => symbol === "S" || symbol === "E";
const isShore = (symbol) => /^[0-4]$/.test(symbol);

function parse({ size, board }) {
  const cells = [...board.join("")];
  const adjacent = cells.map((_, index) => {
    const row = Math.floor(index / size);
    const column = index % size;
    const neighbors = [];
    if (row > 0) neighbors.push(index - size);
    if (column > 0) neighbors.push(index - 1);
    if (column < size - 1) neighbors.push(index + 1);
    if (row < size - 1) neighbors.push(index + size);
    return neighbors;
  });
  return { cells, adjacent, start: cells.indexOf("S"), finish: cells.indexOf("E") };
}

function check(level, marks) {
  const { cells, adjacent, start, finish } = parse(level);
  const invalid = [...marks].filter((index) => !isPlayable(cells[index]));
  if (invalid.length > 0) {
    return { solved: false, conflicts: invalid, message: "Place water tiles in empty cells." };
  }
  const path = new Set([start, finish, ...marks]);
  const conflicts = [];
  let message = "";
  let exactShores = 0;
  let shoreCount = 0;
  let completeDegrees = true;

  for (const [index, cell] of cells.entries()) {
    const hits = adjacent[index].filter((neighbor) => path.has(neighbor)).length;
    if (isShore(cell)) {
      const required = Number(cell);
      shoreCount += 1;
      if (hits === required) exactShores += 1;
      if (hits > required) {
        conflicts.push(index);
        message ||= `A shore clue allows ${required} path ${required === 1 ? "neighbor" : "neighbors"} and touches ${hits}.`;
      }
    }
    if (path.has(index)) {
      const endpoint = isEndpoint(cell);
      const degree = endpoint ? 1 : 2;
      if (hits !== degree) completeDegrees = false;
      if (hits > degree) {
        conflicts.push(index);
        message ||= endpoint ? "Each endpoint can touch only one path cell." : "Each water tile can touch only two path cells.";
      }
    }
  }

  if (conflicts.length > 0) return { solved: false, conflicts, message };

  if (completeDegrees) {
    const seen = new Set([start]);
    const visit = [start];
    while (visit.length > 0) {
      for (const next of adjacent[visit.pop()]) {
        if (path.has(next) && !seen.has(next)) {
          seen.add(next);
          visit.push(next);
        }
      }
    }
    const separated = [...marks].filter((index) => !seen.has(index));
    if (separated.length > 0) {
      return { solved: false, conflicts: separated, message: "These tiles form a separate loop. Every water tile belongs to the path from S to E." };
    }
    if (seen.has(finish) && exactShores === shoreCount) {
      return { solved: true, conflicts: [], message: "You connected the tide gates and matched every shore clue." };
    }
  }

  return {
    solved: false,
    conflicts: [],
    message: `${exactShores} of ${shoreCount} shore clues match. Check that the route joins S to E in one path.`,
  };
}

function coordinate(index, size) {
  return `row ${Math.floor(index / size) + 1}, column ${(index % size) + 1}`;
}

function hint(level, marks) {
  const solution = new Set(level.solution);
  const mistaken = [...marks].find((index) => !solution.has(index));
  if (mistaken !== undefined) {
    return { index: mistaken, message: `Remove the water tile at ${coordinate(mistaken, level.size)}. It cannot be part of a path that matches every shore clue.` };
  }

  const { cells, adjacent } = parse(level);
  const known = cells.map((cell, index) => {
    if (isEndpoint(cell) || marks.has(index)) return true;
    if (isPlayable(cell)) return null;
    return false;
  });
  const deductions = new Map();

  while (true) {
    const exclusions = new Map();
    for (const [index, cell] of cells.entries()) {
      const around = adjacent[index];
      const water = around.filter((neighbor) => known[neighbor] === true).length;
      const undecided = around.filter((neighbor) => known[neighbor] === null);
      const location = coordinate(index, level.size);
      const subject = isShore(cell) ? `The shore clue at ${location}` : isEndpoint(cell) ? `The ${cell} endpoint` : `The water tile at ${location}`;
      const needed = isShore(cell) ? Number(cell) : isEndpoint(cell) ? 1 : 2;
      if (isShore(cell) || known[index] === true) {
        if (undecided.length > 0 && water + undecided.length === needed) {
          const target = undecided[0];
          const reason = around.map((neighbor) => deductions.get(neighbor)).find(Boolean);
          const prefix = reason ? `${reason} ` : "";
          const remaining = needed - water;
          const neighbors = remaining === 1 ? "one more path neighbor" : `${remaining} more path neighbors`;
          return {
            index: target,
            message: `${prefix}${subject} needs ${neighbors}. Place a water tile at ${coordinate(target, level.size)}.`,
          };
        }
        if (water === needed) {
          for (const dry of undecided) {
            exclusions.set(dry, `${subject} already has all its path neighbors, so the cell at ${coordinate(dry, level.size)} stays dry.`);
          }
        }
      } else if (known[index] === null && (water > 2 || water + undecided.length < 2)) {
        const cause = water > 2 ? "it would touch too many path cells" : "it cannot touch two path cells";
        exclusions.set(index, `The cell at ${location} stays dry because ${cause}.`);
      }
    }

    if (exclusions.size === 0) break;
    for (const [index, reason] of exclusions) {
      known[index] = false;
      deductions.set(index, reason);
    }
  }

  const next = level.solution.find((index) => !marks.has(index));
  if (next !== undefined) {
    return { index: next, message: `The path passes through ${coordinate(next, level.size)}. Place a water tile there.` };
  }
  return { message: "The water path is complete." };
}

// Every valid layout is an induced path. Traverse those paths from S to E once each.
export function countSolutions(level) {
  const { cells, adjacent, start, finish } = parse(level);
  if (start < 0 || finish < 0) return 0;

  const shores = cells.flatMap((cell, index) => isShore(cell) ? [index] : []);
  const affected = adjacent.map((neighbors) => neighbors.filter((index) => isShore(cells[index])));
  const hits = cells.map((_, index) => adjacent[index].filter((neighbor) => isEndpoint(cells[neighbor])).length);
  const targets = cells.map(Number);
  if (shores.some((index) => hits[index] > targets[index])) return 0;

  const path = new Set([start]);
  let solutions = 0;

  function extend(current) {
    const nextCells = adjacent[current].includes(finish) ? [finish] : adjacent[current];
    for (const next of nextCells) {
      if (next !== finish && !isPlayable(cells[next])) continue;
      if (path.has(next) || adjacent[next].some((neighbor) => neighbor !== current && path.has(neighbor))) continue;

      if (next === finish) {
        if (shores.every((index) => hits[index] === targets[index])) solutions += 1;
        continue;
      }

      if (affected[next].some((index) => hits[index] === targets[index])) continue;
      path.add(next);
      for (const index of affected[next]) hits[index] += 1;
      extend(next);
      for (const index of affected[next]) hits[index] -= 1;
      path.delete(next);
    }
  }

  extend(start);
  return solutions;
}

export default {
  id: "tidepath",
  name: "Tidepath",
  tagline: "Connect the tidal gates",
  description: "Lay water tiles between two gates and use the shore clues to guide every turn.",
  mark: "water tile",
  markPlural: "water tiles",
  rules: [
    "Connect S to E with a single path of water tiles. Connections run across shared edges.",
    "Each endpoint touches exactly one path cell. Every water tile touches exactly two.",
    "Each numbered shore cell counts the path cells it touches, including S and E.",
  ],
  levels,
  isPlayable,
  clueLabel: (symbol) => isEndpoint(symbol) || isShore(symbol) ? symbol : "",
  check,
  hint,
};
