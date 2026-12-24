'use client';
import { useEffect, useState } from 'react';
import PostCard from '../../components/PostCard';
export default function QueuePage() {
  const [posts, setPosts] = useState([]); const [filter, setFilter] = useState('all'); const [error, setError] = useState(''); const [message, setMessage] = useState(''); const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState(null);
  async function load() { const r = await fetch('/api/posts'); const d = await r.json().catch(() => ({})); if (r.ok) setPosts(d.posts); else setError(d.error || 'Could not load posts.'); }
  useEffect(() => { load(); }, []);
  async function publish(post) { if (!confirm(`Publish "${post.topic}" now?`)) return; setBusy(true); setError(''); setMessage('');
    const r = await fetch(`/api/posts/${post.id}/publish`, { method: 'POST' }); const d = await r.json().catch(() => ({})); setBusy(false);
    if (!r.ok) setError(d.error || 'Publish failed.'); else setMessage('Published successfully.'); load();
  }
  async function remove(post) { if (!confirm(`Delete "${post.topic}"?`)) return; await fetch(`/api/posts/${post.id}`, { method: 'DELETE' }); load(); }
  async function saveEdit(e) { e.preventDefault(); setBusy(true);
    const payload = { ...editing, scheduled_at: editing.scheduled_at ? new Date(editing.scheduled_at).toISOString() : null };
    const r = await fetch(`/api/posts/${editing.id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
    const d = await r.json().catch(() => ({})); setBusy(false);
    if (!r.ok) return setError(d.error || 'Could not update post.');
    setEditing(null); setMessage('Post updated.'); load();
  }
  const visible = filter === 'all' ? posts : posts.filter(p => p.status === filter);
  return <div>
    <h1 className="text-3xl font-extrabold sm:text-5xl">Content Queue</h1>
    <p className="mt-3 text-slate-400">Scheduled, published, draft, and failed posts in one place.</p>
    <div className="mt-7 flex flex-wrap gap-2">{['all','scheduled','published','draft','failed'].map(s => <button key={s} onClick={() => setFilter(s)} className={`rounded-full px-4 py-2 text-sm font-bold capitalize ${filter === s ? 'bg-gradient-to-r from-cyan-400 to-blue-600 text-white' : 'border border-white/10 bg-white/5 text-slate-400'}`}>{s}</button>)}</div>
    {error && <p className="mt-6 rounded-2xl border border-red-400/20 bg-red-500/10 p-4 text-sm text-red-200">{error}</p>}
    {message && <p className="mt-6 rounded-2xl border border-emerald-400/20 bg-emerald-500/10 p-4 text-sm text-emerald-200">{message}</p>}
    {editing && <form onSubmit={saveEdit} className="glass mt-6 space-y-4 p-5 sm:p-7">
      <h2 className="text-xl font-extrabold">Edit Post</h2>
      <div><label className="label">Topic</label><input className="input" value={editing.topic} onChange={e => setEditing({ ...editing, topic: e.target.value })} /></div>
      <div><label className="label">Image URL</label><input className="input" value={editing.image_url || ''} onChange={e => setEditing({ ...editing, image_url: e.target.value })} /></div>
      <div className="grid gap-4 md:grid-cols-3">
        <div><label className="label">Platform</label><select className="input" value={editing.platform} onChange={e => setEditing({ ...editing, platform: e.target.value })}><option value="both">Both</option><option value="facebook">Facebook</option><option value="instagram">Instagram</option></select></div>
        <div><label className="label">Status</label><select className="input" value={editing.status} onChange={e => setEditing({ ...editing, status: e.target.value })}><option value="draft">Draft</option><option value="scheduled">Scheduled</option></select></div>
        <div><label className="label">Schedule</label><input type="datetime-local" className="input [color-scheme:dark]" value={editing.scheduled_at ? new Date(editing.scheduled_at).toISOString().slice(0,16) : ''} onChange={e => setEditing({ ...editing, scheduled_at: e.target.value })} /></div>
      </div>
      <div><label className="label">Main Caption</label><textarea rows={6} className="input" value={editing.main_caption} onChange={e => setEditing({ ...editing, main_caption: e.target.value })} /></div>
      <div><label className="label">Hashtags</label><textarea rows={2} className="input" value={editing.hashtags || ''} onChange={e => setEditing({ ...editing, hashtags: e.target.value })} /></div>
      {(editing.group_variations || []).map((v,i) => <div key={i}><label className="label">Group Caption {i+1}</label><textarea rows={3} className="input" value={v} onChange={e => { const next=[...editing.group_variations]; next[i]=e.target.value; setEditing({...editing,group_variations:next}); }} /></div>)}
      <div className="flex gap-3"><button disabled={busy} className="btn-primary">Save Changes</button><button type="button" onClick={() => setEditing(null)} className="btn-ghost">Cancel</button></div>
    </form>}
    <section className="mt-7 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
      {visible.map(post => <PostCard key={post.id} post={post} busy={busy} onPublish={publish} onEdit={setEditing} onDelete={remove} />)}
    </section>
    {!visible.length && <div className="glass mt-7 p-10 text-center text-slate-400">No {filter === 'all' ? '' : filter} posts yet.</div>}
  </div>;
}
