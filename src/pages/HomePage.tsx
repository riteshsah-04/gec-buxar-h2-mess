import { useState } from 'react';
import { Coffee, Sun, Cookie, Moon, CalendarDays, AlertTriangle, TrendingUp } from 'lucide-react';
import { WEEKLY_MENU, MEALS, DAYS, getTodayName } from '@/lib/menu';
import type { Meal } from '@/lib/types';
import { useAuth } from '@/lib/auth';
import CollegeLogo from '@/components/CollegeLogo';

const mealIcons: Record<Meal, typeof Coffee> = {
  breakfast: Coffee,
  lunch: Sun,
  snack: Cookie,
  dinner: Moon,
};

interface HomePageProps {
  onReview: () => void;
}

export default function HomePage({ onReview }: HomePageProps) {
  const today = getTodayName();
  const [selectedDay, setSelectedDay] = useState<string>(today);
  const { mode } = useAuth();
  const menu = WEEKLY_MENU.find((d) => d.day === selectedDay)!;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      {/* Hero */}
      <section className="animate-fade-up mb-8 overflow-hidden rounded-2xl bg-gradient-to-br from-[#0a2540] via-[#103056] to-[#14365e] p-6 text-white shadow-xl sm:p-8">
        <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-amber-400/20 blur-2xl" />
          <div className="pointer-events-none absolute -bottom-12 right-24 h-32 w-32 rounded-full bg-blue-400/20 blur-2xl" />
          <div className="relative flex-1">
            <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-blue-100 backdrop-blur">
              <CalendarDays size={13} />
              Today is {today}
            </div>
            <h1 className="text-2xl font-bold leading-tight sm:text-3xl">
              This Week's Mess Menu
            </h1>
            <p className="mt-2 max-w-lg text-sm text-blue-100/80">
              Browse the full weekly schedule below. Had a meal? Share your honest feedback to
              help the mess committee keep quality high.
            </p>
            {mode === 'student' && (
              <button
                onClick={onReview}
                className="btn-3d btn-accent mt-5 inline-flex items-center gap-2 px-5 py-2.5 text-sm"
              >
                <AlertTriangle size={16} />
                Review today's meal
              </button>
            )}
            {mode !== 'student' && (
              <div className="mt-5 inline-flex items-center gap-2 rounded-lg bg-white/10 px-4 py-2.5 text-sm text-blue-100 backdrop-blur">
                <TrendingUp size={16} />
                Sign in as a student to submit reviews
              </div>
            )}
          </div>
          <div className="relative hidden shrink-0 sm:block">
            <CollegeLogo size="lg" light floating />
          </div>
        </div>
      </section>

      {/* Day selector */}
      <div className="mb-6 flex flex-wrap gap-2">
        {DAYS.map((day) => {
          const active = day === selectedDay;
          const isToday = day === today;
          return (
            <button
              key={day}
              onClick={() => setSelectedDay(day)}
              className={`relative rounded-xl px-4 py-2.5 text-sm font-semibold transition-all ${
                active
                  ? 'bg-gradient-to-br from-blue-600 to-blue-800 text-white shadow-lg shadow-blue-600/25'
                  : 'bg-white text-slate-600 hover:bg-slate-50 card-3d'
              }`}
            >
              {day.slice(0, 3)}
              {isToday && (
                <span className={`absolute -top-1.5 -right-1.5 h-3 w-3 rounded-full ring-2 ring-white ${active ? 'bg-amber-300' : 'bg-amber-500'}`} />
              )}
            </button>
          );
        })}
      </div>

      {/* Meal cards */}
      <div className="grid gap-5 sm:grid-cols-2">
        {MEALS.map((meal, idx) => {
          const Icon = mealIcons[meal.key];
          const items = (menu as unknown as Record<Meal, string>)[meal.key];
          return (
            <div
              key={meal.key}
              className="card-3d animate-fade-up p-5"
              style={{ animationDelay: `${idx * 60}ms` }}
            >
              <div className="mb-3 flex items-center gap-3">
                <div className="grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br from-blue-500/10 to-blue-600/20 text-blue-700">
                  <Icon size={20} />
                </div>
                <div>
                  <h3 className="font-bold text-slate-800">{meal.label}</h3>
                  <p className="text-xs font-medium text-slate-400">{meal.time}</p>
                </div>
              </div>
              <p className="text-sm leading-relaxed text-slate-700">{items}</p>
            </div>
          );
        })}
      </div>

      {/* Full week table (mobile-friendly stacked) */}
      <section className="mt-10">
        <h2 className="mb-4 flex items-center gap-2 text-lg font-bold text-slate-800">
          <CalendarDays size={18} className="text-blue-600" />
          Full Week at a Glance
        </h2>
        <div className="card-3d overflow-hidden">
          {/* Desktop table */}
          <div className="hidden overflow-x-auto lg:block">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                  <th className="px-4 py-3">Day</th>
                  {MEALS.map((m) => (
                    <th key={m.key} className="px-4 py-3">{m.label}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {WEEKLY_MENU.map((d) => (
                  <tr key={d.day} className={`transition hover:bg-blue-50/40 ${d.day === today ? 'bg-amber-50/50' : ''}`}>
                    <td className="px-4 py-3 font-semibold text-slate-700">
                      {d.day}
                      {d.day === today && <span className="ml-2 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-700">TODAY</span>}
                    </td>
                    <td className="px-4 py-3 text-slate-600">{d.breakfast}</td>
                    <td className="px-4 py-3 text-slate-600">{d.lunch}</td>
                    <td className="px-4 py-3 text-slate-600">{d.snack}</td>
                    <td className="px-4 py-3 text-slate-600">{d.dinner}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {/* Mobile stacked */}
          <div className="lg:hidden divide-y divide-slate-100">
            {WEEKLY_MENU.map((d) => (
              <div key={d.day} className={`p-4 ${d.day === today ? 'bg-amber-50/40' : ''}`}>
                <div className="mb-2 flex items-center gap-2">
                  <span className="font-bold text-slate-800">{d.day}</span>
                  {d.day === today && <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-700">TODAY</span>}
                </div>
                <dl className="space-y-1.5 text-xs">
                  {MEALS.map((m) => (
                    <div key={m.key} className="flex gap-2">
                      <dt className="w-20 shrink-0 font-semibold text-slate-500">{m.label}</dt>
                      <dd className="text-slate-700">{(d as unknown as Record<Meal, string>)[m.key]}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
