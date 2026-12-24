import { NextResponse } from 'next/server';
import { requireAdmin } from '../../../../../lib/auth';
import { publishPostById } from '../../../../../lib/publish';
export async function POST(req, { params }) {
  const denied = await requireAdmin(); if (denied) return denied;
  try { const { id } = await params; return NextResponse.json(await publishPostById(id)); }
  catch (e) { return NextResponse.json({ error: e.message }, { status: 500 }); }
}
