'use client';
import { CalendarClock, Send, Pencil, Trash2, AlertTriangle } from 'lucide-react';
const badge = { scheduled: 'bg-blue-500/15 text-blue-300 border-blue-400/20', published: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/20', draft: 'bg-slate-500/15 text-slate-300 border-slate-400/20', failed: 'bg-red-500/15 text-red-300 border-red-400/20' };
export default function PostCard({ post, onPublish, onEdit, onDelete, busy }) {
  return <article className="glass overflow-hidden">
    {post.image_url && <img src={post.image_url} alt="" className="h-44 w-full object-cover" />}
    <div className="p-5">
      <div className="flex flex-wrap items-center gap-2">
        <span className={`rounded-full border px-3 py-1 text-xs font-bold capitalize ${badge[post.status] || badge.draft}`}>{post.status}</span>
        <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs capitalize text-slate-300">{post.platform}</span>
        {post.scheduled_at && <span className="inline-flex items-center gap-1 text-xs text-slate-400"><CalendarClock className="h-3.5 w-3.5" />{new Date(post.scheduled_at).toLocaleString()}</span>}
      </div>
      <h3 className="mt-3 font-bold">{post.topic}</h3>
      <p className="mt-2 line-clamp-4 whitespace-pre-wrap text-sm leading-6 text-slate-400">{post.main_caption}</p>
      {post.error_log && <p className="mt-3 flex gap-2 rounded-xl border border-red-400/20 bg-red-500/10 p-3 text-xs leading-5 text-red-200"><AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />{post.error_log}</p>}
      <div className="mt-4 flex flex-wrap gap-2">
        <button disabled={busy} onClick={() => onPublish(post)} className="btn-primary !px-4 !py-2"><Send className="h-4 w-4" />Publish Now</button>
        <button onClick={() => onEdit(post)} className="btn-ghost"><Pencil className="h-4 w-4" />Edit</button>
        <button onClick={() => onDelete(post)} className="btn-ghost !text-red-300"><Trash2 className="h-4 w-4" />Delete</button>
      </div>
    </div>
  </article>;
}
