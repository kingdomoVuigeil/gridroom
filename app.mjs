import beacon from './beacon.mjs';
import tidepath from './tidepath.mjs';
import canopy from './canopy.mjs';

const games = [beacon, tidepath, canopy];
const subtitles = {
  beacon: 'Match the signals',
  tidepath: 'Connect the gates',
  canopy: 'Follow the arrows',
};
const storageKey = 'gridroom.v1';
const workspace = document.querySelector('.workspace');
const gameList = document.querySelector('#games');
const play = document.querySelector('#play');
const board = document.querySelector('#board');
const boardRows = document.querySelector('#board-rows');
const boardColumns = document.querySelector('#board-columns');
const levelPicker = document.querySelector('#level-select');
const placeTool = document.querySelector('#place-tool');
const crossTool = document.querySelector('#cross-tool');
const undoButton = document.querySelector('#undo');
const resetButton = document.querySelector('#reset');
const feedback = document.querySelector('#feedback');
const progress = document.querySelector('#site-progress');
const directionNames = { '^': 'up', 'v': 'down', '<': 'left', '>': 'right' };
const directions = [
  { className: 'n', row: -1, column: 0, key: 'ArrowUp' },
  { className: 'e', row: 0, column: 1, key: 'ArrowRight' },
  { className: 's', row: 1, column: 0, key: 'ArrowDown' },
  { className: 'w', row: 0, column: -1, key: 'ArrowLeft' },
];

function readProgress() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (saved && typeof saved === 'object') return saved;
  } catch {
    // The puzzle remains playable when browser storage is unavailable.
  }
  return {};
}

const saved = readProgress();
const boardStates = new Map();
const lastLevels = new Map();
let activeGame;
let levelIndex;
let current;
let tiles = [];
let cells = [];
let tool = 'place';
let hintIndex;
let conflicts = new Set();
let keyboardIndex = 0;

for (const game of games) {
  const previousLevel = saved.levels?.[game.id];
  lastLevels.set(game.id, game.levels[previousLevel] ? Number(previousLevel) : 0);

  game.levels.forEach((level, index) => {
    const previous = saved.boards?.[game.id + ':' + index];
    const characters = level.board.join('');
    const valid = value => Number.isInteger(value) && game.isPlayable(characters[value]);
    const marks = new Set(Array.isArray(previous?.marks) ? previous.marks.filter(valid) : []);
    const crosses = new Set(Array.isArray(previous?.crosses)
      ? previous.crosses.filter(value => valid(value) && !marks.has(value))
      : []);
    boardStates.set(game.id + ':' + index, {
      marks, crosses, solved: previous?.solved === true || game.check(level, marks).solved, history: [],
    });
  });
}

function persist() {
  const boards = Object.fromEntries([...boardStates].map(([key, state]) => [key, {
    marks: [...state.marks],
    crosses: [...state.crosses],
    solved: state.solved,
  }]));
  try {
    localStorage.setItem(storageKey, JSON.stringify({
      game: activeGame.id, levels: Object.fromEntries(lastLevels), boards,
    }));
  } catch {
    // Keep the current session usable in browsers with storage disabled.
  }
}

function element(tag, className, label) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (label !== undefined) node.textContent = label;
  return node;
}

function symbol(gameId) {
  const node = element('span', 'puzzle-symbol');
  node.dataset.symbol = gameId;
  node.setAttribute('aria-hidden', 'true');
  return node;
}

function getLevel() {
  return activeGame.levels[levelIndex];
}

function renderGames() {
  for (const game of games) {
    const button = element('button', 'game-choice');
    button.type = 'button';
    button.dataset.game = game.id;
    const icon = element('span', 'choice-icon');
    icon.append(symbol(game.id));
    const copy = element('span', 'choice-copy');
    copy.append(element('strong', '', game.name), element('small', '', subtitles[game.id]));
    button.append(icon, copy);
    button.addEventListener('click', () => selectBoard(game, lastLevels.get(game.id)));
    gameList.append(button);
  }
}

function updateProgress() {
  const total = boardStates.size;
  const count = [...boardStates.values()].filter(state => state.solved).length;
  progress.textContent = count + ' / ' + total + ' solved';
  document.querySelector('.progress-ring').style.setProperty('--progress', (count / total * 100) + '%');
  [...levelPicker.options].forEach((option, index) => {
    const level = activeGame.levels[index];
    const status = boardStates.get(activeGame.id + ':' + index).solved ? ' · Solved' : '';
    option.textContent = level.size + ' × ' + level.size + status;
  });
}

