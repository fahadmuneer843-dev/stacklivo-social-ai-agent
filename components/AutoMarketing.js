'use client';
import { useEffect, useState } from 'react';
import { Bot, CalendarDays, Play, Power } from 'lucide-react';
export default function AutoMarketing(){
 const [data,setData]=useState(null); const [busy,setBusy]=useState(false); const [msg,setMsg]=useState('');
 async function load(){const r=await fetch('/api/marketing'); const d=await r.json().catch(()=>({})); if(r.ok)setData(d); else setMsg(d.error||'Auto marketing load failed.');}
 useEffect(()=>{load();},[]);
 async function save(patch){setBusy(true);setMsg('');const r=await fetch('/api/marketing',{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify(patch)});const d=await r.json().catch(()=>({}));setBusy(false);if(!r.ok)return setMsg(d.error||'Save failed.');setMsg(d.settings.enabled?'Auto marketing ON. Next 7 days queue ready hai.':'Auto marketing OFF.');load();}
 async function run(){setBusy(true);const r=await fetch('/api/marketing',{method:'POST'});const d=await r.json().catch(()=>({}));setBusy(false);setMsg(r.ok?`Queue ready: ${d.created} new, ${d.skipped} already scheduled.`:(d.error||'Queue failed.'));load();}
 if(!data)return <section className="glass mt-8 p-5 sm:p-7"><h2 className="flex items-center gap-2 text-xl font-extrabold"><Bot className="h-6 w-6 text-cyan-300"/>Automatic Marketing</h2><p className="mt-3 text-sm text-slate-400">{msg||'Loading auto marketing...'}</p></section>;
 const s=data.settings;
 return <section className="glass mt-8 p-5 sm:p-7">
  <div className="flex flex-wrap items-start justify-between gap-4"><div><h2 className="flex items-center gap-2 text-xl font-extrabold"><Bot className="h-6 w-6 text-cyan-300"/>Automatic Marketing</h2>
  <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-400">No social media team needed. System roz ek post tayyar karke Facebook Page par schedule karega. Instagram configured ho to wahan bhi, warna skip. Groups manual copy hub se hi honge, auto spam nahi.</p></div>
  <button disabled={busy} onClick={()=>save({enabled:!s.enabled})} className={s.enabled?'btn-primary':'btn-ghost'}><Power className="h-5 w-5"/>{s.enabled?'Auto ON':'Auto OFF'}</button></div>
  {msg&&<p className="mt-4 rounded-2xl border border-cyan-300/20 bg-cyan-400/10 p-3 text-sm text-cyan-100">{msg}</p>}
  <div className="mt-6 grid gap-4 md:grid-cols-3">
   <div><label className="label">Daily posting time (Pakistan)</label><input type="time" value={s.posting_time} onChange={e=>save({posting_time:e.target.value})} className="input [color-scheme:dark]"/></div>
   <div><label className="label">Platform</label><select value={s.platform} onChange={e=>save({platform:e.target.value})} className="input"><option value="both">Facebook + Instagram if configured</option><option value="facebook">Facebook Page only</option></select></div>
   <div className="flex items-end"><button disabled={busy||!s.enabled} onClick={run} className="btn-ghost w-full"><Play className="h-5 w-5"/>Generate Next 7 Days</button></div>
  </div>
  <p className="mt-3 text-xs text-slate-500">Instagram: {data.instagram_configured?'configured':'skipped (META_IG_USER_ID=0)'} · Timezone: Asia/Karachi</p>
  <div className="mt-6 grid gap-6 xl:grid-cols-2">
   <div><h3 className="flex items-center gap-2 font-bold"><CalendarDays className="h-5 w-5 text-cyan-300"/>Weekly Content Calendar</h3>
   <div className="mt-3 space-y-2">{data.calendar.map(x=><div key={x.day} className="rounded-xl bg-white/5 p-3 text-sm"><b className="text-cyan-200">{x.day}</b><span className="text-slate-400"> — {x.topic}</span></div>)}</div></div>
   <div><h3 className="font-bold">Upcoming Auto Posts</h3><div className="mt-3 space-y-2">
   {data.upcoming.length?data.upcoming.map(x=><div key={x.id} className="rounded-xl bg-white/5 p-3 text-sm"><b>{new Date(x.scheduled_at).toLocaleString()}</b> · {x.status}<p className="mt-1 line-clamp-2 text-slate-400">{x.topic}</p>{x.error_log&&<p className="mt-1 text-red-300">{x.error_log}</p>}</div>):<p className="text-sm text-slate-500">Abhi queue khaali hai. Auto ON karke Generate dabao.</p>}
   </div><h3 className="mt-6 font-bold">Logs</h3><div className="mt-3 max-h-56 space-y-2 overflow-auto">{data.logs.map(x=><p key={x.id} className="rounded-xl bg-white/5 p-3 text-xs leading-5 text-slate-400"><b className={x.level==='warning'?'text-amber-300':'text-cyan-200'}>{x.level}</b> · {new Date(x.created_at).toLocaleString()}<br/>{x.message}</p>)}</div></div>
  </div>
 </section>;
}
