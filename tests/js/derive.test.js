/* ============================================================
   Sereno JS tests — zero-dependency runner (works under `node`).
   On your machine these map cleanly to Vitest/Jest: replace the
   tiny `test`/`expect` shim at the bottom with the framework import.
   ============================================================ */

/* ---- Minimal test harness (defined first so it's ready before tests run) ---- */
let passed = 0, failed = 0;
const fails = [];
function test(name, fn) {
  try { fn(); passed++; }
  catch (e) { failed++; fails.push(name + ' — ' + e.message); }
}
function expect(actual) {
  return {
    toBe: (exp) => { if (actual !== exp) throw new Error(`expected ${JSON.stringify(exp)} got ${JSON.stringify(actual)}`); },
    not: { toBe: (exp) => { if (actual === exp) throw new Error(`expected not ${JSON.stringify(exp)}`); } },
  };
}
process.on('exit', () => {
  console.log(`\nPASSED: ${passed}  FAILED: ${failed}`);
  fails.forEach((f) => console.log('  x ' + f));
  if (failed) process.exitCode = 1;
});

/* ---- Pull the pure derive logic out of store.js without a browser ---- */
const fs = require('fs');
const path = require('path');

const storeSrc = fs.readFileSync(path.join(__dirname, '../../store.js'), 'utf8');
// store.js is an IIFE that assigns window.SerenoStore. Shim a window and eval.
const win = {};
const ctx = { window: win, localStorage: makeLocalStorage(), console, structuredClone };
(function (window, localStorage) {
  eval(storeSrc); // eslint-disable-line no-eval
}).call(ctx, win, ctx.localStorage);
const derive = win.SerenoStore.derive;

function makeLocalStorage() {
  const m = new Map();
  return {
    getItem: (k) => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => m.set(k, String(v)),
    removeItem: (k) => m.delete(k),
  };
}

/* ---------------- derive.streak ---------------- */
test('streak counts consecutive days including today', () => {
  const day = 86400000;
  const now = Date.now();
  const moods = [
    { ts: now, score: 4 },
    { ts: now - day, score: 3 },
    { ts: now - 2 * day, score: 5 },
  ];
  expect(derive.streak(moods)).toBe(3);
});

test('streak is 0 with no moods', () => {
  expect(derive.streak([])).toBe(0);
});

test('streak breaks on a gap', () => {
  const day = 86400000;
  const now = Date.now();
  const moods = [{ ts: now, score: 4 }, { ts: now - 3 * day, score: 4 }];
  expect(derive.streak(moods)).toBe(1);
});

/* ---------------- derive.last7 ---------------- */
test('last7 returns 7 buckets', () => {
  expect(derive.last7([]).length).toBe(7);
});

test('last7 averages multiple moods in one day', () => {
  const now = Date.now();
  const out = derive.last7([{ ts: now, score: 2 }, { ts: now, score: 4 }]);
  const today = out[out.length - 1];
  expect(today.score).toBe(3);
  expect(today.count).toBe(2);
});

/* ---------------- derive.topTriggers ---------------- */
test('topTriggers ranks by frequency', () => {
  const moods = [
    { triggers: ['Sleep', 'Parents'] },
    { triggers: ['Sleep'] },
    { triggers: ['Comparison'] },
  ];
  const top = derive.topTriggers(moods);
  expect(top[0][0]).toBe('Sleep');
  expect(top[0][1]).toBe(2);
});

test('topTriggers handles missing triggers safely', () => {
  expect(derive.topTriggers([{}, { triggers: null }]).length).toBe(0);
});

/* ---------------- derive.todayMood ---------------- */
test('todayMood finds a mood logged today', () => {
  expect(derive.todayMood([{ ts: Date.now(), score: 5 }])).not.toBe(null);
});

test('todayMood returns null when none today', () => {
  expect(derive.todayMood([{ ts: Date.now() - 2 * 86400000, score: 5 }])).toBe(null);
});

/* (harness defined at top of file) */
