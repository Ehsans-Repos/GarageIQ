'use client';

import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { authedFetch, getToken } from '@/services/auth';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

interface Props {
  garageId: string;
  phone?: string | null;
  whatsapp?: string | null;
  initialSaved?: boolean;
}

async function logLead(garageId: string, leadType: 'call' | 'whatsapp') {
  try {
    const token = getToken();
    await fetch(`${API_BASE}/api/v1/leads`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({
        garage_id: garageId,
        lead_type: leadType,
        session_id: sessionStorage.getItem('giq_session') ?? undefined,
      }),
    });
  } catch {
    // leads logging is non-blocking — never surface errors to user
  }
}

export default function GarageCtaBar({ garageId, phone, whatsapp, initialSaved = false }: Props) {
  const { isAuthenticated } = useAuth();
  const [saved, setSaved] = useState(() => {
    if (typeof window === 'undefined') return initialSaved;
    try {
      const ids: string[] = JSON.parse(localStorage.getItem('favorites') ?? '[]');
      return ids.includes(garageId);
    } catch {
      return initialSaved;
    }
  });
  const [savingFav, setSavingFav] = useState(false);

  async function toggleFavorite() {
    setSavingFav(true);
    const next = !saved;
    try {
      if (isAuthenticated) {
        const method = next ? 'POST' : 'DELETE';
        await authedFetch(`${API_BASE}/api/v1/favorites/${garageId}`, { method });
      }
      // always sync localStorage for offline/guest consistency
      const ids: string[] = JSON.parse(localStorage.getItem('favorites') ?? '[]');
      const updated = next ? Array.from(new Set([...ids, garageId])) : ids.filter((id) => id !== garageId);
      localStorage.setItem('favorites', JSON.stringify(updated));
      setSaved(next);
    } catch {
      // silent — localStorage already written above if API fails
    } finally {
      setSavingFav(false);
    }
  }

  return (
    <div
      className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[375px] z-50 border-t border-outline-variant card-shadow p-4 pb-safe flex gap-3"
      style={{ backgroundColor: 'var(--surface)' }}
    >
      <button
        onClick={toggleFavorite}
        disabled={savingFav}
        className="flex items-center justify-center w-12 h-12 rounded-xl border-[1.5px] border-outline-variant active:scale-95 transition-transform shrink-0 disabled:opacity-60"
        style={{ backgroundColor: 'var(--surface-container-high)', color: saved ? 'var(--error)' : 'var(--on-surface-variant)' }}
        aria-label={saved ? 'Remove from saved' : 'Save garage'}
      >
        <span
          className="material-symbols-outlined text-[22px]"
          style={{ fontVariationSettings: saved ? "'FILL' 1" : "'FILL' 0" }}
        >
          favorite
        </span>
      </button>

      {whatsapp && (
        <a
          href={`https://wa.me/${whatsapp.replace(/\D/g, '')}`}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => logLead(garageId, 'whatsapp')}
          className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl border-[1.5px] border-primary text-primary font-semibold active:scale-[0.98] transition-transform"
          style={{ backgroundColor: 'transparent' }}
        >
          <span className="material-symbols-outlined text-[20px]">chat</span>
          WhatsApp
        </a>
      )}

      {phone && (
        <a
          href={`tel:${phone}`}
          onClick={() => logLead(garageId, 'call')}
          className="flex-1 flex items-center justify-center gap-2 py-3 bg-primary text-on-primary font-semibold rounded-xl active:scale-[0.98] transition-transform"
        >
          <span className="material-symbols-outlined text-[20px]">call</span>
          Call
        </a>
      )}
    </div>
  );
}
