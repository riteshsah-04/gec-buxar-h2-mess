import { useEffect, useState } from 'react';
import {
  Loader2, AlertTriangle, MessageSquare, Send, TrendingUp, Users, AlertCircle,
  Star, Coffee, Sun, Cookie, Moon, Filter, X,
} from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { MEALS } from '@/lib/menu';
import StarRating from '@/components/StarRating';
import type { AdminInfo, AnalyticsResponse, Review } from '@/lib/types';

const fnBase = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/admin-api`;
const fnHeaders = () => ({
  'Content-Type': 'application/json',
  Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
});

const mealLabel = (key: string) => MEALS.find((m) => m.key === key)?.label ?? key;
const mealIcon: Record<string, typeof Coffee> = {
  breakfast: Coffee, lunch: Sun, snack: Cookie, dinner: Moon,
};

function MiniBar({ label, value, max = 5, color = 'blue' }: { label: string; value: number; max?: number; color?: string }) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100));
  const colors: Record<string, string> = {
    blue: 'from-blue-500 to-blue-700',
    amber: 'from-amber-400 to-amber-600',
    emerald: 'from-emerald-400 to-emerald-600',
    rose: 'from-rose-400 to-rose-600',
  };
  return (
    <div className="flex items-center gap-3">
      <div className="w-20 shrink-0 text-xs font-medium text-slate-500">{label}</div>
      <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-slate-100">
        <div
          className={`h-full rounded-full bg-gradient-to-r ${colors[color] ?? colors.blue} transition-all duration-700`}
          style={{ width: `${pct}%` }}
        />
      </div>
      <div className="w-10 shrink-0 text-right text-sm font-bold text-slate-700">{value.toFixed(1)}</div>
    </div>
  );
}

export default function DashboardPage() {
  const { admin } = useAuth() as { admin: AdminInfo | null };
  const [analytics, setAnalytics] = useState<AnalyticsResponse | null>(null);
  const [reviews, setReviews] = useState<Review[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [replyBody, setReplyBody] = useState('');
  const [filterMeal, setFilterMeal] = useState<string>('all');
  const [filterUrgent, setFilterUrgent] = useState(false);
  const [filterMinRating, setFilterMinRating] = useState(0);

  async function loadAll() {
    setLoading(true);
    setError(null);
    try {
      const [aRes, rRes] = await Promise.all([
        fetch(`${fnBase}?action=analytics`, { headers: fnHeaders() }),
        fetch(`${fnBase}?action=all-reviews`, { headers: fnHeaders() }),
      ]);
      const aJson = await aRes.json();
      const rJson = await rRes.json();
      if (!aRes.ok) throw new Error(aJson.error ?? 'analytics failed');
      if (!rRes.ok) throw new Error(rJson.error ?? 'reviews failed');
      setAnalytics(aJson as AnalyticsResponse);
      setReviews(rJson.reviews as Review[]);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadAll(); }, []);

  async function postReply(reviewId: string) {
    if (!replyBody.trim() || !admin) return;
    const res = await fetch(`${fnBase}?action=reply`, {
      method: 'POST',
      headers: fnHeaders(),
      body: JSON.stringify({ review_id: reviewId, body: replyBody.trim(), admin_id: admin.id }),
    });
    const data = await res.json();
    if (!res.ok) { setError(data.error ?? 'Reply failed'); return; }
    setReplyingTo(null);
    setReplyBody('');
    loadAll();
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24 text-slate-400">
        <Loader2 size={26} className="animate-spin" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-8">
        <div className="card-3d flex items-start gap-2 p-5 text-sm text-rose-700">
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          <div>{error}</div>
        </div>
      </div>
    );
  }

  const t = analytics?.totals;
  const urgentReviews = (reviews ?? []).filter((r) => r.is_urgent);
  const filtered = (reviews ?? []).filter((r) => {
    if (filterUrgent && !r.is_urgent) return false;
    if (filterMeal !== 'all' && r.meal !== filterMeal) return false;
    const avg = (r.taste + r.quantity + r.hygiene + r.timing) / 4;
    if (filterMinRating > 0 && avg > filterMinRating) return false;
    return true;
  });

  const sortedDates = analytics ? Object.keys(analytics.daily).sort() : [];
  const dayOrder = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
  const sortedDays = analytics ? dayOrder.filter((d) => analytics.byDay[d]) : [];

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="animate-fade-up mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Mess Dashboard</h1>
          <p className="mt-1 text-sm text-slate-500">
            Signed in as <span className="font-semibold capitalize">{admin?.role}</span> ({admin?.username})
          </p>
        </div>
        <button onClick={loadAll} className="btn-3d bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-200">
          Refresh
        </button>
      </div>

      {/* Stat widgets */}
      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="glass animate-fade-up rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">Total Reviews</div>
            <div className="grid h-9 w-9 place-items-center rounded-lg bg-blue-100 text-blue-700"><Users size={16} /></div>
          </div>
          <div className="mt-2 text-3xl font-bold text-slate-800">{t?.count ?? 0}</div>
        </div>
        <div className="glass animate-fade-up rounded-2xl p-5" style={{ animationDelay: '60ms' }}>
          <div className="flex items-center justify-between">
            <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">Urgent Flags</div>
            <div className="grid h-9 w-9 place-items-center rounded-lg bg-rose-100 text-rose-700"><AlertTriangle size={16} /></div>
          </div>
          <div className="mt-2 text-3xl font-bold text-rose-600">{t?.urgentCount ?? 0}</div>
        </div>
        <div className="glass animate-fade-up rounded-2xl p-5" style={{ animationDelay: '120ms' }}>
          <div className="flex items-center justify-between">
            <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">Avg Taste</div>
            <div className="grid h-9 w-9 place-items-center rounded-lg bg-amber-100 text-amber-700"><Star size={16} /></div>
          </div>
          <div className="mt-2 text-3xl font-bold text-slate-800">{t?.taste.toFixed(1) ?? '0.0'}</div>
        </div>
        <div className="glass animate-fade-up rounded-2xl p-5" style={{ animationDelay: '180ms' }}>
          <div className="flex items-center justify-between">
            <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">Avg Hygiene</div>
            <div className="grid h-9 w-9 place-items-center rounded-lg bg-emerald-100 text-emerald-700"><TrendingUp size={16} /></div>
          </div>
          <div className="mt-2 text-3xl font-bold text-slate-800">{t?.hygiene.toFixed(1) ?? '0.0'}</div>
        </div>
      </div>

      {/* Urgent section */}
      {urgentReviews.length > 0 && (
        <section className="mb-8 animate-fade-up">
          <h2 className="mb-3 flex items-center gap-2 text-lg font-bold text-rose-700">
            <AlertTriangle size={18} />
            Urgent Complaints ({urgentReviews.length})
          </h2>
          <div className="space-y-3">
            {urgentReviews.map((r) => {
              const Icon = mealIcon[r.meal] ?? Coffee;
              return (
                <div key={r.id} className="card-3d border-l-4 border-l-rose-500 p-4">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Icon size={16} className="text-slate-500" />
                      <span className="text-sm font-semibold text-slate-700">{mealLabel(r.meal)}</span>
                      <span className="text-xs text-slate-400">{r.day_of_week}, {r.meal_date}</span>
                    </div>
                    <span className="text-xs font-medium text-slate-400">by {r.student_name}</span>
                  </div>
                  {r.comment && <p className="mt-2 text-sm italic text-slate-600">"{r.comment}"</p>}
                  <div className="mt-2 flex gap-3 text-xs text-slate-500">
                    <span>Taste {r.taste}</span><span>Qty {r.quantity}</span><span>Hyg {r.hygiene}</span><span>Tim {r.timing}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Analytics charts */}
      <div className="mb-8 grid gap-5 lg:grid-cols-2">
        <div className="card-3d animate-fade-up p-5">
          <h3 className="mb-4 flex items-center gap-2 text-sm font-bold text-slate-700">
            <Coffee size={15} className="text-blue-600" /> Averages by Meal
          </h3>
          <div className="space-y-3">
            {MEALS.map((m) => {
              const d = analytics?.byMeal[m.key];
              return (
                <div key={m.key}>
                  <div className="mb-1 text-xs font-semibold text-slate-600">{m.label} <span className="text-slate-400">({d?.count ?? 0})</span></div>
                  <MiniBar label="Taste" value={d?.taste ?? 0} color="amber" />
                  <MiniBar label="Qty" value={d?.quantity ?? 0} color="blue" />
                  <MiniBar label="Hyg" value={d?.hygiene ?? 0} color="emerald" />
                  <MiniBar label="Tim" value={d?.timing ?? 0} color="blue" />
                </div>
              );
            })}
            {(!analytics || Object.keys(analytics.byMeal).length === 0) && (
              <p className="text-sm text-slate-400">No data yet.</p>
            )}
          </div>
        </div>

        <div className="card-3d animate-fade-up p-5" style={{ animationDelay: '60ms' }}>
          <h3 className="mb-4 flex items-center gap-2 text-sm font-bold text-slate-700">
            <TrendingUp size={15} className="text-blue-600" /> Overall Average by Day
          </h3>
          <div className="space-y-3">
            {sortedDays.map((d) => {
              const dd = analytics!.byDay[d];
              const overall = (dd.taste + dd.quantity + dd.hygiene + dd.timing) / 4;
              return <MiniBar key={d} label={d.slice(0, 3)} value={overall} color="blue" />;
            })}
            {sortedDays.length === 0 && <p className="text-sm text-slate-400">No data yet.</p>}
          </div>

          <h3 className="mb-3 mt-6 flex items-center gap-2 text-sm font-bold text-slate-700">
            <TrendingUp size={15} className="text-blue-600" /> Daily Trend (overall avg)
          </h3>
          <div className="flex items-end gap-1 h-24">
            {sortedDates.slice(-14).map((d) => {
              const dd = analytics!.daily[d];
              const overall = (dd.taste + dd.quantity + dd.hygiene + dd.timing) / 4;
              const h = (overall / 5) * 100;
              return (
                <div key={d} className="flex-1 group relative flex flex-col items-center justify-end" title={`${d}: ${overall.toFixed(1)}`}>
                  <div
                    className="w-full rounded-t bg-gradient-to-t from-blue-600 to-blue-400 transition-all duration-500 group-hover:from-blue-700 group-hover:to-blue-500"
                    style={{ height: `${Math.max(h, 4)}%` }}
                  />
                </div>
              );
            })}
            {sortedDates.length === 0 && <p className="text-sm text-slate-400">No data yet.</p>}
          </div>
        </div>
      </div>

      {/* Filters */}
      <section className="mb-4 animate-fade-up">
        <h2 className="mb-3 flex items-center gap-2 text-lg font-bold text-slate-800">
          <Filter size={18} className="text-blue-600" />
          All Reviews
        </h2>
        <div className="card-3d mb-4 flex flex-wrap items-center gap-3 p-3">
          <select value={filterMeal} onChange={(e) => setFilterMeal(e.target.value)} className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-blue-500">
            <option value="all">All meals</option>
            {MEALS.map((m) => <option key={m.key} value={m.key}>{m.label}</option>)}
          </select>
          <button
            onClick={() => setFilterUrgent((v) => !v)}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition ${filterUrgent ? 'bg-rose-100 text-rose-700' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
          >
            <AlertTriangle size={14} /> Urgent only
          </button>
          <div className="flex items-center gap-1.5 text-sm text-slate-600">
            <span className="font-medium">Max avg rating:</span>
            <select value={filterMinRating} onChange={(e) => setFilterMinRating(Number(e.target.value))} className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-2 text-sm outline-none focus:border-blue-500">
              <option value={0}>Any</option>
              <option value={1}>≤ 1</option>
              <option value={2}>≤ 2</option>
              <option value={3}>≤ 3</option>
              <option value={4}>≤ 4</option>
            </select>
          </div>
          {(filterMeal !== 'all' || filterUrgent || filterMinRating > 0) && (
            <button onClick={() => { setFilterMeal('all'); setFilterUrgent(false); setFilterMinRating(0); }} className="ml-auto flex items-center gap-1 text-xs text-slate-500 hover:text-slate-700">
              <X size={13} /> Clear
            </button>
          )}
        </div>
      </section>

      {/* Review list */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="card-3d p-8 text-center text-sm text-slate-400">No reviews match these filters.</div>
        ) : (
          filtered.map((r, idx) => {
            const Icon = mealIcon[r.meal] ?? Coffee;
            return (
              <div key={r.id} className={`card-3d animate-fade-up p-5 ${r.is_urgent ? 'ring-2 ring-rose-300' : ''}`} style={{ animationDelay: `${idx * 40}ms` }}>
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Icon size={16} className="text-slate-500" />
                    <span className="text-sm font-semibold text-slate-700">{mealLabel(r.meal)}</span>
                    <span className="text-xs text-slate-400">{r.day_of_week}, {r.meal_date}</span>
                    {r.is_urgent && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2 py-0.5 text-xs font-bold text-rose-700">
                        <AlertTriangle size={11} /> Urgent
                      </span>
                    )}
                  </div>
                  <span className="text-xs font-medium text-slate-400">{r.student_name}</span>
                </div>

                <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {(['taste', 'quantity', 'hygiene', 'timing'] as const).map((k) => (
                    <div key={k} className="rounded-lg bg-slate-50 px-3 py-1.5">
                      <div className="text-xs capitalize text-slate-500">{k}</div>
                      <StarRating value={r[k]} readOnly size={14} />
                    </div>
                  ))}
                </div>

                {r.comment && <p className="mt-3 text-sm italic text-slate-600">"{r.comment}"</p>}

                {/* existing replies */}
                {r.review_replies && r.review_replies.length > 0 && (
                  <div className="mt-3 space-y-2 border-t border-slate-100 pt-3">
                    {r.review_replies.map((rep) => (
                      <div key={rep.id} className="rounded-lg bg-blue-50 border border-blue-100 px-3 py-2">
                        <p className="text-sm text-slate-700">{rep.body}</p>
                        <p className="mt-0.5 text-xs text-slate-400">{new Date(rep.created_at).toLocaleString()}</p>
                      </div>
                    ))}
                  </div>
                )}

                {/* reply box */}
                {replyingTo === r.id ? (
                  <div className="mt-3 space-y-2">
                    <textarea
                      value={replyBody}
                      onChange={(e) => setReplyBody(e.target.value)}
                      rows={2}
                      placeholder="Write a reply to this student…"
                      className="w-full resize-none rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100"
                    />
                    <div className="flex gap-2">
                      <button onClick={() => postReply(r.id)} className="btn-3d btn-primary flex items-center gap-1.5 px-4 py-2 text-xs">
                        <Send size={13} /> Post
                      </button>
                      <button onClick={() => { setReplyingTo(null); setReplyBody(''); }} className="rounded-lg bg-slate-100 px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-200">
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    onClick={() => { setReplyingTo(r.id); setReplyBody(''); }}
                    className="mt-3 flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:text-blue-800"
                  >
                    <MessageSquare size={13} />
                    {r.review_replies && r.review_replies.length > 0 ? 'Reply again' : 'Reply to student'}
                  </button>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