function selectBoard(game, index) {
  if (game === activeGame && index === levelIndex) return;
  activeGame = game;
  levelIndex = index;
  current = boardStates.get(game.id + ':' + index);
  lastLevels.set(game.id, index);
  conflicts = new Set();
  hintIndex = undefined;

  const level = getLevel();
  workspace.dataset.game = game.id;
  document.querySelector('#game-title').textContent = game.name;
  document.querySelector('#level-title').textContent = level.name;
  document.querySelector('#active-emblem').replaceChildren(symbol(game.id));
  document.querySelector('#tool-mark').replaceChildren(symbol(game.id));
  document.querySelector('#game-description').textContent = game.description;
  document.querySelector('#rules').replaceChildren(...game.rules.map((rule, ruleIndex) => {
    const item = element('li');
    const number = element('span', 'rule-number', ruleIndex + 1);
    number.setAttribute('aria-hidden', 'true');
    item.append(number, element('span', '', rule));
    return item;
  }));
  for (const choice of gameList.children) choice.setAttribute('aria-pressed', String(choice.dataset.game === game.id));

  const options = game.levels.map((_, optionIndex) => {
    const option = element('option');
    option.value = String(optionIndex);
    return option;
  });
  levelPicker.replaceChildren(...options);
  levelPicker.value = String(index);

  selectTool('place');
  renderBoard();
  updateProgress();
  const result = game.check(level, current.marks);
  showFeedback(result.solved ? result.message : '', result.solved ? 'success' : '');
  persist();
}

function columnName(column) {
  return activeGame.id === 'beacon' ? String.fromCharCode(65 + column) : String(column + 1);
}

function renderBoard() {
  const { board: rows, size } = getLevel();
  play.style.setProperty('--board-size', size);
  boardRows.replaceChildren(...rows.map((_, index) => element('span', '', index + 1)));
  boardColumns.replaceChildren(...rows.map((_, index) => element('span', '', columnName(index))));
  tiles = rows.join('').split('');
  keyboardIndex = tiles.findIndex(activeGame.isPlayable);
  cells = tiles.map((tile, index) => {
    const playable = activeGame.isPlayable(tile);
    const cell = element(playable ? 'button' : 'div', 'cell');
    if (playable) cell.type = 'button';
    else cell.setAttribute('role', 'img');
    cell.dataset.index = String(index);
    cell.tabIndex = index === keyboardIndex ? 0 : -1;
    return cell;
  });
  board.replaceChildren(...cells);
  updateBoard();
}

function endpoint(tile) {
  return activeGame.id === 'tidepath' && (tile === 'S' || tile === 'E');
}

function neighbor(index, rowStep, columnStep) {
  const { size } = getLevel();
  const row = Math.floor(index / size) + rowStep;
  const column = index % size + columnStep;
  return row >= 0 && row < size && column >= 0 && column < size ? row * size + column : -1;
}

function updateBoard() {
  const { size } = getLevel();
  for (const [index, cell] of cells.entries()) {
    const tile = tiles[index];
    const playable = activeGame.isPlayable(tile);
    const fixed = endpoint(tile);
    const marked = current.marks.has(index);
    const crossed = current.crosses.has(index);
    const clue = activeGame.clueLabel(tile);
    cell.classList.toggle('is-clue', !playable && tile !== '#');
    cell.classList.toggle('is-blocked', tile === '#');
    cell.classList.toggle('is-endpoint', fixed);
    cell.classList.toggle('is-marked', marked);
    cell.classList.toggle('is-crossed', crossed);
    cell.classList.toggle('is-conflict', conflicts.has(index));
    cell.classList.toggle('is-hint', index === hintIndex);

    let value;
    let state;
    if (playable) {
      cell.setAttribute('aria-pressed', String(marked));
      state = marked ? activeGame.mark : crossed ? 'marked empty' : 'blank';
      if (marked) value = symbol(activeGame.id);
      if (crossed) value = element('span', 'cell-value', '×');
    } else {
      state = fixed ? (tile === 'S' ? 'Start gate' : 'End gate') : 'Clue ' + clue;
      if (tile === '#') state = 'Rock';
      if (directionNames[tile]) state = 'Flower arrow ' + directionNames[tile];
      value = element('span', 'cell-value', tile === '#' ? '◆' : clue);
    }

    const position = 'Row ' + (Math.floor(index / size) + 1) + ', column ' + columnName(index % size);
    const annotation = (conflicts.has(index) ? ', conflict' : '') + (index === hintIndex ? ', hint' : '');
    cell.setAttribute('aria-label', position + ', ' + state + annotation);
    cell.replaceChildren();
    if (activeGame.id === 'tidepath' && (marked || fixed)) {
      for (const direction of directions) {
        const adjacent = neighbor(index, direction.row, direction.column);
        if (current.marks.has(adjacent) || endpoint(tiles[adjacent])) {
          cell.append(element('span', 'link link-' + direction.className));
        }
      }
    }
    if (value) cell.append(value);
  }

  board.classList.toggle('is-solved', activeGame.check(getLevel(), current.marks).solved);
  undoButton.disabled = current.history.length === 0;
  resetButton.disabled = current.marks.size === 0 && current.crosses.size === 0;
}

