import React from 'react';
import Link from 'next/link';
import { SearchResult } from '@/services/search';

interface GarageCardProps {
  garage: SearchResult;
  rank?: number;
}

function scoreLabel(v: number) {
  if (v >= 0.85) return 'High';
  if (v >= 0.65) return 'Good';
  return 'Fair';
}

const TAG_BG = [
  'bg-secondary-fixed text-on-secondary-fixed',
  'bg-primary-fixed text-on-primary-fixed',
  'bg-secondary-container text-on-secondary-container',
];

export default function GarageCard({ garage }: GarageCardProps) {
  const rating = typeof garage.rating === 'number' ? garage.rating : parseFloat(String(garage.rating));
  const reviewCount = garage.review_count ?? 0;
  const isNewListing = reviewCount < 5;
  const isLimitedData = reviewCount >= 5 && reviewCount <= 9;

  const quoteText = garage.top_tags?.[0]?.value
    ? `Known for: ${garage.top_tags[0].value}.`
    : null;

  return (
    <Link href={`/garages/${garage.id}`}>
      <article
        className="rounded-xl overflow-hidden border border-outline-variant card-shadow active:scale-[0.98] transition-all cursor-pointer border-l-[3px] border-l-secondary"
        style={{ backgroundColor: 'var(--surface-container-lowest)' }}
      >
        {/* Hero image */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={garage.image_url ?? `https://placehold.co/800x360/e9e7eb/74777f?text=${encodeURIComponent(garage.name.substring(0, 20))}`}
          alt={garage.name}
          className="w-full h-36 object-cover"
          loading="lazy"
          onError={(e) => { (e.target as HTMLImageElement).src = `https://placehold.co/800x360/e9e7eb/74777f?text=${encodeURIComponent(garage.name.substring(0, 20))}`; }}
        />
        <div className="p-card_padding">
        {/* Header row */}
        <div className="flex justify-between items-start mb-2">
          <div className="flex flex-col gap-0.5 flex-1 min-w-0 pr-2">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="font-manrope font-semibold text-title-sm text-primary leading-snug">
                {garage.name}
              </h2>
              {isNewListing && (
                <span className="shrink-0 bg-surface-container-high text-on-surface-variant px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wide">
                  New listing
                </span>
              )}
              {isLimitedData && (
                <span className="shrink-0 bg-tertiary-fixed text-on-tertiary-fixed px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wide">
                  Limited data
                </span>
              )}
            </div>
            <p className="text-body-md text-on-surface-variant flex items-center gap-0.5">
              <span className="material-symbols-outlined text-[14px]">location_on</span>
              <span className="truncate">{garage.area}</span>
            </p>
          </div>
          {rating > 0 && (
            <div className="flex items-center gap-1 shrink-0">
              <span
                className="material-symbols-outlined text-[#FFB800] text-[18px]"
                style={{ fontVariationSettings: "'FILL' 1" }}
              >
                star
              </span>
              <span className="font-semibold text-[13px] text-on-surface">{rating.toFixed(1)}</span>
              <span className="text-label-sm text-outline">({garage.review_count})</span>
            </div>
          )}
        </div>

        {/* Tags */}
        {garage.top_tags && garage.top_tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-stack_md">
            {garage.top_tags.slice(0, 3).map((tag, i) => (
              <span key={i} className={`px-2 py-1 rounded-lg text-label-bold font-semibold ${TAG_BG[i % TAG_BG.length]}`}>
                {tag.value}
              </span>
            ))}
            {garage.scores && (
              <span className="bg-secondary-container text-on-secondary-container px-2 py-1 rounded-lg text-label-bold font-semibold capitalize">
                {scoreLabel(garage.scores.trust)} Trust
              </span>
            )}
          </div>
        )}

        {/* Quote line */}
        {quoteText && (
          <p className="text-on-surface-variant text-body-md italic border-l-2 border-outline-variant pl-3 mb-stack_md">
            &ldquo;{quoteText}&rdquo;
          </p>
        )}

        {/* Action row */}
        <div className="flex items-center justify-between pt-3 border-t border-outline-variant">
          <div className="flex gap-4">
            <button
              className="flex items-center gap-1.5 text-primary active:scale-90 transition-transform"
              onClick={(e) => e.preventDefault()}
            >
              <span className="material-symbols-outlined text-[20px]">call</span>
            </button>
            <button
              className="flex items-center gap-1.5 text-[#25D366] active:scale-90 transition-transform"
              onClick={(e) => e.preventDefault()}
            >
              <span className="material-symbols-outlined text-[20px]">chat</span>
            </button>
          </div>
          <button
            className="text-outline active:scale-90 transition-transform"
            onClick={(e) => e.preventDefault()}
          >
            <span className="material-symbols-outlined text-[20px]">favorite</span>
          </button>
        </div>
        </div>{/* close inner padding div */}
      </article>
    </Link>
  );
}
