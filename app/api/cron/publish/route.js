import { NextResponse } from 'next/server';
import { query } from '../../../../lib/db';
import { publishPostById } from '../../../../lib/publish';
export const dynamic = 'force-dynamic';
export async function GET(req) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get('authorization') !== `Bearer ${secret}`) return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
  try {
    const due = await query("SELECT id FROM posts WHERE status='scheduled' AND scheduled_at <= NOW() ORDER BY scheduled_at ASC LIMIT 5");
    const results = [];
    for (const row of due) {
      try { results.push({ id: row.id, ...(await publishPostById(row.id)) }); }
      catch (e) { results.push({ id: row.id, ok: false, error: e.message }); }
    }
    return NextResponse.json({ ok: true, processed: results.length, results });
  } catch (e) { return NextResponse.json({ error: e.message }, { status: 500 }); }
}
