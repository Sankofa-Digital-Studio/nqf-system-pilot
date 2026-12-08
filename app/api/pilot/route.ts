import { NextResponse } from 'next/server';

function retired() {
  return NextResponse.json({ ok: false, message: 'Use the signed-in Bridge5 workspace.' }, { status: 410, headers: { 'Cache-Control': 'no-store' } });
}

export const GET = retired;
export const POST = retired;
