import { NextResponse } from 'next/server';
import { learningDb } from '@/lib/bridge5-auth';

export const dynamic = 'force-dynamic';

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
        databaseConfigured: Boolean(process.env.BRIDGE5_DATABASE_URL),
        timedOut: error instanceof Error && error.message === 'Connection terminated due to connection timeout',
      });
    }
    return NextResponse.json({ status: 'unavailable' }, { status: 503, headers });
  }
}
