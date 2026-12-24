import { NextResponse } from 'next/server';
import { requireAdmin } from '../../../../lib/auth';
import { generateCaptions } from '../../../../lib/gemini';
export async function POST(req) {
  const denied = await requireAdmin(); if (denied) return denied;
  try {
    const { topic, platform = 'both' } = await req.json();
    if (!topic?.trim()) return NextResponse.json({ error: 'Topic is required.' }, { status: 400 });
    return NextResponse.json(await generateCaptions(topic.trim(), platform));
  } catch (e) { return NextResponse.json({ error: e.message }, { status: 500 }); }
}
