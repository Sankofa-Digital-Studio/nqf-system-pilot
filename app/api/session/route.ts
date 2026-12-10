import { NextResponse } from 'next/server';
import { cookieOptions, endSession, getSession, publicIdentity, readBody, requestToken, sameOrigin, sessionCookie, signIn, secureCookie } from '@/lib/bridge5-auth';

export const dynamic = 'force-dynamic';
const headers = { 'Cache-Control': 'private, no-store' };
const reply = (body: object, status = 200) => NextResponse.json(body, { status, headers });

export async function GET(request: Request) {
  try {
    const identity = await getSession(requestToken(request));
    return reply({ identity: identity ? publicIdentity(identity) : null });
  } catch {
    return reply({ message: 'Sign-in is temporarily unavailable.' }, 503);
  }
}

export async function POST(request: Request) {
  if (!sameOrigin(request)) return reply({ message: 'Open Bridge5 to sign in.' }, 403);
  if (secureCookie(request) && new URL(request.url).protocol !== 'https:') return reply({ message: 'Sign-in requires HTTPS.' }, 403);
  const input = await readBody(request);
  if (typeof input?.email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email.trim()) ||
    input.email.length > 254 || typeof input.password !== 'string' || input.password.length < 12 || input.password.length > 128) {
    return reply({ message: 'Enter your account email and password.' }, 400);
  }
  try {
    const clientIpHeader = process.env.VERCEL === '1' ? 'x-vercel-forwarded-for' : 'cf-connecting-ip';
    const result = await signIn(input.email, input.password, request.headers.get(clientIpHeader) || 'local');
    if (result.status === 'limited') return reply({ message: 'Too many attempts. Wait ten minutes and try again.' }, 429);
    if (result.status === 'invalid') return reply({ message: 'The email or password did not match.' }, 401);
    await endSession(requestToken(request));
    const response = reply({ identity: result.identity });
    response.cookies.set(sessionCookie, result.token, cookieOptions(request, true));
    return response;
  } catch (error) {
    if (process.env.VERCEL === '1') {
      const code = error && typeof error === 'object' && 'code' in error ? error.code : undefined;
      const failure = typeof code === 'string' && /^[A-Z0-9_]{2,50}$/.test(code) ? code : 'unknown';
      console.error('Bridge5 sign-in failed', {
        failure,
        databaseConfigured: Boolean(process.env.BRIDGE5_DATABASE_URL),
        timedOut: error instanceof Error && error.message === 'Connection terminated due to connection timeout',
      });
    }
    return reply({ message: 'Sign-in is temporarily unavailable.' }, 503);
  }
}

export async function DELETE(request: Request) {
  if (!sameOrigin(request)) return reply({ message: 'Open Bridge5 to sign out.' }, 403);
  try {
    await endSession(requestToken(request));
    const response = reply({ identity: null });
    response.cookies.set(sessionCookie, '', cookieOptions(request, false));
    return response;
  } catch {
    return reply({ message: 'Sign-out could not be confirmed. Try again.' }, 503);
  }
}
