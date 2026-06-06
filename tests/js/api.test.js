/* ============================================================
   Sereno API-client tests — mocked fetch, zero-dependency runner.
   Verifies token storage, Authorization header, and error mapping.
   ============================================================ */

let passed = 0, failed = 0;
const fails = [];
const queue = [];
function test(name, fn) { queue.push({ name, fn }); }
function expect(actual) {
  return {
    toBe: (exp) => { if (actual !== exp) throw new Error(`expected ${JSON.stringify(exp)} got ${JSON.stringify(actual)}`); },
    toContain: (sub) => { if (!String(actual).includes(sub)) throw new Error(`expected to contain ${sub}`); },
    toThrowMessage: async (sub) => {
      try { await actual(); throw new Error('did not throw'); }
      catch (e) { if (!String(e.message).includes(sub)) throw new Error(`wrong error: ${e.message}`); }
    },
  };
}
async function runQueue() {
  for (const { name, fn } of queue) {
    try { await fn(); passed++; }
    catch (e) { failed++; fails.push(name + ' — ' + (e.message || e)); }
  }
  console.log(`\nPASSED: ${passed}  FAILED: ${failed}`);
  fails.forEach((f) => console.log('  x ' + f));
  if (failed) process.exitCode = 1;
}

/* ---- environment shims ---- */
const fs = require('fs');
const path = require('path');
const store = {};
global.localStorage = {
  getItem: (k) => (k in store ? store[k] : null),
  setItem: (k, v) => { store[k] = String(v); },
  removeItem: (k) => { delete store[k]; },
};
let lastFetch = null;
global.fetch = async (url, opts) => {
  lastFetch = { url, opts };
  return mockResponse;
};
let mockResponse;
const win = {};
global.window = win;

/* load the client */
eval(fs.readFileSync(path.join(__dirname, '../../js/api.js'), 'utf8'));
const Api = win.SerenoApi;

/* ---- tests ---- */
test('register stores the returned token', async () => {
  mockResponse = { ok: true, status: 200, json: async () => ({ token: 'abc123', user: { id: 1, name: 'A' } }) };
  await Api.register('a@b.com', 'A', 'password123');
  expect(Api.getToken()).toBe('abc123');
  expect(Api.isAuthed()).toBe(true);
});

test('authorized calls send a Bearer header', async () => {
  Api._setToken('tok-xyz');
  mockResponse = { ok: true, status: 200, json: async () => ({ moods: [] }) };
  await Api.bootstrap();
  expect(lastFetch.opts.headers['Authorization']).toBe('Bearer tok-xyz');
});

test('GET bootstrap uses GET method and no body', async () => {
  Api._setToken('t');
  mockResponse = { ok: true, status: 200, json: async () => ({}) };
  await Api.bootstrap();
  expect(lastFetch.opts.method).toBe('GET');
  expect(lastFetch.opts.body).toBe(undefined);
});

test('server error message is surfaced', async () => {
  mockResponse = { ok: false, status: 422, json: async () => ({ error: 'Bad input.' }) };
  await expect(() => Api.addMood({ score: 9 })).toThrowMessage('Bad input.');
});

test('401 clears the stored token', async () => {
  Api._setToken('will-expire');
  mockResponse = { ok: false, status: 401, json: async () => ({ error: 'unauth' }) };
  try { await Api.bootstrap(); } catch (e) {}
  expect(Api.getToken()).toBe(null);
});

test('action name is encoded into the URL', async () => {
  Api._setToken('t');
  mockResponse = { ok: true, status: 200, json: async () => ({}) };
  await Api.clearChat();
  expect(lastFetch.url).toContain('action=chat.clear');
});

runQueue();
