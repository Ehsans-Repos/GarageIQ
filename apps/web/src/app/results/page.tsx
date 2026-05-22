'use client';

import React, { useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { useSearchStore } from '@/stores/searchStore';
import GarageCard from '@/components/garages/GarageCard';
import BottomNav from '@/components/layout/BottomNav';

const FILTER_PILLS = ['Area', 'Service', 'Brand', 'Price', 'Rating'];

function ResultsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const q = searchParams.get('q') || '';

  const { results, isLoading, error, queryResolution, total, query, runSearch, setQuery } =
    useSearchStore();

  useEffect(() => {
    runSearch(q);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);

  const handleSearch = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (query.trim()) {
      router.push(`/results?q=${encodeURIComponent(query.trim())}`);
      runSearch(query.trim());
    }
  };

  return (
    <div className="min-h-screen pb-24" style={{ backgroundColor: 'var(--surface)' }}>
      {/* Sticky Header */}
      <header className="sticky top-0 z-50 w-full max-w-[375px] mx-auto border-b border-outline-variant card-shadow" style={{ backgroundColor: 'var(--surface)' }}>
        <div className="flex items-center gap-stack_md px-container_margin h-16">
          <button onClick={() => router.push('/')} className="active:scale-95 transition-transform duration-200">
            <span className="material-symbols-outlined text-primary">arrow_back</span>
          </button>
          <form
            onSubmit={handleSearch}
            className="flex-1 flex items-center px-4 py-2 rounded-lg border border-outline-variant transition-all focus-within:border-primary"
            style={{ backgroundColor: 'var(--surface-container-low)' }}
          >
            <span className="material-symbols-outlined text-outline mr-2 text-[20px]">search</span>
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="bg-transparent border-none p-0 text-body-md focus:ring-0 w-full focus:outline-none"
              style={{ color: 'var(--on-surface)' }}
              placeholder="Search garages..."
            />
          </form>
        </div>

        {/* Filter Pills */}
        <div className="flex gap-2 overflow-x-auto no-scrollbar px-container_margin pb-4">
          {FILTER_PILLS.map((pill, i) => (
            <button
              key={pill}
              className={`flex items-center gap-1 px-3 py-1.5 rounded-full text-label-bold font-semibold whitespace-nowrap active:scale-95 transition-transform ${
                i === 0 ? 'bg-primary text-on-primary' : 'border-[1.5px] border-outline-variant text-on-surface-variant'
              }`}
            >
              {pill}
              <span className="material-symbols-outlined text-[16px]">expand_more</span>
            </button>
          ))}
        </div>
      </header>

      <main className="max-w-[375px] mx-auto min-h-screen">
        {/* Intent chips */}
        {queryResolution &&
          (queryResolution.service_type || queryResolution.vehicle_brand || queryResolution.location_text) && (
            <div className="flex flex-wrap gap-2 px-container_margin pt-3">
              {queryResolution.service_type && (
                <span className="px-3 py-1 bg-secondary-fixed text-on-secondary-fixed text-label-bold font-semibold rounded-full">
                  {queryResolution.service_type}
                </span>
              )}
              {queryResolution.vehicle_brand && (
                <span className="px-3 py-1 bg-primary-fixed text-on-primary-fixed text-label-bold font-semibold rounded-full">
                  {queryResolution.vehicle_brand}
                </span>
              )}
              {queryResolution.location_text && (
                <span className="px-3 py-1 text-on-surface-variant text-label-bold font-semibold rounded-full" style={{ backgroundColor: 'var(--surface-container)' }}>
                  📍 {queryResolution.location_text}
                </span>
              )}
            </div>
          )}

        {/* Results count */}
        {!isLoading && results.length > 0 && (
          <section className="px-container_margin py-3">
            <h1 className="text-label-bold font-semibold text-outline uppercase tracking-wider">
              {total} garage{total !== 1 ? 's' : ''}{q ? ` for "${q}"` : ' in UAE'}
            </h1>
          </section>
        )}

        {/* Loading */}
        {isLoading && (
          <div className="flex flex-col items-center justify-center py-24 gap-4">
            <span className="material-symbols-outlined text-secondary text-[40px]">progress_activity</span>
            <p className="text-body-md text-on-surface-variant">Finding the best garages...</p>
          </div>
        )}

        {/* Error */}
        {error && !isLoading && (
          <div className="mx-container_margin mt-4 p-card_padding bg-error-container border border-error rounded-xl">
            <p className="text-body-md text-on-error-container">⚠️ Could not reach the server. Make sure the API is running.</p>
          </div>
        )}

        {/* Empty */}
        {!isLoading && !error && results.length === 0 && (
          <div className="flex flex-col items-center justify-center py-24 gap-4 text-center px-container_margin">
            <span className="material-symbols-outlined text-outline text-[48px]">search_off</span>
            <div>
              <p className="font-manrope font-semibold text-on-surface">No garages found</p>
              <p className="text-body-md text-on-surface-variant mt-1">Try a different search or location</p>
            </div>
          </div>
        )}

        {/* Results */}
        {!isLoading && results.length > 0 && (
          <section className="px-container_margin flex flex-col gap-stack_md pb-4">
            {results.map((garage, i) => (
              <GarageCard key={garage.id} garage={garage} rank={i + 1} />
            ))}
          </section>
        )}
      </main>

      <BottomNav />
    </div>
  );
}

export default function ResultsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center min-h-screen" style={{ backgroundColor: 'var(--surface)' }}>
          <span className="material-symbols-outlined text-secondary text-[40px]">progress_activity</span>
        </div>
      }
    >
      <ResultsContent />
    </Suspense>
  );
}
