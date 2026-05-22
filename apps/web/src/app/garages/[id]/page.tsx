import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';

import GarageCtaBar from '@/components/garages/GarageCtaBar';
import WriteReviewButton from '@/components/garages/WriteReviewButton';
import GarageHeroImage from '@/components/garages/GarageHeroImage';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

async function getGarageDetails(id: string) {
  try {
    const res = await fetch(`${API_BASE}/api/v1/garages/${id}`, { next: { revalidate: 300 } });
    if (res.status === 404) return null;
    if (!res.ok) throw new Error(`API error: ${res.status}`);
    const json = await res.json();
    return json.data ?? json;
  } catch {
    return null;
  }
}

function scoreLabel(v: number) {
  if (v >= 0.85) return 'High';
  if (v >= 0.65) return 'Good';
  return 'Fair';
}

function priceBandLabel(v: number) {
  if (v >= 0.8) return 'Premium';
  if (v >= 0.5) return 'Mid-range';
  return 'Budget';
}

function StarRow({ rating }: { rating: number }) {
  return (
    <div className="flex text-[#FFD700]">
      {[1, 2, 3, 4, 5].map((s) => {
        const filled = rating >= s;
        const half = !filled && rating >= s - 0.5;
        return (
          <span
            key={s}
            className="material-symbols-outlined text-[18px]"
            style={{ fontVariationSettings: filled ? "'FILL' 1" : "'FILL' 0" }}
          >
            {half ? 'star_half' : 'star'}
          </span>
        );
      })}
    </div>
  );
}

const TAG_CHIP_COLORS = [
  'bg-secondary-container text-on-secondary-container border-secondary-container',
  'bg-primary-fixed text-on-primary-fixed border-primary-fixed',
  'bg-secondary-fixed text-on-secondary-fixed border-secondary-fixed',
];

