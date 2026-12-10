const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const test = require('node:test');
const { runInNewContext } = require('node:vm');

test('offline fallback preserves unrelated caches and does not serve cached workspace pages', async () => {
  const listeners = {};
  const deleted = [];
  const cached = [];
  let activatedEarly = false;
  const origin = 'https://bridge5.example';
  const self = {
    location: { origin },
    addEventListener: (name, callback) => { listeners[name] = callback; },
    clients: { claim() {} },
    skipWaiting() { activatedEarly = true; },
    caches: {
      keys: async () => ['bridge5-runtime-v1', 'unrelated-cache'],
      open: async () => ({ add: async path => cached.push(path) }),
      delete: async key => deleted.push(key),
    },
  };
  runInNewContext(readFileSync('public/sw.js', 'utf8'), {
    self, URL, Response, fetch: async () => { throw new Error('Offline'); },
  });
  const runLifecycle = name => new Promise(resolve => listeners[name]({ waitUntil: resolve }));
  await runLifecycle('install');
  assert.equal(activatedEarly, true);
  await runLifecycle('activate');
  assert.deepEqual(deleted, ['bridge5-static-v1', 'bridge5-runtime-v1']);
  assert.ok(cached.length > 0);
  assert.ok(cached.every(path => path.startsWith('/icons/') || /^\/(manifest\.json|favicon\.)/.test(path)));

  const request = path => ({ url: origin + path, mode: 'navigate', method: 'GET', headers: new Headers() });
  let response;
  listeners.fetch({ request: request('/'), respondWith: value => { response = value; } });
  assert.equal((await response).status, 503);
  assert.match(await (await response).text(), /last confirmed save/);
  response = undefined;
  listeners.fetch({ request: request('/api/learning'), respondWith: value => { response = value; } });
  assert.equal(response, undefined);
});
