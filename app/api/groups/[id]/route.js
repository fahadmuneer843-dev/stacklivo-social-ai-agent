import { NextResponse } from 'next/server';
import { requireAdmin } from '../../../../lib/auth';
import { query } from '../../../../lib/db';
export async function DELETE(req, { params }) {
  const denied = await requireAdmin(); if (denied) return denied;
  try { const { id } = await params; await query('DELETE FROM fb_groups WHERE id=?', [id]); return NextResponse.json({ ok: true }); }
  catch (e) { return NextResponse.json({ error: e.message }, { status: 500 }); }
}
export async function PATCH(req, { params }) {
  const denied = await requireAdmin(); if (denied) return denied;
  try {
    const { id } = await params; const b = await req.json();
    await query('UPDATE fb_groups SET name=COALESCE(?,name),url=COALESCE(?,url),category=COALESCE(?,category) WHERE id=?', [b.name || null, b.url || null, b.category || null, id]);
    const rows = await query('SELECT * FROM fb_groups WHERE id=?', [id]);
    return NextResponse.json({ group: rows[0] });
  } catch (e) { return NextResponse.json({ error: e.message }, { status: 500 }); }
}