export default async function GarageDetailsPage({ params }: { params: { id: string } }) {
  const garage = await getGarageDetails(params.id);
  if (!garage) notFound();

  const area = garage.location?.area ?? 'Unknown Area';
  const emirate = garage.location?.emirate ?? 'UAE';
  const rating = garage.rating ? Number(garage.rating) : 0;
  const reviewCount = garage.review_count ?? 0;
  const tags: { type: string; value: string }[] = garage.tags ?? [];
  const bestForTags = tags.filter((t) => t.type === 'best_for');
  const scores = garage.scores ?? null;
  const isNewListing = reviewCount < 5;
  const isLimitedData = reviewCount >= 5 && reviewCount <= 9;

  return (
    <div className="min-h-screen pb-32" style={{ backgroundColor: 'var(--surface)' }}>
      {/* Top App Bar */}
      <header className="sticky top-0 z-50 w-full max-w-[375px] mx-auto h-16 flex items-center justify-between px-container_margin border-b border-outline-variant card-shadow" style={{ backgroundColor: 'var(--surface)' }}>
        <div className="flex items-center gap-4">
          <Link href="/" className="active:scale-95 transition-transform duration-200">
            <span className="material-symbols-outlined text-primary">arrow_back</span>
          </Link>
          <h1 className="font-manrope font-bold text-headline-md text-primary tracking-tight truncate max-w-[220px]">
            {garage.name}
          </h1>
        </div>
        <button className="active:scale-95 transition-transform duration-200">
          <span className="material-symbols-outlined text-primary">share</span>
        </button>
      </header>

      <main className="max-w-[375px] mx-auto">
        {/* Hero */}
        <div className="w-full aspect-video overflow-hidden">
          <GarageHeroImage src={garage.image_url} alt={garage.name} />
        </div>

        <div className="px-container_margin py-stack_md flex flex-col gap-stack_lg">
          {/* Name + location */}
          <div>
            <div className="flex items-center gap-2 flex-wrap mb-0.5">
              <h2 className="font-manrope font-bold text-[20px] text-primary">{garage.name}</h2>
              {isNewListing && (
                <span className="bg-surface-container-high text-on-surface-variant px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wide">
                  New listing
                </span>
              )}
              {isLimitedData && (
                <span className="bg-tertiary-fixed text-on-tertiary-fixed px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wide">
                  Limited data
                </span>
              )}
            </div>
            <a
              href={`https://www.google.com/maps/search/${encodeURIComponent(`${garage.name} ${area} ${emirate} UAE`)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-body-md text-secondary flex items-center gap-1 mt-0.5 active:opacity-70"
            >
              <span className="material-symbols-outlined text-[16px]">location_on</span>
              {area}, {emirate}
            </a>
          </div>

          {/* Rating + Verified */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              {rating > 0 ? (
                <>
                  <StarRow rating={rating} />
                  <span className="text-label-bold font-semibold text-on-surface">
                    {rating.toFixed(1)} ({reviewCount} reviews)
                  </span>
                </>
              ) : (
                <span className="text-label-bold font-semibold text-outline">No reviews yet</span>
              )}
            </div>
            {scores && scores.trust > 0.85 && (
              <div className="flex items-center gap-1 bg-green-100 px-3 py-1 rounded-full">
                <span
                  className="material-symbols-outlined text-[#1F7A4D] text-[14px]"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                >
                  verified
                </span>
                <span className="text-[#1F7A4D] text-label-bold font-semibold text-[10px] uppercase">Verified</span>
              </div>
            )}
          </div>

          {/* Trust | Price | Speed strip */}
          {scores ? (
            <div className="grid grid-cols-3 rounded-xl p-3 border border-outline-variant" style={{ backgroundColor: 'var(--surface-container)' }}>
              <div className="flex flex-col items-center gap-1">
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-green-500 inline-block" />
                  <span className="text-label-bold font-semibold text-on-surface">Trust</span>
                </div>
                <span className="text-body-md text-on-surface-variant">{scoreLabel(scores.trust)}</span>
              </div>
              <div className="flex flex-col items-center gap-1 border-x border-outline-variant">
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-purple-500 inline-block" />
                  <span className="text-label-bold font-semibold text-on-surface">Price</span>
                </div>
                <span className="text-body-md text-on-surface-variant">{priceBandLabel(scores.price)}</span>
              </div>
              <div className="flex flex-col items-center gap-1">
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-amber-500 inline-block" />
                  <span className="text-label-bold font-semibold text-on-surface">Speed</span>
                </div>
                <span className="text-body-md text-on-surface-variant">{scoreLabel(scores.speed)}</span>
              </div>
            </div>
          ) : (
            <div className="p-3 rounded-xl border border-outline-variant text-center" style={{ backgroundColor: 'var(--surface-container)' }}>
              <p className="text-label-sm text-on-surface-variant">Scores available after more reviews are collected</p>
            </div>
          )}

          {/* AI Summary */}
          <section className="p-card_padding rounded-xl border" style={{ backgroundColor: 'color-mix(in srgb, var(--primary-container) 10%, transparent)', borderColor: 'color-mix(in srgb, var(--primary-container) 20%, transparent)' }}>
            <div className="flex items-center gap-2 mb-2">
              <span className="material-symbols-outlined text-secondary text-[20px]">auto_awesome</span>
              <h3 className="font-manrope font-semibold text-[15px] text-primary">GarageIQ Summary</h3>
            </div>
            <p className="text-body-md text-on-surface-variant">
              {garage.ai_summary ??
                (garage.cold_start
                  ? 'AI analysis will be available once enough reviews have been collected.'
                  : `${garage.name} is listed on GarageIQ. AI analysis is being processed.`)}
            </p>
          </section>

          {/* Best For */}
          {bestForTags.length > 0 && (
            <section>
              <h3 className="text-label-bold font-semibold text-on-surface-variant uppercase tracking-widest mb-3">Best For</h3>
              <div className="flex flex-wrap gap-2">
                {bestForTags.map((tag, i) => (
                  <span
                    key={i}
                    className={`px-3 py-1.5 rounded-lg text-label-bold font-semibold border ${TAG_CHIP_COLORS[i % TAG_CHIP_COLORS.length]}`}
                  >
                    {tag.value}
                  </span>
                ))}
              </div>
            </section>
          )}

          {/* Services */}
          {garage.services?.length > 0 && (
            <section>
              <h3 className="text-label-bold font-semibold text-on-surface-variant uppercase tracking-widest mb-3">Services</h3>
              <div className="flex flex-wrap gap-2">
                {garage.services.map((s: { category: string }, i: number) => (
                  <span
                    key={i}
                    className="px-3 py-1.5 rounded-lg text-label-bold font-semibold text-on-surface-variant"
                    style={{ backgroundColor: 'var(--surface-container-high)' }}
                  >
                    {s.category}
                  </span>
                ))}
              </div>
            </section>
          )}

          {/* Brand Specialists */}
          {garage.brands?.length > 0 && (
            <section>
              <h3 className="text-label-bold font-semibold text-on-surface-variant uppercase tracking-widest mb-3">Brand Specialists</h3>
              <div className="flex flex-wrap gap-2">
                {garage.brands.map((b: { name: string }, i: number) => (
                  <div
                    key={i}
                    className="flex items-center gap-2 border border-outline-variant px-3 py-2 rounded-lg"
                    style={{ backgroundColor: 'var(--surface-container-lowest)' }}
                  >
                    <div
                      className="w-5 h-5 rounded-full flex items-center justify-center text-[9px] font-bold text-on-surface"
                      style={{ backgroundColor: 'var(--surface-variant)' }}
                    >
                      {b.name.slice(0, 3).toUpperCase()}
                    </div>
                    <span className="text-label-bold font-semibold text-on-surface">{b.name}</span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Reviews */}
          <section className="pb-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-manrope font-semibold text-[17px] text-on-surface">Reviews</h3>
              <WriteReviewButton garageId={garage.id} />
            </div>
          {garage.reviews?.length > 0 && (
              <div className="flex flex-col gap-stack_md">
                {garage.reviews.slice(0, 3).map(
                  (review: { author: string; rating: number; text: string }, i: number) => (
                    <div
                      key={i}
                      className="p-card_padding rounded-xl border border-outline-variant card-shadow"
                      style={{ backgroundColor: 'var(--surface-container-lowest)' }}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-on-primary text-label-bold font-bold text-[11px]">
                            {review.author.slice(0, 2).toUpperCase()}
                          </div>
                          <span className="text-label-bold font-semibold text-on-surface">{review.author}</span>
                        </div>
                        <StarRow rating={review.rating} />
                      </div>
                      <p className="text-body-md text-on-surface-variant italic">&ldquo;{review.text}&rdquo;</p>
                    </div>
                  )
                )}
              </div>
          )}
          {(!garage.reviews || garage.reviews.length === 0) && (
            <p className="text-label-sm text-on-surface-variant text-center py-4">No reviews yet. Be the first to review!</p>
          )}
          </section>
        </div>
      </main>

      <GarageCtaBar
        garageId={garage.id}
        phone={garage.phone ?? null}
        whatsapp={garage.whatsapp ?? null}
      />
    </div>
  );
}
