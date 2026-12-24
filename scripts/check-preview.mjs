// Run manually from a trusted checkout. Never run with secrets on untrusted PRs.
import { pathToFileURL } from 'node:url';

export function previewOrigin(value) {
  if (!/^https:\/\/nqf-system-pilot-(?:git-[a-z0-9-]+|[a-z0-9]{9})-sanfoka-digital\.vercel\.app\/?$/.test(value || '')
      || value.includes('-git-main-')) throw Error('Expected a verified Bridge5 Preview origin.');
  return new URL(value).origin;
}

export async function verifyPreview(value, request = fetch, secret = '') {
  const origin = previewOrigin(value);
  const headers = secret ? { 'x-vercel-protection-bypass': secret } : {};
  const checks = [
    ['/api/health', 200, 'application/json', { status: 'ready' }],
    ['/', 200, 'text/html'],
    ['/manifest.json', 200, 'application/json'],
    ['/sw.js', 200, 'javascript'],
    ['/api/session', 200, 'application/json', { identity: null }],
    ['/api/learning', 401, 'application/json'],
    ['/api/pilot', 410, 'application/json'],
  ];
  const results = [];
  for (const [path, status, type, expected] of checks) {
    const response = await request(origin + path, {
      headers, redirect: 'error', cache: 'no-store', signal: AbortSignal.timeout(15000)
    });
    const noStore = /(?:^|,)\s*no-store\s*(?:,|$)/i.test(response.headers.get('cache-control') || '');
    const content = response.headers.get('content-type') || '';
    const typeOK = content.includes(type) || (path === '/manifest.json' && content.includes('application/manifest+json'));
    const statusOK = response.status === status && !response.redirected && typeOK;
    if (!statusOK || (expected && (!noStore || JSON.stringify(await response.json().catch(() => null)) !== JSON.stringify(expected)))) {
      throw Error(path + ' failed the Preview contract (HTTP ' + response.status + ')');
    }
    if (!expected) await response.body?.cancel();
    results.push({ path, status, noStore });
  }
  return results;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    console.log(JSON.stringify(await verifyPreview(process.env.BRIDGE5_PREVIEW_URL, fetch, process.env.VERCEL_AUTOMATION_BYPASS_SECRET)));
  } catch (error) {
    console.error(error.message?.includes('failed the Preview contract') ? error.message : 'Preview origin, authentication or network check failed.');
    process.exitCode = 1;
  }
}
