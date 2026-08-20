import { LogOut, Home, PenSquare, ClipboardList, LayoutDashboard, Menu, X } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '@/lib/auth';
import CollegeLogo from '@/components/CollegeLogo';

type Page = 'home' | 'submit' | 'my-reviews' | 'dashboard';

interface NavbarProps {
  current: Page;
  onNavigate: (page: Page) => void;
}

export default function Navbar({ current, onNavigate }: NavbarProps) {
  const { mode, admin, signOut } = useAuth();
  const [open, setOpen] = useState(false);

  const links: { key: Page; label: string; icon: typeof Home; show: boolean }[] = [
    { key: 'home', label: 'Menu', icon: Home, show: true },
    { key: 'submit', label: 'Submit Review', icon: PenSquare, show: mode === 'student' },
    { key: 'my-reviews', label: 'My Reviews', icon: ClipboardList, show: mode === 'student' },
    { key: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, show: mode === 'admin' },
  ];

  const visible = links.filter((l) => l.show);

  function go(page: Page) {
    onNavigate(page);
    setOpen(false);
  }

  return (
    <header className="sticky top-0 z-50 glass-dark text-white">
      <div className="mx-auto max-w-6xl px-4">
        <div className="flex h-16 items-center justify-between">
          <button onClick={() => go('home')} className="group flex items-center gap-2.5">
            <CollegeLogo size="sm" />
            <div className="text-left leading-tight">
              <div className="text-sm font-bold tracking-tight">GEC Buxar · H2 Mess</div>
              <div className="text-[10px] font-medium text-blue-200/80">Feedback System</div>
            </div>
          </button>

          <nav className="hidden md:flex items-center gap-1">
            {visible.map((l) => {
              const Icon = l.icon;
              const active = current === l.key;
              return (
                <button
                  key={l.key}
                  onClick={() => go(l.key)}
                  className={`flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium transition-all ${
                    active ? 'bg-white/15 text-white shadow-inner' : 'text-blue-100/80 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <Icon size={16} />
                  {l.label}
                </button>
              );
            })}
          </nav>

          <div className="hidden md:flex items-center gap-3">
            {mode && (
              <div className="text-right text-xs leading-tight">
                <div className="font-semibold text-white">
                  {mode === 'admin' ? admin?.username : 'Student'}
                </div>
                <div className="text-blue-200/70 capitalize">{mode === 'admin' ? admin?.role : 'Signed in'}</div>
              </div>
            )}
            {mode && (
              <button
                onClick={signOut}
                className="btn-3d flex items-center gap-1.5 bg-white/10 px-3 py-2 text-sm font-medium text-white hover:bg-white/20"
              >
                <LogOut size={15} />
                Sign out
              </button>
            )}
          </div>

          <button className="md:hidden text-white" onClick={() => setOpen((o) => !o)} aria-label="Menu">
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {open && (
        <div className="md:hidden border-t border-white/10 bg-[#0a2540]/95 px-4 py-3 space-y-1">
          {visible.map((l) => {
            const Icon = l.icon;
            const active = current === l.key;
            return (
              <button
                key={l.key}
                onClick={() => go(l.key)}
                className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium ${
                  active ? 'bg-white/15 text-white' : 'text-blue-100/80 hover:bg-white/10'
                }`}
              >
                <Icon size={18} />
                {l.label}
              </button>
            );
          })}
          {mode && (
            <button
              onClick={signOut}
              className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-rose-300 hover:bg-rose-500/10"
            >
              <LogOut size={18} />
              Sign out
            </button>
          )}
        </div>
      )}
    </header>
  );
}
