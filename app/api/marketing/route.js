import { NextResponse } from 'next/server';
import { requireAdmin } from '../../../lib/auth';
import { marketingStatus, updateSettings, ensureAutoQueue } from '../../../lib/marketing';
export const dynamic='force-dynamic';
export async function GET(){ const denied=await requireAdmin(); if(denied) return denied;
  try{return NextResponse.json(await marketingStatus());}catch(e){return NextResponse.json({error:e.message},{status:500});}}
export async function PATCH(req){ const denied=await requireAdmin(); if(denied) return denied;
  try{const settings=await updateSettings(await req.json()); const queue=settings.enabled?await ensureAutoQueue(7):null; return NextResponse.json({settings,queue});}
  catch(e){return NextResponse.json({error:e.message},{status:500});}}
export async function POST(){ const denied=await requireAdmin(); if(denied) return denied;
  try{return NextResponse.json(await ensureAutoQueue(7));}catch(e){return NextResponse.json({error:e.message},{status:500});}}
