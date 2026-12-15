// Run with Node.js 24. No network, clipboard, browser or real-time waits.
import assert from 'node:assert/strict';
import { PlayTimer, timeText, counted, shareResult } from './results.js';

let now = 100;
const clock = () => now;
const timer = new PlayTimer(clock);
timer.load(0);
now += 1499;
assert.equal(timer.read(), 1499);
timer.set(false);
now += 12000;
assert.equal(timer.read(), 1499);
timer.set(true);
now += 502;
assert.equal(timer.read(), 2001);

// Simulate tab visibility and the page cache. Duplicate hide events must save only once.
globalThis.document = Object.assign(new EventTarget(), {hidden:false});
globalThis.window = new EventTarget();
try {
  const visibility = hidden => {
    document.hidden = hidden;
    document.dispatchEvent(new Event('visibilitychange'));
  };
  const saves = [];
  timer.watch(() => saves.push(timer.read()));
  visibility(true);
  window.dispatchEvent(new Event('pagehide'));
  now += 90000;
  assert.deepEqual(saves, [2001]);
  assert.equal(timer.read(), 2001);
  window.dispatchEvent(new Event('pageshow'));
  now += 300;
  visibility(false);
  now += 500;
  assert.equal(timer.read(), 2501);
  window.dispatchEvent(new Event('pagehide'));
  now += 200;
  assert.deepEqual(saves, [2001,2501]);
  timer.set(false);

  // Reload in the background. Count only time after this page becomes visible.
  visibility(true);
  const restored = new PlayTimer(clock);
  restored.watch(() => saves.push(restored.read()));
  restored.load(saves.at(-1));
  now += 60000;
  visibility(false);
  now += 499;
  restored.set(false);
  visibility(true);
  visibility(false);
  now += 500;
  assert.equal(restored.read(), 3000);
  assert.deepEqual(saves, [2001,2501]);
  restored.load(3000, false);
  now += 500;
  assert.equal(restored.read(), 3000);
  restored.load(undefined, false);
  assert.equal(timeText(restored.read()), 'Time unavailable');
  restored.load(0);
  assert.equal(restored.read(), 0);
} finally {
  delete globalThis.window;
  delete globalThis.document;
}

for (const [ms, text] of [[0,'0:00'], [59999,'0:59'], [60000,'1:00'],
  [3599999,'59:59'], [3600000,'1:00:00'], [3723000,'1:02:03'], [NaN,'Time unavailable']]) {
  assert.equal(timeText(ms), text);
}
assert.equal(counted(0, 'hint'), '0 hints');
assert.equal(counted(1, 'word list view'), '1 word list view');
assert.equal(counted(2, 'wrong guess', 'wrong guesses'), '2 wrong guesses');

for (const [title, path, lines] of [
  ['Alphabet Economy', 'alphabet-economy', ['Classic · Board 1', '⭐⭐☆ · 4/4 points · 0:44', '0 hints · 1 word list view']],
  ['Language Hacker', 'language-hacker', ['Mixed languages · Mixed difficulty', '9/10 solved · 875/1000 points · 1:15', '1 hint · 0 wrong guesses · 1 skip', '🟩🟨🟩🟩🟩🟩🟩🟩🟩⬜']]
]) {
  const url = 'https://example.test/gridroom/' + path + '/';
  const href = url + 'index.html?answer=TOLL&private=123#CAT';
  const text = [title,...lines].join('\n');
  const status = {textContent:'stale notice'};
  const shares = [], copies = [];
  const clipboard = {async writeText(message) { copies.push(message); }};
  const run = device => shareResult(title, lines, status, device, href);
  await run({async share(payload) { shares.push(payload); }, clipboard});
  assert.deepEqual(shares, [{title,text,url}]);
  assert.deepEqual(copies, []);
  assert.equal(status.textContent, '');

  await run({async share() { throw new DOMException('Cancelled','AbortError'); }, clipboard});
  assert.deepEqual(copies, []);
  assert.equal(status.textContent, '');

  const message = text+'\n'+url;
  await run({clipboard});
  assert.match(status.textContent, /copied/i);
  await run({async share() { throw new Error('Unsupported'); }, clipboard});
  assert.deepEqual(copies, [message,message]);
  assert.doesNotMatch(copies[0], /TOLL|CAT|private|[?#]/);

  // Clipboard blocked. The player can still copy a selected, read-only result.
  const field = {
    setAttribute(k,v) { this[k] = v; },
    focus() { this.focused = true; },
    select() { this.selected = true; }
  };
  status.ownerDocument = {createElement(tag) { assert.equal(tag,'textarea'); return field; }};
  status.append = box => { status.child = box; };
  await run({clipboard:{async writeText() { throw new Error('Denied'); }}});
  assert.equal(status.child, field);
  assert.equal(field.value,message);
  assert.ok(field.readOnly && field.focused && field.selected && field['aria-label']);
}
console.log('PASS: active time, saved rounds, formatting, native share, cancel, clipboard and manual copy for both games.');

// Keep the full round and game link together for apps that only accept one item.
{
  const { shareTextResult } = await import('./results.js');
  const title = 'Alphabet Economy';
  const lines = [
    '⭐⭐⭐ Solved unaided', 'Classic · Board 1', '4/4 points · ⏱️ 1:27',
    '0 hints · 0 word list views', '', 'Animal · CAT', 'Colour · RED',
    'Fruit · PLUM', 'Body part · SKIN', ''
  ];
  const link = 'https://example.test/gridroom/alphabet-economy/';
  const href = link + 'index.html?test=1#board';
  const message = [title,...lines,link].join('\n');
  const status = {textContent:''};
  const shares = [], copies = [];
  const clipboard = {async writeText(text) { copies.push(text); }};
  const device = {async share(payload) { shares.push(payload); }, clipboard};
  const run = options => shareTextResult(title, lines, status, {href,device,...options});

  await run();
  assert.deepEqual(shares, [{text:message}]);
  assert.deepEqual(copies, []);
  await run({copyOnly:true});
  assert.equal(shares.length, 1);
  assert.deepEqual(copies, [message]);
  await run({device:{clipboard}});
  assert.deepEqual(copies, [message,message]);
  await run({device:{clipboard,async share() { throw new DOMException('Cancelled','AbortError'); }}});
  assert.equal(copies.length, 2);
}
console.log('PASS: complete text-only result, explicit copy, clipboard fallback and cancellation.');
