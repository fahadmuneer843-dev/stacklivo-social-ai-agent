'use client';
import { useEffect, useMemo, useState } from 'react';
import { Plus, ShieldAlert } from 'lucide-react';
import GroupCard from '../../components/GroupCard';
export default function GroupsPage() {
  const [groups, setGroups] = useState([]); const [posts, setPosts] = useState([]); const [shared, setShared] = useState(0);
  const [postId, setPostId] = useState(''); const [form, setForm] = useState({ name: '', url: '', category: 'Multan Business' });
  const [error, setError] = useState(''); const [message, setMessage] = useState('');
  async function load() {
    const [gr, pr] = await Promise.all([fetch('/api/groups'), fetch('/api/posts')]);
    const gd = await gr.json().catch(() => ({})); const pd = await pr.json().catch(() => ({}));
    if (gr.ok) { setGroups(gd.groups); setShared(gd.shared_today); } else setError(gd.error || 'Could not load groups.');
    if (pr.ok) { const usable = pd.posts.filter(p => p.group_variations?.length); setPosts(usable); if (usable[0]) setPostId(String(usable[0].id)); }
  }
  useEffect(() => { load(); }, []);
  const post = useMemo(() => posts.find(p => String(p.id) === String(postId)), [posts, postId]);
  async function add(e) { e.preventDefault(); setError('');
    const r = await fetch('/api/groups', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
    const d = await r.json().catch(() => ({})); if (!r.ok) return setError(d.error || 'Could not add group.');
    setForm({ name: '', url: '', category: 'Multan Business' }); setMessage('Group added.'); load();
  }
  async function copyOpen(group, caption) {
    try { await navigator.clipboard.writeText(caption); setMessage('Caption copied. Paste it in the group, add the image if needed, then post manually.'); }
    catch { setError('Clipboard permission was blocked. Copy the caption manually.'); }
    window.open(group.url, '_blank', 'noopener,noreferrer');
  }
  async function markShared(group) {
    const r = await fetch(`/api/groups/${group.id}/shared`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ post_id: post?.id || null }) });
    const d = await r.json().catch(() => ({})); if (!r.ok) return setError(d.error || 'Could not mark shared.');
    setShared(d.shared_today); setMessage(d.warning || 'Marked as shared today.'); load();
  }
  async function remove(group) { if (!confirm(`Delete group "${group.name}"?`)) return; await fetch(`/api/groups/${group.id}`, { method: 'DELETE' }); load(); }
  const pct = Math.min(100, shared * 10);
  return <div>
    <h1 className="text-3xl font-extrabold sm:text-5xl">Facebook Groups Hub</h1>
    <p className="mt-3 max-w-3xl text-slate-400">Safe manual circulation: copy a unique caption, open the group, paste, and post yourself. This protects your account from spam automation bans.</p>
    <section className={`glass mt-7 p-5 ${shared > 10 ? '!border-red-400/40' : shared >= 8 ? '!border-amber-400/40' : ''}`}>
      <div className="flex flex-wrap items-center justify-between gap-3"><h2 className="font-extrabold">Daily Safety Tracker</h2><span className={`font-extrabold ${shared > 10 ? 'text-red-300' : shared >= 8 ? 'text-amber-300' : 'text-cyan-300'}`}>{shared} / 10 groups today</span></div>
      <div className="mt-4 h-3 overflow-hidden rounded-full bg-white/10"><div className={`h-full rounded-full transition-all ${shared > 10 ? 'bg-red-500' : shared >= 8 ? 'bg-amber-400' : 'bg-gradient-to-r from-cyan-400 to-blue-600'}`} style={{ width: `${pct}%` }} /></div>
      {shared >= 8 && <p className="mt-3 flex gap-2 text-sm text-amber-200"><ShieldAlert className="h-5 w-5" />{shared > 10 ? 'Safe limit exceeded. Stop sharing today.' : 'You are close to the safe daily limit. Slow down.'}</p>}
    </section>
    {error && <p className="mt-6 rounded-2xl border border-red-400/20 bg-red-500/10 p-4 text-sm text-red-200">{error}</p>}
    {message && <p className="mt-6 rounded-2xl border border-emerald-400/20 bg-emerald-500/10 p-4 text-sm text-emerald-200">{message}</p>}
    <section className="mt-7 grid gap-6 xl:grid-cols-[.85fr_1.15fr]">
      <form onSubmit={add} className="glass h-fit space-y-4 p-5 sm:p-7">
        <h2 className="text-xl font-extrabold">Add Facebook Group</h2>
        <div><label className="label">Group Name</label><input required className="input" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Multan Business Community" /></div>
        <div><label className="label">Group URL</label><input required className="input" value={form.url} onChange={e => setForm({ ...form, url: e.target.value })} placeholder="https://www.facebook.com/groups/..." /></div>
        <div><label className="label">Category</label><select className="input" value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}><option>Multan Business</option><option>Freelancing</option><option>Startups</option><option>Pakistan Business</option><option>Technology</option><option>General</option></select></div>
        <button className="btn-primary w-full"><Plus className="h-5 w-5" />Add Group</button>
      </form>
      <div>
        <label className="label">Select Post for Group Captions</label>
        <select className="input" value={postId} onChange={e => setPostId(e.target.value)}>
          <option value="">No post selected</option>
          {posts.map(p => <option key={p.id} value={p.id}>{p.topic} ({p.status})</option>)}
        </select>
        {post?.image_url && <p className="mt-3 text-sm text-slate-400">Image to attach manually: <a className="break-all text-cyan-300" href={post.image_url} target="_blank" rel="noreferrer">{post.image_url}</a></p>}
        <div className="mt-5 grid gap-5">
          {groups.map((group, i) => <GroupCard key={group.id} group={group} caption={post?.group_variations?.[i % 5] || ''} onCopyOpen={copyOpen} onShared={markShared} onDelete={remove} />)}
          {!groups.length && <div className="glass p-10 text-center text-slate-400">No groups yet. Add your first target group.</div>}
        </div>
      </div>
    </section>
  </div>;
}
