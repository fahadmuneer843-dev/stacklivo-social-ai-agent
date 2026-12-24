'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState } from 'react';
import { LayoutDashboard, ListOrdered, Users, Sparkles, LogOut, Menu, X } from 'lucide-react';

const links = [
  { href: '/', label: 'Overview & Create', icon: LayoutDashboard },
  { href: '/queue', label: 'Content Queue', icon: ListOrdered },
  { href: '/groups', label: 'Groups Hub', icon: Users },
];
export default function Sidebar() {
  const pathname = usePathname(); const router = useRouter(); const [open, setOpen] = useState(false);
  if (pathname === '/login') return null;
  async function logout() { await fetch('/api/auth/logout', { method: 'POST' }); router.push('/login'); router.refresh(); }
  const content = (<>
    <div className="flex items-center gap-3 px-2">
      <div className="grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br from-cyan-400 to-blue-600 shadow-glow"><Sparkles className="h-5 w-5 text-white" /></div>
      <div><p className="font-extrabold leading-tight">Stacklivo</p><p className="text-xs text-cyan-300">Social AI Agent</p></div>
    </div>
    <nav className="mt-10 space-y-2">
      {links.map(({ href, label, icon: Icon }) => (
        <Link key={href} href={href} onClick={() => setOpen(false)} className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition ${pathname === href ? 'bg-gradient-to-r from-cyan-400/20 to-blue-600/20 text-cyan-200 border border-cyan-300/20' : 'text-slate-400 hover:bg-white/5 hover:text-white'}`}>
          <Icon className="h-5 w-5" />{label}
        </Link>))}
    </nav>
    <div className="mt-auto rounded-2xl border border-white/10 bg-white/5 p-4 text-xs leading-5 text-slate-400">
      <p className="font-bold text-white">Stacklivo Solution</p><p>Multan, Pakistan</p><p>Founder: Fahad Muneer</p>
    </div>
    <button onClick={logout} className="mt-4 flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-slate-400 hover:bg-white/5 hover:text-white"><LogOut className="h-5 w-5" />Logout</button>
  </>);
  return (<>
    <button onClick={() => setOpen(true)} className="fixed left-4 top-4 z-50 rounded-xl border border-white/10 bg-[#0B1220]/90 p-2.5 lg:hidden"><Menu className="h-5 w-5" /></button>
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-72 flex-col border-r border-white/10 bg-[#0B1220]/80 p-5 backdrop-blur-xl lg:flex">{content}</aside>
    {open && <div className="fixed inset-0 z-50 bg-black/70 lg:hidden" onClick={() => setOpen(false)}>
      <aside className="flex h-full w-72 flex-col bg-[#0B1220] p-5" onClick={e => e.stopPropagation()}>
        <button onClick={() => setOpen(false)} className="mb-4 self-end rounded-lg bg-white/5 p-2"><X className="h-5 w-5" /></button>{content}
      </aside></div>}
  </>);
}
