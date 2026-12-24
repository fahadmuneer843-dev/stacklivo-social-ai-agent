import { NextResponse } from 'next/server';
import { requireAdmin } from '../../../lib/auth';
import { query, parsePost } from '../../../lib/db';

export async function GET(req) {
  const denied = await requireAdmin(); if (denied) return denied;
  try {
    const status = new URL(req.url).searchParams.get('status');
    const rows = status
      ? await query('SELECT * FROM posts WHERE status=? ORDER BY COALESCE(scheduled_at,created_at) DESC', [status])
      : await query('SELECT * FROM posts ORDER BY COALESCE(scheduled_at,created_at) DESC');
    const [stats] = await query(`SELECT
      SUM(status='scheduled') AS scheduled,
      SUM(status='published' AND DATE(published_at)=CURDATE()) AS published_today,
      SUM(group_variations IS NOT NULL AND status IN ('draft','scheduled')) AS ready_captions
      FROM posts`);
    const [shares] = await query('SELECT COUNT(*) AS shared_today FROM group_shares WHERE DATE(shared_at)=CURDATE()');
    return NextResponse.json({ posts: rows.map(parsePost), stats: { scheduled: Number(stats?.scheduled || 0), published_today: Number(stats?.published_today || 0), ready_captions: Number(stats?.ready_captions || 0) * 5, shared_today: Number(shares?.shared_today || 0) } });
  } catch (e) { return NextResponse.json({ error: e.message }, { status: 500 }); }
}

export async function POST(req) {
  const denied = await requireAdmin(); if (denied) return denied;
  try {
    const b = await req.json();
    if (!b.topic?.trim() || !b.main_caption?.trim()) return NextResponse.json({ error: 'Topic and main caption are required.' }, { status: 400 });
    const status = b.status === 'scheduled' ? 'scheduled' : 'draft';
    if (status === 'scheduled' && !b.scheduled_at) return NextResponse.json({ error: 'Schedule date and time are required.' }, { status: 400 });
    const result = await query(
      'INSERT INTO posts (topic,image_url,platform,main_caption,hashtags,group_variations,scheduled_at,status) VALUES (?,?,?,?,?,?,?,?)',
      [b.topic.trim(), b.image_url || null, ['facebook','instagram','both'].includes(b.platform) ? b.platform : 'both', b.main_caption.trim(), b.hashtags || null, JSON.stringify(Array.isArray(b.group_variations) ? b.group_variations.slice(0,5) : []), b.scheduled_at ? new Date(b.scheduled_at) : null, status]);
    const rows = await query('SELECT * FROM posts WHERE id=?', [result.insertId]);
    return NextResponse.json({ post: parsePost(rows[0]) }, { status: 201 });
  } catch (e) { return NextResponse.json({ error: e.message }, { status: 500 }); }
}
