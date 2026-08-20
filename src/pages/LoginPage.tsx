import { useState } from 'react';
import { GraduationCap, ShieldCheck, Loader2, AlertCircle, UtensilsCrossed, Star, Mail } from 'lucide-react';
import { useAuth } from '@/lib/auth';
import CollegeLogo from '@/components/CollegeLogo';

export default function LoginPage() {
  const { signInStudent, signInAdmin } = useAuth();
  const [tab, setTab] = useState<'student' | 'admin'>('student');

  // student fields
  const [roomNumber, setRoomNumber] = useState('');
  const [name, setName] = useState('');

  // admin fields
  const [username, setUsername] = useState('');
  const [adminPw, setAdminPw] = useState('');

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleStudent(e: React.FormEvent) {
    e.preventDefault();
    if (!roomNumber.trim() || !name.trim()) {
      setError('Please fill in all fields.');
      return;
    }
    setBusy(true);
    setError(null);
    const { error } = await signInStudent(roomNumber.trim(), name.trim());
    setBusy(false);
    if (error) setError(error);
  }

  async function handleAdmin(e: React.FormEvent) {
    e.preventDefault();
    if (!username.trim() || !adminPw.trim()) {
      setError('Enter username and password.');
      return;
    }
    setBusy(true);
    setError(null);
    const { error } = await signInAdmin(username.trim(), adminPw);
    setBusy(false);
    if (error) setError(error);
  }

  return (
    <div
      className="relative min-h-[calc(100vh-4rem)] overflow-hidden bg-[#0a2540] bg-cover bg-center bg-no-repeat"
      style={{ backgroundImage: "url('/assets/ChatGPT_Image_Aug_20,_2026,_09_22_12_PM.png')" }}
    >
      <div className="pointer-events-none absolute inset-0 bg-[#061c33]/65" />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[#061c33]/60 via-[#0a2540]/25 to-[#0a2540]/65" />

      <div className="relative mx-auto grid min-h-[calc(100vh-4rem)] max-w-6xl items-center gap-8 px-4 py-8 sm:gap-10 sm:py-10 lg:grid-cols-2">
        {/* Left — branding / hero */}
        <div className="hidden text-white lg:flex lg:flex-col lg:justify-center animate-fade-up">
          <CollegeLogo size="lg" light floating />
          <div className="mt-6 mb-3 inline-flex w-fit items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-blue-100 backdrop-blur">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            Official college portal
          </div>
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-blue-100/90">
            Government Engineering College, Buxar
          </p>
          <h1 className="mt-3 text-4xl font-bold leading-tight tracking-tight">
            H2 Mess<br />
            <span className="bg-gradient-to-r from-amber-300 to-amber-500 bg-clip-text text-transparent">Feedback</span> System
          </h1>
          <p className="mt-4 max-w-md text-blue-100/80">
            Rate your daily mess meals, flag urgent issues, and help the mess committee
            improve food quality — one honest review at a time.
          </p>

          <div className="mt-8 space-y-3">
            {[
              { icon: UtensilsCrossed, text: 'Daily meal-wise menu for all 7 days' },
              { icon: Star, text: 'Rate taste, quantity, hygiene & timing' },
              { icon: ShieldCheck, text: 'Anonymous to peers, accountable to admin' },
            ].map((f) => {
              const Icon = f.icon;
              return (
                <div key={f.text} className="flex items-center gap-3 text-sm text-blue-100/90">
                  <div className="grid h-9 w-9 place-items-center rounded-lg bg-white/10 backdrop-blur">
                    <Icon size={16} />
                  </div>
                  {f.text}
                </div>
              );
            })}
          </div>
        </div>

        {/* Right — auth card */}
        <div className="animate-fade-up">
          <div className="card-3d mx-auto max-w-md p-7 sm:p-8">
            <div className="mb-6 flex items-center gap-3 lg:hidden">
              <CollegeLogo size="md" />
              <div className="min-w-0">
                <div className="text-[11px] font-semibold uppercase tracking-wide text-blue-700">Government Engineering College, Buxar</div>
                <div className="mt-0.5 text-base font-bold text-slate-800">H2 Mess Feedback System</div>
              </div>
            </div>

            {/* Tabs */}
            <div className="mb-6 grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1">
              <button
                onClick={() => { setTab('student'); setError(null); }}
                className={`flex items-center justify-center gap-2 rounded-lg py-2.5 text-sm font-semibold transition-all ${
                  tab === 'student' ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                <GraduationCap size={16} />
                Student
              </button>
              <button
                onClick={() => { setTab('admin'); setError(null); }}
                className={`flex items-center justify-center gap-2 rounded-lg py-2.5 text-sm font-semibold transition-all ${
                  tab === 'admin' ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                <ShieldCheck size={16} />
                Admin
              </button>
            </div>

            {error && (
              <div className="mb-4 flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2.5 text-sm text-rose-700">
                <AlertCircle size={16} className="mt-0.5 shrink-0" />
                {error}
              </div>
            )}

            {tab === 'student' ? (
              <form onSubmit={handleStudent} className="space-y-4">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">Your Name</label>
                  <input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Aman Kumar"
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100"
                  />
                  <p className="mt-1 text-xs text-slate-400">Only the mess admin can see your name — never other students.</p>
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">Room Number</label>
                  <input
                    value={roomNumber}
                    onChange={(e) => setRoomNumber(e.target.value)}
                    placeholder="e.g. 204"
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100"
                  />
                </div>
                <button
                  type="submit"
                  disabled={busy}
                  className="btn-3d btn-primary flex w-full items-center justify-center gap-2 py-2.5 text-sm disabled:opacity-60"
                >
                  {busy ? <Loader2 size={16} className="animate-spin" /> : <GraduationCap size={16} />}
                  {busy ? 'Signing in…' : 'Sign in / Register'}
                </button>
                <p className="text-center text-xs text-slate-400">
                  First time? An account is created automatically with your room number.
                </p>
              </form>
            ) : (
              <form onSubmit={handleAdmin} className="space-y-4">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">Username</label>
                  <input
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="e.g. manager"
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">Password</label>
                  <input
                    type="password"
                    value={adminPw}
                    onChange={(e) => setAdminPw(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100"
                  />
                </div>
                <button
                  type="submit"
                  disabled={busy}
                  className="btn-3d btn-primary flex w-full items-center justify-center gap-2 py-2.5 text-sm disabled:opacity-60"
                >
                  {busy ? <Loader2 size={16} className="animate-spin" /> : <ShieldCheck size={16} />}
                  {busy ? 'Verifying…' : 'Sign in to Dashboard'}
                </button>
              </form>
            )}
            <div className="mt-6 border-t border-slate-100 pt-4 text-center">
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-400">Government Engineering College, Buxar</p>
              <a
                href="mailto:gecbuxar1@gmail.com"
                className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-blue-700 transition-colors hover:text-blue-900"
              >
                <Mail size={13} />
                gecbuxar1@gmail.com
              </a>
              <p className="mt-1 text-[10px] text-slate-400">H2 Mess Feedback System</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
