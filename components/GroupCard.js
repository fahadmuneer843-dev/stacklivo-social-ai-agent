'use client';
import { Copy, ExternalLink, CheckCircle2, Trash2 } from 'lucide-react';
export default function GroupCard({ group, caption, onCopyOpen, onShared, onDelete }) {
  const sharedToday = group.last_shared_at && new Date(group.last_shared_at).toDateString() === new Date().toDateString();
  return <article className="glass p-5">
    <div className="flex items-start justify-between gap-3">
      <div><h3 className="font-bold">{group.name}</h3><p className="mt-1 text-xs font-semibold uppercase tracking-wider text-cyan-300">{group.category}</p></div>
      <button onClick={() => onDelete(group)} className="rounded-lg bg-white/5 p-2 text-red-300"><Trash2 className="h-4 w-4" /></button>
    </div>
    <a href={group.url} target="_blank" rel="noreferrer" className="mt-3 flex items-center gap-1 break-all text-xs text-slate-400 hover:text-cyan-300">{group.url}<ExternalLink className="h-3 w-3 shrink-0" /></a>
    {caption && <p className="mt-4 line-clamp-5 whitespace-pre-wrap rounded-xl bg-black/20 p-3 text-sm leading-6 text-slate-300">{caption}</p>}
    <div className="mt-4 flex flex-wrap gap-2">
      <button disabled={!caption} onClick={() => onCopyOpen(group, caption)} className="btn-primary !px-4 !py-2"><Copy className="h-4 w-4" />Copy Caption & Open Group</button>
      <button onClick={() => onShared(group)} className={`btn-ghost ${sharedToday ? '!border-emerald-400/30 !text-emerald-300' : ''}`}><CheckCircle2 className="h-4 w-4" />{sharedToday ? 'Shared Today' : 'Mark as Shared'}</button>
    </div>
  </article>;
}
