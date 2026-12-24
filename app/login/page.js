'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Sparkles, Lock } from 'lucide-react';
export default function LoginPage() {
  const router = useRouter(); const [password, setPassword] = useState(''); const [error, setError] = useState(''); const [busy, setBusy] = useState(false);
  async function submit(e) { e.preventDefault(); setBusy(true); setError('');
    const res = await fetch('/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password }) });
    const data = await res.json().catch(() => ({})); setBusy(false);
    if (!res.ok) return setError(data.error || 'Login failed.');
    router.push('/'); router.refresh();
  }
  return <div className="mx-auto mt-16 max-w-md lg:-ml-0">
    <form onSubmit={submit} className="glass p-8 shadow-glow">
      <div className="grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-cyan-400 to-blue-600"><Sparkles className="h-6 w-6" /></div>
      <h1 className="mt-5 text-3xl font-extrabold">Stacklivo Social AI</h1>
      <p className="mt-2 text-sm text-slate-400">Admin access only. Enter your admin password.</p>
      <label className="label mt-7">Admin Password</label>
      <input type="password" required value={password} onChange={e => setPassword(e.target.value)} className="input" placeholder="Enter password" />
      {error && <p className="mt-3 rounded-xl bg-red-500/10 p-3 text-sm text-red-300">{error}</p>}
      <button disabled={busy} className="btn-primary mt-6 w-full"><Lock className="h-4 w-4" />{busy ? 'Checking...' : 'Login'}</button>
    </form></div>;
}
