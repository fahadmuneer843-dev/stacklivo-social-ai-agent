import crypto from 'crypto';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

export const COOKIE = 'stacklivo_admin';
function secret() { return process.env.SESSION_SECRET || process.env.ADMIN_PASSWORD || ''; }
export function makeToken() {
  const exp = Date.now() + 7 * 24 * 60 * 60 * 1000;
  const payload = Buffer.from(JSON.stringify({ exp })).toString('base64url');
  const sig = crypto.createHmac('sha256', secret()).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}
export function verifyToken(token) {
  try {
    if (!token || !secret() || !process.env.ADMIN_PASSWORD) return false;
    const [payload, sig] = token.split('.');
    const expected = crypto.createHmac('sha256', secret()).update(payload).digest('base64url');
    if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return false;
    return JSON.parse(Buffer.from(payload, 'base64url').toString()).exp > Date.now();
  } catch { return false; }
}
export async function isAdmin() {
  const store = await cookies();
  return verifyToken(store.get(COOKIE)?.value);
}
export async function requireAdmin() {
  if (await isAdmin()) return null;
  return NextResponse.json({ error: 'Unauthorized. Please log in.' }, { status: 401 });
}
export function checkPassword(password) {
  const expected = process.env.ADMIN_PASSWORD || '';
  if (!expected || !password) return false;
  const a = Buffer.from(String(password)); const b = Buffer.from(expected);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
