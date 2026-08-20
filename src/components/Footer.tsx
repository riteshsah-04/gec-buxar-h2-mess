import { Mail, MapPin } from 'lucide-react';
import CollegeLogo from '@/components/CollegeLogo';

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-6xl px-4 py-8">
        <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
          <div className="flex items-center gap-2.5">
            <CollegeLogo size="sm" />
            <div className="leading-tight">
              <div className="text-sm font-bold text-slate-800">GEC Buxar — Hostel H2</div>
              <div className="text-xs text-slate-500">Mess Feedback System</div>
            </div>
          </div>
          <div className="flex flex-col items-center gap-1 text-xs text-slate-500 sm:items-end">
            <div className="flex items-center gap-1.5">
              <MapPin size={13} />
              Government Engineering College, Buxar
            </div>
            <div className="flex items-center gap-1.5">
              <Mail size={13} />
              h2mess@gecbuxar.ac.in
            </div>
          </div>
        </div>
        <div className="mt-6 border-t border-slate-100 pt-4 text-center text-xs text-slate-400">
          © {new Date().getFullYear()} GEC Buxar · Hostel H2 Mess Committee. Built for students, by students.
        </div>
        <div className="mt-3 text-center text-xs font-medium text-slate-500">
          Website built by <span className="font-bold text-blue-700">Sourabh Sharma</span> and <span className="font-bold text-blue-700">Ritesh Kumar Sah</span>
        </div>
      </div>
    </footer>
  );
}
