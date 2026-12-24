import { NextResponse } from 'next/server';
import { requireAdmin } from '../../../../../lib/auth';
import { query } from '../../../../../lib/db';
export async function POST(req, { params }) {
  const denied = await requireAdmin(); if (denied) return denied;
  try {
    const { id } = await params; const b = await req.json().catch(() => ({}));
    await query('INSERT INTO group_shares (group_id,post_id) VALUES (?,?)', [id, b.post_id || null]);
    await query('UPDATE fb_groups SET last_shared_at=NOW() WHERE id=?', [id]);
    const [shares] = await query('SELECT COUNT(*) AS shared_today FROM group_shares WHERE DATE(shared_at)=CURDATE()');
    return NextResponse.json({ ok: true, shared_today: Number(shares.shared_today), daily_limit: 10, warning: Number(shares.shared_today) > 10 ? 'Daily safe limit exceeded. Stop sharing today to protect the Facebook account.' : null });
  } catch (e) { return NextResponse.json({ error: e.message }, { status: 500 }); }
}
