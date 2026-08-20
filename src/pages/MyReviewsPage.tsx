import { useEffect, useState } from 'react';
import { Loader2, ClipboardList, MessageSquare, AlertTriangle, Star, Calendar } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { MEALS } from '@/lib/menu';
import type { Review } from '@/lib/types';
import StarRating from '@/components/StarRating';

const mealLabel = (key: string) => MEALS.find((m) => m.key === key)?.label ?? key;

export default function MyReviewsPage() {
  const [reviews, setReviews] = useState<Review[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      const { data, error } = await supabase
        .from('reviews')
        .select(
          'id, meal_date, day_of_week, meal, taste, quantity, hygiene, timing, comment, is_urgent, created_at, review_replies(id, body, created_at)',
        )
        .order('created_at', { ascending: false });
      if (error) {
        setError(error.message);
        setReviews([]);
      } else {
        setReviews((data ?? []) as unknown as Review[]);
      }
    })();
  }, []);

  if (reviews === null) {
    return (
      <div className="mx-auto flex max-w-3xl items-center justify-center py-24 text-slate-400">
        <Loader2 size={24} className="animate-spin" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <div className="animate-fade-up mb-6">
        <h1 className="flex items-center gap-2 text-2xl font-bold text-slate-800">
          <ClipboardList size={24} className="text-blue-600" />
          My Reviews
        </h1>
        <p className="mt-1 text-sm text-slate-500">All your submitted feedback and manager replies.</p>
      </div>

      {error && (
        <div className="mb-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      {reviews.length === 0 ? (
        <div className="card-3d p-10 text-center">
          <div className="mx-auto mb-3 grid h-14 w-14 place-items-center rounded-2xl bg-slate-100 text-slate-400">
            <ClipboardList size={26} />
          </div>
          <h3 className="font-semibold text-slate-700">No reviews yet</h3>
          <p className="mt-1 text-sm text-slate-500">Submit your first review from the menu page.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {reviews.map((r, idx) => (
            <div
              key={r.id}
              className={`card-3d animate-fade-up overflow-hidden p-5 ${r.is_urgent ? 'ring-2 ring-rose-300' : ''}`}
              style={{ animationDelay: `${idx * 50}ms` }}
            >
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <div className="rounded-lg bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700">
                    {mealLabel(r.meal)}
                  </div>
                  <div className="flex items-center gap-1 text-xs text-slate-500">
                    <Calendar size={12} />
                    {r.day_of_week}, {r.meal_date}
                  </div>
                </div>
                {r.is_urgent && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2.5 py-1 text-xs font-bold text-rose-700">
                    <AlertTriangle size={12} />
                    Urgent
                  </span>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {(['taste', 'quantity', 'hygiene', 'timing'] as const).map((k) => (
                  <div key={k} className="rounded-lg bg-slate-50 px-3 py-2">
                    <div className="mb-1 text-xs font-medium capitalize text-slate-500">{k}</div>
                    <StarRating value={r[k]} readOnly size={16} />
                  </div>
                ))}
              </div>

              {r.comment && (
                <p className="mt-3 rounded-lg bg-slate-50 px-3.5 py-2.5 text-sm italic text-slate-600">
                  "{r.comment}"
                </p>
              )}

              {r.review_replies && r.review_replies.length > 0 && (
                <div className="mt-4 space-y-2 border-t border-slate-100 pt-3">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
                    <MessageSquare size={13} />
                    Mess Manager Replies
                  </div>
                  {r.review_replies.map((rep) => (
                    <div key={rep.id} className="rounded-lg bg-gradient-to-br from-blue-50 to-blue-50/40 border border-blue-100 px-3.5 py-2.5">
                      <p className="text-sm text-slate-700">{rep.body}</p>
                      <p className="mt-1 text-xs text-slate-400">{new Date(rep.created_at).toLocaleString()}</p>
                    </div>
                  ))}
                </div>
              )}

              <div className="mt-3 flex items-center gap-1 text-xs text-slate-400">
                <Star size={11} className="fill-slate-300 text-slate-300" />
                Submitted {new Date(r.created_at).toLocaleString()}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
