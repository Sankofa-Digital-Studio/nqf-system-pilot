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
  } catch {
    return NextResponse.json({ status: 'unavailable' }, { status: 503, headers });
  }
}
