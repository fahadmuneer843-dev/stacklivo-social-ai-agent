import { NextResponse } from 'next/server';
import { requireAdmin } from '../../../lib/auth';
import { query, parsePost } from '../../../lib/db';
export async function GET() {
  const denied = await requireAdmin(); if (denied) return denied;
  try {
    const groups = await query('SELECT * FROM fb_groups ORDER BY category,name');
    const [shares] = await query('SELECT COUNT(*) AS shared_today FROM group_shares WHERE DATE(shared_at)=CURDATE()');
    const sharedRows = await query("SELECT DISTINCT group_id FROM group_shares WHERE DATE(CONVERT_TZ(shared_at,'+00:00','+05:00'))=DATE(CONVERT_TZ(NOW(),'+00:00','+05:00'))");
    const daily = await query(`SELECT p.*,a.scheduled_for FROM auto_posts a JOIN posts p ON p.id=a.post_id
      WHERE a.scheduled_for >= DATE(CONVERT_TZ(NOW(),'+00:00','+05:00')) ORDER BY a.scheduled_for ASC LIMIT 7`);
    return NextResponse.json({ groups, shared_today: Number(shares?.shared_today || 0), shared_group_ids: sharedRows.map(r=>r.group_id), daily_queue: daily.map(parsePost), daily_limit: 10 });
  } catch (e) { return NextResponse.json({ error: e.message }, { status: 500 }); }
}
export async function POST(req) {
  const denied = await requireAdmin(); if (denied) return denied;
  try {
    const b = await req.json();
    if (!b.name?.trim() || !/^https:\/\/(www\.)?facebook\.com\//i.test(b.url || '')) return NextResponse.json({ error: 'Group name and a valid Facebook group URL are required.' }, { status: 400 });
    const result = await query('INSERT INTO fb_groups (name,url,category) VALUES (?,?,?)', [b.name.trim(), b.url.trim(), b.category?.trim() || 'General']);
    const rows = await query('SELECT * FROM fb_groups WHERE id=?', [result.insertId]);
    return NextResponse.json({ group: rows[0] }, { status: 201 });
  } catch (e) { return NextResponse.json({ error: e.message }, { status: 500 }); }
}
