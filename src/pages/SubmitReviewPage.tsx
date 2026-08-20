import { useState } from 'react';
import { Loader2, AlertCircle, CheckCircle2, AlertTriangle, Send } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/lib/auth';
import { MEALS, DAYS, getTodayName, getMenuForDay } from '@/lib/menu';
import { cleanProfanity } from '@/lib/profanity';
import type { Meal } from '@/lib/types';
import StarRating from '@/components/StarRating';

export default function SubmitReviewPage() {
  const { student } = useAuth();
  const todayName = getTodayName();
  const [day, setDay] = useState(todayName);
  const [meal, setMeal] = useState<Meal>('breakfast');
  const [taste, setTaste] = useState(0);
  const [quantity, setQuantity] = useState(0);
  const [hygiene, setHygiene] = useState(0);
  const [timing, setTiming] = useState(0);
  const [comment, setComment] = useState('');
  const [urgent, setUrgent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const menu = getMenuForDay(day);
  const mealItem = menu ? (menu as unknown as Record<Meal, string>)[meal] : '';

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (taste === 0 || quantity === 0 || hygiene === 0 || timing === 0) {
      setError('Please rate all four categories.');
      return;
    }
    setBusy(true);
    setError(null);

    const today = new Date();
    // Use the selected day's date within the current week for meal_date
    const todayIdx = DAYS.indexOf(todayName as (typeof DAYS)[number]);
    const selIdx = DAYS.indexOf(day as (typeof DAYS)[number]);
    const diff = selIdx - todayIdx;
    const mealDate = new Date(today);
    mealDate.setDate(today.getDate() + diff);
    const dateStr = mealDate.toISOString().slice(0, 10);

    const { error: insertError } = await supabase.from('reviews').insert({
      meal_date: dateStr,
      day_of_week: day,
      meal,
      taste,
      quantity,
      hygiene,
      timing,
      comment: cleanProfanity(comment.trim()),
      is_urgent: urgent,
    });

    setBusy(false);
    if (insertError) {
      if (insertError.code === '23505') {
        setError('You have already reviewed this meal for that day. One review per meal per day.');
      } else {
        setError(insertError.message);
      }
      return;
    }
    setSuccess(true);
    setTaste(0); setQuantity(0); setHygiene(0); setTiming(0);
    setComment(''); setUrgent(false);
    setTimeout(() => setSuccess(false), 4000);
  }

  const ratings: { label: string; value: number; set: (v: number) => void }[] = [
    { label: 'Taste', value: taste, set: setTaste },
    { label: 'Quantity', value: quantity, set: setQuantity },
    { label: 'Hygiene', value: hygiene, set: setHygiene },
    { label: 'Timing', value: timing, set: setTiming },
  ];

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <div className="animate-fade-up mb-6">
        <h1 className="text-2xl font-bold text-slate-800">Submit a Mess Review</h1>
        <p className="mt-1 text-sm text-slate-500">
          Share your honest feedback — {student?.name ?? 'Student'} ({student?.hostel_id}). Your name is hidden from other students.
        </p>
      </div>

      {success && (
        <div className="mb-5 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700 animate-fade-up">
          <CheckCircle2 size={18} />
          Review submitted successfully. Thank you for your feedback!
        </div>
      )}
      {error && (
        <div className="mb-5 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          {error}
        </div>
      )}

      <form onSubmit={submit} className="card-3d animate-fade-up space-y-6 p-6">
        {/* Day + Meal selectors */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">Day</label>
            <select
              value={day}
              onChange={(e) => setDay(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100"
            >
              {DAYS.map((d) => (
                <option key={d} value={d}>{d}{d === todayName ? ' (Today)' : ''}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">Meal</label>
            <select
              value={meal}
              onChange={(e) => setMeal(e.target.value as Meal)}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100"
            >
              {MEALS.map((m) => (
                <option key={m.key} value={m.key}>{m.label} ({m.time})</option>
              ))}
            </select>
          </div>
        </div>

        {/* Selected meal preview */}
        {mealItem && (
          <div className="rounded-xl bg-blue-50/60 border border-blue-100 px-4 py-3">
            <div className="text-xs font-semibold uppercase tracking-wide text-blue-500">Menu item</div>
            <div className="mt-0.5 text-sm text-slate-700">{mealItem}</div>
          </div>
        )}

        {/* Ratings */}
        <div className="space-y-4">
          <h3 className="text-sm font-semibold text-slate-700">Ratings (1 = Poor, 5 = Excellent)</h3>
          <div className="grid gap-4 sm:grid-cols-2">
            {ratings.map((r) => (
              <div key={r.label} className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/50 px-4 py-3">
                <span className="text-sm font-medium text-slate-700">{r.label}</span>
                <StarRating value={r.value} onChange={r.set} size={26} />
              </div>
            ))}
          </div>
        </div>

        {/* Comment */}
        <div>
          <label className="mb-2 block text-sm font-semibold text-slate-700">Comment (optional)</label>
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            rows={4}
            maxLength={500}
            placeholder="Share details about the meal — what was good, what could improve…"
            className="w-full resize-none rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-3 text-sm outline-none transition focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100"
          />
          <div className="mt-1 text-right text-xs text-slate-400">{comment.length}/500</div>
        </div>

        {/* Urgent flag */}
        <button
          type="button"
          onClick={() => setUrgent((u) => !u)}
          className={`flex w-full items-center gap-3 rounded-xl border-2 px-4 py-3 text-left transition-all ${
            urgent
              ? 'border-rose-400 bg-rose-50 shadow-md shadow-rose-200/50'
              : 'border-slate-200 bg-white hover:border-rose-200'
          }`}
        >
          <div className={`grid h-9 w-9 shrink-0 place-items-center rounded-lg transition-all ${
            urgent ? 'bg-rose-500 text-white' : 'bg-slate-100 text-slate-400'
          }`}>
            <AlertTriangle size={18} />
          </div>
          <div className="flex-1">
            <div className={`text-sm font-semibold ${urgent ? 'text-rose-700' : 'text-slate-700'}`}>
              Mark as Urgent
            </div>
            <div className="text-xs text-slate-500">
              Food poisoning risk, insect found, spoiled food — flagged for immediate attention.
            </div>
          </div>
          <div className={`h-5 w-5 rounded-md border-2 transition-all ${
            urgent ? 'border-rose-500 bg-rose-500' : 'border-slate-300'
          }`}>
            {urgent && <CheckCircle2 size={16} className="text-white" />}
          </div>
        </button>

        <button
          type="submit"
          disabled={busy}
          className="btn-3d btn-primary flex w-full items-center justify-center gap-2 py-3 text-sm disabled:opacity-60"
        >
          {busy ? <Loader2 size={17} className="animate-spin" /> : <Send size={16} />}
          {busy ? 'Submitting…' : 'Submit Review'}
        </button>
      </form>
    </div>
  );
}
