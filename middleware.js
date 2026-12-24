import { NextResponse } from 'next/server';

async function verify(token) {
  try {
    const secret = process.env.SESSION_SECRET || process.env.ADMIN_PASSWORD || '';
    if (!token || !secret || !process.env.ADMIN_PASSWORD) return false;
    const [payload, sig] = token.split('.');
    const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
    const raw = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(payload));
    const expected = Buffer.from(raw).toString('base64url');
    if (sig !== expected) return false;
    return JSON.parse(Buffer.from(payload, 'base64url').toString()).exp > Date.now();
  } catch { return false; }
}

export async function middleware(req) {
  const { pathname } = req.nextUrl;
  if (pathname === '/login' || pathname.startsWith('/api/auth/') || pathname === '/api/cron/publish') return NextResponse.next();
  const ok = await verify(req.cookies.get('stacklivo_admin')?.value);
  if (ok) return NextResponse.next();
  if (pathname.startsWith('/api/')) return NextResponse.json({ error: 'Unauthorized. Please log in.' }, { status: 401 });
  const url = req.nextUrl.clone(); url.pathname = '/login'; url.searchParams.set('next', pathname);
  return NextResponse.redirect(url);
}
export const config = { matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'] };
