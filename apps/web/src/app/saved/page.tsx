'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import GarageCard from '@/components/garages/GarageCard';
import BottomNav from '@/components/layout/BottomNav';
import { SearchResult } from '@/services/search';
import { useAuth } from '@/contexts/AuthContext';
import { authedFetch } from '@/services/auth';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export default function SavedPage() {
  const router = useRouter();
  const { isAuthenticated, loading: authLoading } = useAuth();
  const [garages, setGarages] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authLoading) return;
    const fetchSaved = async () => {
      try {
        if (isAuthenticated) {
          // fetch from API
          const res = await authedFetch(`${API_BASE}/api/v1/favorites`);
          if (res.ok) {
            const rows = await res.json();
            setGarages(rows.map((r: any) => ({
              id: r.id,
              name: r.name,
              area: r.area ?? '',
              rating: r.rating ?? 0,
              review_count: r.review_count ?? 0,
              distance_km: null,
              relevance_score: 1,
              profile_completeness: 'full',
              scores: { trust: 0, speed: 0, price: 0 },
              top_tags: r.top_tags ?? [],
              price_band: '',
              primary_category: r.primary_category ?? '',
            } as SearchResult)));
            setLoading(false);
            return;
          }
        }

        // guest fallback: localStorage IDs → fetch garage detail for each
        const stored = localStorage.getItem('favorites');
        const ids: string[] = stored ? JSON.parse(stored) : [];
        if (ids.length === 0) { setLoading(false); return; }

        const results = await Promise.all(
          ids.map(async (id) => {
            const res = await fetch(`${API_BASE}/api/v1/garages/${id}`);
            if (!res.ok) return null;
            const json = await res.json();
            const g = json.data ?? json;
            return {
              id: g.id,
              name: g.name,
              area: g.location?.area ?? '',
              rating: g.rating ?? 0,
              review_count: g.review_count ?? 0,
              distance_km: null,
              relevance_score: 1,
              profile_completeness: 'full',
              scores: g.scores ?? { trust: 0, speed: 0, price: 0 },
              top_tags: g.tags ?? [],
              price_band: g.price_band ?? '',
              primary_category: g.primary_category ?? '',
            } as SearchResult;
          })
        );
        setGarages(results.filter(Boolean) as SearchResult[]);
      } catch {
        setGarages([]);
      } finally {
        setLoading(false);
      }
    };
    fetchSaved();
  }, [isAuthenticated, authLoading]);

  return (
    <div className="min-h-screen pb-24" style={{ backgroundColor: 'var(--surface)' }}>
      {/* Header */}
      <header className="sticky top-0 z-50 w-full max-w-[375px] mx-auto h-16 flex items-center justify-between px-container_margin border-b border-outline-variant card-shadow" style={{ backgroundColor: 'var(--surface)' }}>
        <div className="flex items-center gap-3">
          <button onClick={() => router.push('/')} className="active:scale-95 transition-transform">
            <span className="material-symbols-outlined text-primary">arrow_back</span>
          </button>
          <h1 className="font-manrope font-bold text-headline-md text-primary">Saved Garages</h1>
        </div>
      </header>

      <main className="max-w-[375px] mx-auto px-container_margin pt-4">
        {loading ? (
          <div className="flex items-center justify-center py-24">
            <span className="material-symbols-outlined text-secondary text-[40px]">progress_activity</span>
          </div>
        ) : garages.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 gap-4 text-center">
            <div className="w-16 h-16 rounded-full flex items-center justify-center" style={{ backgroundColor: 'var(--surface-container-high)' }}>
              <span className="material-symbols-outlined text-on-surface-variant text-[32px]">bookmark</span>
            </div>
            <div>
              <p className="font-manrope font-semibold text-on-surface">No saved garages yet</p>
              <p className="text-body-md text-on-surface-variant mt-1">Tap the heart icon on any garage to save it</p>
            </div>
            <Link
              href="/"
              className="px-6 py-3 bg-primary text-on-primary font-semibold rounded-xl active:scale-[0.98] transition-transform"
            >
              Explore garages
            </Link>
          </div>
        ) : (
          <div className="flex flex-col gap-stack_md">
            <p className="text-label-bold font-semibold text-outline uppercase tracking-wider">{garages.length} saved</p>
            {garages.map((garage, i) => (
              <GarageCard key={garage.id} garage={garage} rank={i + 1} />
            ))}
          </div>
        )}
      </main>

      <BottomNav />
    </div>
  );
}
