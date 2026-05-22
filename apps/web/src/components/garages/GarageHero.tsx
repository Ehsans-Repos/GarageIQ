import React from 'react';
import ScoreCard from './ScoreCard';
import IntelligenceBadges from './IntelligenceBadges';
import { MapPin, Star, ShieldCheck } from 'lucide-react';

interface GarageHeroProps {
  garage: {
    name: string;
    area: string;
    emirate: string;
    rating: number;
    review_count: number;
    primary_category: string;
    cold_start?: boolean;
    scores: {
      trust: number;
      speed: number;
      price: number;
    } | null;
    tags: Array<{ type: 'best_for' | 'avoid_for' | 'vibe'; value: string }>;
  };
}

export default function GarageHero({ garage }: GarageHeroProps) {
  return (
    <div className="relative pt-24 pb-12 overflow-hidden bg-zinc-950 rounded-b-[40px] shadow-2xl">
      {/* Decorative gradient background */}
      <div className="absolute top-0 left-0 right-0 h-full overflow-hidden pointer-events-none">
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-blue-600/20 rounded-full blur-3xl opacity-50" />
        <div className="absolute bottom-0 -left-24 w-72 h-72 bg-emerald-500/20 rounded-full blur-3xl opacity-30" />
      </div>

      <div className="relative z-10 px-6 max-w-lg mx-auto">
        <div className="flex items-center gap-2 mb-4">
          <span className="px-3 py-1 text-xs font-semibold tracking-wider text-blue-400 uppercase bg-blue-500/10 rounded-full border border-blue-500/20">
            {garage.primary_category}
          </span>
          {garage.scores && garage.scores.trust > 0.85 && (
            <span className="flex items-center gap-1 px-3 py-1 text-xs font-semibold text-emerald-400 bg-emerald-500/10 rounded-full border border-emerald-500/20">
              <ShieldCheck className="w-3.5 h-3.5" />
              Verified Trust
            </span>
          )}
        </div>

        <h1 className="text-3xl font-bold text-white mb-2 tracking-tight">
          {garage.name}
        </h1>
        
        <div className="flex items-center gap-4 text-zinc-400 mb-6">
          <div className="flex items-center gap-1.5">
            <MapPin className="w-4 h-4" />
            <span className="text-sm">{garage.area}, {garage.emirate}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
            <span className="text-sm font-medium text-white">{garage.rating.toFixed(1)}</span>
            <span className="text-sm">({garage.review_count} reviews)</span>
          </div>
        </div>

        <div className="mb-8">
          <IntelligenceBadges tags={garage.tags} />
        </div>

        {garage.scores ? (
          <div className="grid grid-cols-3 gap-3">
            <ScoreCard type="trust" score={garage.scores.trust} />
            <ScoreCard type="speed" score={garage.scores.speed} />
            <ScoreCard type="price" score={garage.scores.price} />
          </div>
        ) : (
          <div className="p-3 rounded-xl bg-zinc-800/50 border border-zinc-700 text-center">
            <p className="text-xs text-zinc-500">AI scores available after more reviews are collected</p>
          </div>
        )}
      </div>
    </div>
  );
}
