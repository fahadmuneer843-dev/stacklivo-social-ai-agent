'use client';
import { useEffect, useState } from 'react';
import AutoMarketing from '../components/AutoMarketing';
import { CalendarClock, CheckCircle2, MessageSquareText, Users, WandSparkles, Save, ImageIcon } from 'lucide-react';

const empty = { topic: '', image_url: '', platform: 'both', scheduled_at: '', main_caption: '', hashtags: '', group_variations: ['', '', '', '', ''] };
export default function HomePage() {
  const [form, setForm] = useState(empty); const [stats, setStats] = useState({ scheduled: 0, published_today: 0, ready_captions: 0, shared_today: 0 });
  const [busy, setBusy] = useState(''); const [message, setMessage] = useState(''); const [error, setError] = useState('');
  async function loadStats() { const r = await fetch('/api/posts'); const d = await r.json().catch(() => ({})); if (r.ok) setStats(d.stats); else setError(d.error || 'Could not load dashboard. Check database settings.'); }
  useEffect(() => { loadStats(); }, []);
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
  async function generate() { setBusy('ai'); setError(''); setMessage('');
    const r = await fetch('/api/ai/generate', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ topic: form.topic, platform: form.platform }) });
    const d = await r.json().catch(() => ({})); setBusy('');
    if (!r.ok) return setError(d.error || 'AI generation failed.');
    setForm(f => ({ ...f, main_caption: d.main_caption, hashtags: d.hashtags, group_variations: d.group_variations }));
    setMessage('AI captions generated. Review and edit them before scheduling.');
  }
  async function save(status) { setBusy(status); setError(''); setMessage('');
    const payload = { ...form, status, scheduled_at: form.scheduled_at ? new Date(form.scheduled_at).toISOString() : null };
    const r = await fetch('/api/posts', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
    const d = await r.json().catch(() => ({})); setBusy('');
    if (!r.ok) return setError(d.error || 'Could not save post.');
    setMessage(status === 'scheduled' ? 'Post scheduled successfully.' : 'Draft saved successfully.'); setForm(empty); loadStats();
  }
  const cards = [
    ['Total Scheduled', stats.scheduled, CalendarClock], ['Published Today', stats.published_today, CheckCircle2],
    ['Ready Group Captions', stats.ready_captions, MessageSquareText], ['Groups Shared Today', `${stats.shared_today} / 10`, Users],
  ];
  return <div>
    <header><p className="text-sm font-bold uppercase tracking-[.25em] text-cyan-300">Stacklivo Solution · Multan</p>
      <h1 className="mt-2 text-3xl font-extrabold sm:text-5xl">Social AI Agent</h1>
      <p className="mt-3 max-w-2xl text-slate-400">Create one campaign, generate polished captions, schedule Facebook and Instagram, then circulate safely in groups.</p></header>
    <section className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map(([label, value, Icon]) => <div key={label} className="glass p-5"><Icon className="h-6 w-6 text-cyan-300" /><p className="mt-4 text-3xl font-extrabold">{value}</p><p className="mt-1 text-sm text-slate-400">{label}</p></div>)}
    </section>
    <AutoMarketing />
    {error && <p className="mt-6 rounded-2xl border border-red-400/20 bg-red-500/10 p-4 text-sm text-red-200">{error}</p>}
    {message && <p className="mt-6 rounded-2xl border border-emerald-400/20 bg-emerald-500/10 p-4 text-sm text-emerald-200">{message}</p>}
    <section className="mt-8 grid gap-6 xl:grid-cols-[1.35fr_.85fr]">
      <div className="glass p-5 sm:p-7">
        <h2 className="text-xl font-extrabold">New Campaign / Post</h2>
        <div className="mt-6 grid gap-5 md:grid-cols-2">
          <div className="md:col-span-2"><label className="label">Topic / Offer</label><input value={form.topic} onChange={e => set('topic', e.target.value)} className="input" placeholder="Custom Web & Mobile Apps for Businesses in Multan" /></div>
          <div className="md:col-span-2"><label className="label">Image URL</label><input value={form.image_url} onChange={e => set('image_url', e.target.value)} className="input" placeholder="https://your-image-url.com/post.jpg" /></div>
          <div><label className="label">Platform</label><select value={form.platform} onChange={e => set('platform', e.target.value)} className="input"><option value="both">Facebook Page + Instagram</option><option value="facebook">Facebook Page</option><option value="instagram">Instagram</option></select></div>
          <div><label className="label">Schedule Date & Time</label><input type="datetime-local" value={form.scheduled_at} onChange={e => set('scheduled_at', e.target.value)} className="input [color-scheme:dark]" /></div>
        </div>
        <button disabled={!form.topic.trim() || busy} onClick={generate} className="btn-primary mt-6 w-full sm:w-auto"><WandSparkles className="h-5 w-5" />{busy === 'ai' ? 'Generating...' : 'Generate AI Captions'}</button>
        <div className="mt-7 space-y-5">
          <div><label className="label">Main Page / Instagram Caption</label><textarea rows={7} value={form.main_caption} onChange={e => set('main_caption', e.target.value)} className="input" placeholder="AI caption will appear here. You can edit it." /></div>
          <div><label className="label">Hashtags</label><textarea rows={2} value={form.hashtags} onChange={e => set('hashtags', e.target.value)} className="input" placeholder="#StacklivoSolution #Multan" /></div>
          {form.group_variations.map((v, i) => <div key={i}><label className="label">Group Caption {i + 1}</label><textarea rows={3} value={v} onChange={e => { const next = [...form.group_variations]; next[i] = e.target.value; set('group_variations', next); }} className="input" /></div>)}
        </div>
        <div className="mt-7 flex flex-wrap gap-3">
          <button disabled={busy} onClick={() => save('scheduled')} className="btn-primary"><CalendarClock className="h-5 w-5" />{busy === 'scheduled' ? 'Scheduling...' : 'Schedule Post'}</button>
          <button disabled={busy} onClick={() => save('draft')} className="btn-ghost"><Save className="h-5 w-5" />Save as Draft</button>
        </div>
      </div>
      <aside className="glass h-fit overflow-hidden">
        {form.image_url ? <img src={form.image_url} alt="Post preview" className="aspect-[4/3] w-full object-cover" /> : <div className="grid aspect-[4/3] place-items-center bg-white/5 text-slate-500"><div className="text-center"><ImageIcon className="mx-auto h-10 w-10" /><p className="mt-2 text-sm">Image preview</p></div></div>}
        <div className="p-5"><p className="text-xs font-bold uppercase tracking-wider text-cyan-300">Live Preview · {form.platform}</p>
          <h3 className="mt-2 font-bold">{form.topic || 'Your campaign topic'}</h3>
          <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-slate-400">{form.main_caption || 'Your AI caption will appear here.'}</p>
          <p className="mt-3 text-sm text-cyan-300">{form.hashtags}</p></div>
      </aside>
    </section>
  </div>;
}
