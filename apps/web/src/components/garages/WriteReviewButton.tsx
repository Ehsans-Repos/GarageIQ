'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { authedFetch } from '@/services/auth';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

function StarPicker({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  const [hover, setHover] = useState(0);
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((s) => (
        <button
          key={s}
          type="button"
          onClick={() => onChange(s)}
          onMouseEnter={() => setHover(s)}
          onMouseLeave={() => setHover(0)}
          className="active:scale-90 transition-transform"
        >
          <span
            className="material-symbols-outlined text-[32px]"
            style={{
              color: (hover || value) >= s ? '#FFD700' : 'var(--outline)',
              fontVariationSettings: (hover || value) >= s ? "'FILL' 1" : "'FILL' 0",
            }}
          >
            star
          </span>
        </button>
      ))}
    </div>
  );
}

export default function WriteReviewButton({ garageId }: { garageId: string }) {
  const { isAuthenticated } = useAuth();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [rating, setRating] = useState(0);
  const [text, setText] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');

  function handleOpen() {
    if (!isAuthenticated) {
      router.push('/auth');
      return;
    }
    setOpen(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (rating === 0) { setError('Please select a star rating.'); return; }
    if (text.trim().length < 10) { setError('Review must be at least 10 characters.'); return; }
    setError('');
    setSubmitting(true);
    try {
      const res = await authedFetch(`${API_BASE}/api/v1/reviews/${garageId}`, {
        method: 'POST',
        body: JSON.stringify({ rating, text: text.trim() }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        setError(body.message ?? 'Failed to submit review.');
        setSubmitting(false);
        return;
      }
      setDone(true);
      setTimeout(() => { setOpen(false); setDone(false); setRating(0); setText(''); }, 1800);
    } catch {
      setError('Network error. Please try again.');
    }
    setSubmitting(false);
  }

  return (
    <>
      <button
        onClick={handleOpen}
        className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-outline-variant text-on-surface font-semibold text-[13px] active:scale-95 transition-transform"
        style={{ backgroundColor: 'var(--surface-container-low)' }}
      >
        <span className="material-symbols-outlined text-[18px] text-secondary">rate_review</span>
        Write a Review
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center"
          style={{ backgroundColor: 'rgba(0,0,0,0.55)' }}
          onClick={() => !submitting && setOpen(false)}
        >
          <div
            className="w-full max-w-[375px] rounded-t-2xl p-6 flex flex-col gap-4"
            style={{ backgroundColor: 'var(--surface)' }}
            onClick={(e) => e.stopPropagation()}
          >
            {done ? (
              <div className="flex flex-col items-center gap-3 py-6">
                <span className="material-symbols-outlined text-green-500 text-[48px]" style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span>
                <p className="font-manrope font-bold text-on-surface text-[17px]">Review Submitted!</p>
                <p className="text-label-sm text-on-surface-variant">Thanks for helping the community.</p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-manrope font-bold text-on-surface text-[17px]">Write a Review</h3>
                  <button type="button" onClick={() => setOpen(false)}>
                    <span className="material-symbols-outlined text-outline">close</span>
                  </button>
                </div>

                <div className="flex flex-col gap-1">
                  <p className="text-label-sm text-on-surface-variant">Your rating</p>
                  <StarPicker value={rating} onChange={setRating} />
                </div>

                <div className="flex flex-col gap-1">
                  <p className="text-label-sm text-on-surface-variant">Your review</p>
                  <textarea
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    rows={4}
                    placeholder="What was your experience like? What service did you get?"
                    className="w-full px-4 py-3 rounded-xl border border-outline-variant text-on-surface text-body-md outline-none focus:border-primary resize-none"
                    style={{ backgroundColor: 'var(--surface-container-low)' }}
                  />
                  <p className="text-label-sm text-outline text-right">{text.length}/500</p>
                </div>

                {error && <p className="text-error text-label-sm">{error}</p>}

                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    className="flex-1 py-3 rounded-xl border border-outline-variant text-on-surface font-semibold active:scale-[0.98] transition-transform"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="flex-1 py-3 rounded-xl bg-primary text-on-primary font-semibold active:scale-[0.98] transition-transform disabled:opacity-60"
                  >
                    {submitting ? 'Submitting…' : 'Submit'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
