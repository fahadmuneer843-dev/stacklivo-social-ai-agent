import { NextResponse } from 'next/server';
import { requireAdmin } from '../../../../lib/auth';
import { query, parsePost } from '../../../../lib/db';

export async function PATCH(req, { params }) {
  const denied = await requireAdmin(); if (denied) return denied;
  try {
    const { id } = await params; const b = await req.json();
    const rows = await query('SELECT * FROM posts WHERE id=?', [id]);
    if (!rows.length) return NextResponse.json({ error: 'Post not found.' }, { status: 404 });
    const old = parsePost(rows[0]);
    const status = ['draft','scheduled','published','failed'].includes(b.status) ? b.status : old.status;
    await query('UPDATE posts SET topic=?,image_url=?,platform=?,main_caption=?,hashtags=?,group_variations=?,scheduled_at=?,status=?,error_log=? WHERE id=?', [
      b.topic ?? old.topic, b.image_url ?? old.image_url, b.platform ?? old.platform, b.main_caption ?? old.main_caption,
      b.hashtags ?? old.hashtags, JSON.stringify(b.group_variations ?? old.group_variations),
      b.scheduled_at ? new Date(b.scheduled_at) : old.scheduled_at, status, b.error_log ?? old.error_log, id]);
    const updated = await query('SELECT * FROM posts WHERE id=?', [id]);
    return NextResponse.json({ post: parsePost(updated[0]) });
  } catch (e) { return NextResponse.json({ error: e.message }, { status: 500 }); }
}
export async function DELETE(req, { params }) {
  const denied = await requireAdmin(); if (denied) return denied;
  try { const { id } = await params; await query('DELETE FROM posts WHERE id=?', [id]); return NextResponse.json({ ok: true }); }
  catch (e) { return NextResponse.json({ error: e.message }, { status: 500 }); }
}