function selectTool(name) {
  tool = name;
  placeTool.setAttribute('aria-pressed', String(name === 'place'));
  placeTool.setAttribute('aria-label', 'Place ' + activeGame.mark);
  crossTool.setAttribute('aria-pressed', String(name === 'cross'));
}

function showFeedback(message, kind = '') {
  feedback.textContent = message || 'Choose a tool, then select a square.';
  feedback.dataset.kind = kind;
}

function revealFeedback() {
  if (matchMedia('(max-width: 620px)').matches) {
    feedback.scrollIntoView({ block: 'center' });
  }
}

function rememberBoard() {
  current.history.push({ marks: new Set(current.marks), crosses: new Set(current.crosses) });
  if (current.history.length > 100) current.history.shift();
}

function afterMove(message) {
  conflicts = new Set();
  hintIndex = undefined;
  const result = activeGame.check(getLevel(), current.marks);
  if (result.solved) {
    current.solved = true;
    updateProgress();
  }
  updateBoard();
  showFeedback(result.solved ? result.message : message, result.solved ? 'success' : '');
  persist();
}

function applyTool(index, chosenTool) {
  if (!activeGame.isPlayable(tiles[index])) return;
  rememberBoard();
  const [toggle, erase] = chosenTool === 'place'
    ? [current.marks, current.crosses]
    : [current.crosses, current.marks];
  erase.delete(index);
  if (!toggle.delete(index)) toggle.add(index);
  const size = current.marks.size;
  const label = size === 1 ? activeGame.mark : activeGame.markPlural;
  afterMove(size + ' ' + label + ' placed.');
}

board.addEventListener('click', event => {
  const target = event.target.closest('.cell');
  if (target) applyTool(Number(target.dataset.index), tool);
});

board.addEventListener('contextmenu', event => {
  const target = event.target.closest('button.cell');
  if (!target) return;
  event.preventDefault();
  applyTool(Number(target.dataset.index), 'cross');
});

board.addEventListener('focusin', event => {
  const target = event.target.closest('.cell');
  if (!target) return;
  cells[keyboardIndex].tabIndex = -1;
  keyboardIndex = Number(target.dataset.index);
  target.tabIndex = 0;
});

board.addEventListener('keydown', event => {
  const direction = directions.find(item => item.key === event.key);
  if (!direction) return;
  event.preventDefault();
  const index = neighbor(keyboardIndex, direction.row, direction.column);
  if (index >= 0) cells[index].focus();
});

document.querySelector('.skip-link').addEventListener('click', event => {
  event.preventDefault();
  cells[keyboardIndex].focus();
});
levelPicker.addEventListener('change', () => selectBoard(activeGame, Number(levelPicker.value)));
placeTool.addEventListener('click', () => selectTool('place'));
crossTool.addEventListener('click', () => selectTool('cross'));

undoButton.addEventListener('click', () => {
  const previous = current.history.pop();
  if (!previous) return;
  current.marks = previous.marks;
  current.crosses = previous.crosses;
  afterMove('Last move undone.');
});

resetButton.addEventListener('click', () => {
  rememberBoard();
  current.marks.clear();
  current.crosses.clear();
  afterMove('Board reset. You can undo this.');
});

document.querySelector('#hint').addEventListener('click', () => {
  const result = activeGame.hint(getLevel(), current.marks);
  conflicts = new Set();
  hintIndex = result.index;
  updateBoard();
  showFeedback(result.message, 'hint');
  revealFeedback();
});

document.querySelector('#check').addEventListener('click', () => {
  const result = activeGame.check(getLevel(), current.marks);
  conflicts = new Set(result.conflicts);
  hintIndex = undefined;
  updateBoard();
  showFeedback(result.message, result.solved ? 'success' : conflicts.size ? 'error' : '');
  revealFeedback();
});

renderGames();
const firstGame = games.find(game => game.id === saved.game) ?? games[0];
selectBoard(firstGame, lastLevels.get(firstGame.id));
