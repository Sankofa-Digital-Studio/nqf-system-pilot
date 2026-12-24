const test = require('node:test');
const assert = require('node:assert/strict');
const origin = 'https://nqf-system-pilot-git-preview-sanfoka-digital.vercel.app';

test('Preview checks reject unrelated hosts, paths, credentials and production', async () => {
  const {previewOrigin} = await import('../scripts/check-preview.mjs');
  for (const value of [origin + '.example.com', origin + '/api', origin.replace('https:', 'http:'),
    origin.replace('preview', 'main'), origin.replace('//', '//name@'), origin + '?key=bad',
    'https://nqf-system-pilot.vercel.app']) assert.throws(() => previewOrigin(value));
  assert.equal(previewOrigin(origin + '/'), origin);
});

test('stop before other routes on an unavailable, cached or disguised response', async () => {
  const {verifyPreview} = await import('../scripts/check-preview.mjs');
  for (const response of [Response.json({status:'unavailable'}, {status:503}),
    Response.json({status:'ready'}), new Response('Login'), Response.redirect(origin),
    Response.json({status:'ready', extra:true}, {headers:{'cache-control':'no-store'}})]) {
    let calls = 0;
    await assert.rejects(verifyPreview(origin, async (url, options) => {
      calls++;
      assert.equal(options.redirect, 'error');
      assert.equal(url, origin + '/api/health');
      return response;
    }), /failed the Preview contract/);
    assert.equal(calls, 1);
  }
});

test('verify all seven signed-out endpoints using synthetic responses', async () => {
  const {verifyPreview} = await import('../scripts/check-preview.mjs');
  const headers = {'cache-control':'private, no-store'};
  const result = await verifyPreview(origin, async url => {
    switch (new URL(url).pathname) {
      case '/api/health': return Response.json({status:'ready'}, {headers});
      case '/api/session': return Response.json({identity:null}, {headers});
      case '/api/learning': return Response.json({}, {status:401});
      case '/api/pilot': return Response.json({}, {status:410});
      case '/': return new Response('Bridge5', {headers:{'content-type':'text/html'}});
      case '/sw.js': return new Response('', {headers:{'content-type':'application/javascript'}});
      case '/manifest.json': return Response.json({});
      default: throw Error('unexpected path');
    }
  });
  assert.equal(result.length, 7);
});
