import { NextResponse } from 'next/server';
import { learningDb } from '@/lib/bridge5-auth';

export const dynamic = 'force-dynamic';

// Temporary Preview recovery check. Fingerprint only the public project reference.
async function previewDiagnosis(error: unknown) {
  const message = error instanceof Error ? error.message : '';
  const reason = /tenant or user not found/i.test(message) ? 'tenant_unknown'
    : /max.clients|too many|pool size/i.test(message) ? 'pool_limit'
    : /authentication|password/i.test(message) ? 'auth'
    : /timeout/i.test(message) ? 'timeout' : 'other';
  try {
    const endpoint = new URL(process.env.BRIDGE5_DATABASE_URL || '');
    const ref = endpoint.hostname.endsWith('.pooler.supabase.com')
      ? decodeURIComponent(endpoint.username).match(/\.([a-z]{20})$/)?.[1]
      : endpoint.hostname.match(/^db\.([a-z]{20})\.supabase\.co$/)?.[1];
    if (!ref) return { reason, projectTag: 'unmatched' };
    const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(ref));
    const projectTag = Array.from(new Uint8Array(bytes).slice(0, 8), n => n.toString(16).padStart(2, '0')).join('');
    return { reason, projectTag };
  } catch {
    return { reason, projectTag: 'unmatched' };
  }
}

export async function GET() {
  const headers = { 'Cache-Control': 'no-store' };
  try {
    await learningDb().prepare(
      'SELECT 1 FROM bridge5_accounts CROSS JOIN bridge5_sessions CROSS JOIN bridge5_login_limit ' +
      'CROSS JOIN bridge5_attempts CROSS JOIN bridge5_coverage CROSS JOIN bridge5_wil ' +
      'CROSS JOIN bridge5_activity_drafts CROSS JOIN bridge5_assessor_assignments LIMIT 0'
    ).all();
    return NextResponse.json({ status: 'ready' }, { headers });
  } catch (error) {
    if (process.env.VERCEL === '1') {
      const code = error && typeof error === 'object' && 'code' in error ? error.code : undefined;
      const failure = typeof code === 'string' && /^[A-Z0-9_]{2,50}$/.test(code) ? code : 'unknown';
      console.error('Bridge5 health check failed', {
        failure,
        ...(process.env.VERCEL_ENV === 'preview' ? await previewDiagnosis(error) : {}),
        databaseConfigured: Boolean(process.env.BRIDGE5_DATABASE_URL),
        timedOut: error instanceof Error && error.message === 'Connection terminated due to connection timeout',
      });
    }
    return NextResponse.json({ status: 'unavailable' }, { status: 503, headers });
  }
}
