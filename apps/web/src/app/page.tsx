'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { searchGarages, SearchResult } from '@/services/search';
import BottomNav from '@/components/layout/BottomNav';
import ThemeToggle from '@/components/theme/ThemeToggle';
import { useAuth } from '@/contexts/AuthContext';

const SERVICE_CHIPS = [
  { label: 'AC Repair', icon: 'ac_unit' },
  { label: 'Tyres & Wheels', icon: 'tire_repair' },
  { label: 'Oil Change', icon: 'oil_barrel' },
  { label: 'Diagnostics', icon: 'troubleshoot' },
  { label: 'Brake Service', icon: 'emergency_heat' },
  { label: 'Engine Repair', icon: 'settings' },
  { label: 'Battery Replacement', icon: 'battery_charging_full' },
  { label: 'Suspension', icon: 'car_crash' },
  { label: 'Body Work', icon: 'car_repair' },
  { label: 'Detailing & Car Wash', icon: 'local_car_wash' },
];

export default function Home() {
  const [query, setQuery] = useState('');
  const [topGarages, setTopGarages] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [vehicle, setVehicle] = useState<{ make: string; model: string; year: string } | null>(null);
  const router = useRouter();
  const { isAuthenticated, user } = useAuth();

  useEffect(() => {
    const stored = localStorage.getItem('vehicle');
    if (stored) {
      try { setVehicle(JSON.parse(stored)); } catch { /* ignore */ }
    }
    searchGarages({ limit: 5, page: 1 })
      .then((res) => setTopGarages(res.data.results))
      .catch(() => setTopGarages([]))
      .finally(() => setLoading(false));
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) router.push(`/results?q=${encodeURIComponent(query.trim())}`);
  };

  const quickSearch = (term: string) => router.push(`/results?q=${encodeURIComponent(term)}`);

  return (
    <div className="flex flex-col pb-24" style={{ backgroundColor: 'var(--surface)' }}>
      {/* Top App Bar */}
      <header className="fixed top-0 left-0 right-0 z-50 max-w-[375px] mx-auto border-b border-outline-variant card-shadow" style={{ backgroundColor: 'var(--surface)' }}>
        <div className="flex items-center justify-between px-container_margin h-16">
          <span className="font-manrope font-bold text-[22px] text-primary tracking-tight">GarageIQ</span>
          <div className="flex items-center gap-1">
            <ThemeToggle />
            {isAuthenticated ? (
              <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-on-primary text-[11px] font-bold">
                {(user?.email ?? 'U').slice(0, 2).toUpperCase()}
              </div>
            ) : (
              <Link
                href="/auth"
                className="px-3 py-1.5 rounded-lg bg-primary text-on-primary text-label-bold font-semibold text-[12px] active:scale-95 transition-transform"
              >
                Sign in
              </Link>
            )}
          </div>
        </div>
      </header>

      <main className="pt-20 flex flex-col gap-stack_lg px-container_margin">
        {/* Search Bar */}
        <section className="pt-2">
          <form onSubmit={handleSearch}>
            <div className="relative flex items-center">
              <span className="material-symbols-outlined absolute left-4 text-outline text-[20px]">search</span>
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="BMW AC repair in Al Quoz?"
                className="w-full h-12 pl-12 pr-4 rounded-lg text-body-md focus:outline-none focus:ring-1 focus:ring-secondary transition-all card-shadow border border-outline-variant"
                style={{ backgroundColor: 'var(--surface-container-lowest)', color: 'var(--on-surface)' }}
              />
            </div>
          </form>
        </section>

        {/* Your Vehicle */}
        <section className="flex flex-col gap-stack_sm">
          <h3 className="text-label-bold font-semibold text-outline uppercase tracking-wider">Your Vehicle</h3>
          <Link href="/vehicles/new">
            <div className="flex items-center gap-3 p-card_padding rounded-xl card-shadow w-full text-left active:scale-[0.98] transition-transform bg-primary text-on-primary">
              <div className="w-10 h-10 rounded-full bg-primary-container flex items-center justify-center shrink-0">
                <span
                  className="material-symbols-outlined text-on-primary-container text-[20px]"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                >
                  directions_car
                </span>
              </div>
              <div className="flex-1">
                {vehicle ? (
                  <>
                    <p className="font-manrope font-semibold text-title-sm">{vehicle.make} {vehicle.model} {vehicle.year}</p>
                    <p className="text-label-sm text-on-primary-container opacity-80">Tap to update</p>
                  </>
                ) : (
                  <>
                    <p className="font-manrope font-semibold text-title-sm">Add your car</p>
                    <p className="text-label-sm text-on-primary-container opacity-80">Get personalised garage picks</p>
                  </>
                )}
              </div>
              <span className="material-symbols-outlined text-[20px]">chevron_right</span>
            </div>
          </Link>
        </section>

        {/* Service Chips */}
        <section className="flex flex-col gap-stack_sm -mx-container_margin">
          <div className="px-container_margin">
            <h3 className="text-label-bold font-semibold text-outline uppercase tracking-wider">Services</h3>
          </div>
          <div className="flex overflow-x-auto no-scrollbar gap-gutter px-container_margin py-1">
            {SERVICE_CHIPS.map((chip, i) => (
              <button
                key={chip.label}
                onClick={() => quickSearch(chip.label)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg whitespace-nowrap text-label-bold font-semibold active:scale-95 transition-transform border ${
                  i === 0
                    ? 'bg-secondary-container text-on-secondary-container border-secondary-container'
                    : 'border-outline-variant text-on-surface'
                }`}
                style={i !== 0 ? { backgroundColor: 'var(--surface-container-lowest)' } : undefined}
              >
                <span className="material-symbols-outlined text-[18px]">{chip.icon}</span>
                {chip.label}
              </button>
            ))}
          </div>
        </section>

        {/* Popular in Dubai */}
        <section className="flex flex-col gap-stack_md">
          <div className="flex items-center justify-between">
            <h2 className="font-manrope font-semibold text-headline-md text-primary">Popular in Dubai</h2>
            <button onClick={() => router.push('/results?q=')} className="text-secondary text-label-bold font-semibold">
              View All
            </button>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-10">
              <span className="material-symbols-outlined text-secondary text-[32px]">progress_activity</span>
            </div>
          ) : topGarages.length === 0 ? (
            <p className="text-body-md text-on-surface-variant text-center py-6">No garages yet.</p>
          ) : (
            <div className="flex flex-col gap-stack_md">
              {topGarages.map((garage) => {
                const rating = typeof garage.rating === 'number' ? garage.rating : parseFloat(String(garage.rating));
                return (
                  <Link key={garage.id} href={`/garages/${garage.id}`}>
                    <article className="rounded-xl overflow-hidden card-shadow active:scale-[0.98] transition-all cursor-pointer border border-outline-variant" style={{ backgroundColor: 'var(--surface-container-lowest)' }}>
                      {/* Hero image */}
                      <div className="h-40 w-full relative overflow-hidden">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={garage.image_url ?? `https://placehold.co/800x450/e9e7eb/74777f?text=${encodeURIComponent(garage.name.substring(0, 20))}`}
                          alt={garage.name}
                          className="w-full h-full object-cover"
                          loading="lazy"
                          onError={(e) => { (e.target as HTMLImageElement).src = `https://placehold.co/800x450/e9e7eb/74777f?text=${encodeURIComponent(garage.name.substring(0, 20))}`; }}
                        />
                        {rating > 0 && (
                          <div className="absolute top-3 right-3 px-2 py-1 rounded-lg flex items-center gap-1 card-shadow" style={{ backgroundColor: 'rgba(var(--surface-container-lowest), 0.9)', backdropFilter: 'blur(4px)', background: 'rgba(255,255,255,0.9)' }}>
                            <span
                              className="material-symbols-outlined text-secondary text-[16px]"
                              style={{ fontVariationSettings: "'FILL' 1" }}
                            >
                              star
                            </span>
                            <span className="font-semibold text-[13px] text-on-surface">{rating.toFixed(1)}</span>
                          </div>
                        )}
                      </div>

                      <div className="p-card_padding flex flex-col gap-2">
                        <div className="flex justify-between items-start">
                          <div className="flex-1 min-w-0 pr-2">
                            <h4 className="font-manrope font-semibold text-title-sm text-primary truncate">{garage.name}</h4>
                            <p className="text-body-md text-on-surface-variant flex items-center gap-0.5">
                              <span className="material-symbols-outlined text-[14px]">location_on</span>
                              <span className="truncate">{garage.area}</span>
                              {garage.distance_km != null && (
                                <span className="ml-auto shrink-0 text-secondary font-semibold text-label-bold pl-2">
                                  {garage.distance_km.toFixed(1)} km
                                </span>
                              )}
                            </p>
                          </div>
                          {garage.primary_category && (
                            <span className="bg-secondary-container text-on-secondary-container px-2 py-0.5 rounded-lg text-[10px] font-semibold shrink-0">
                              {garage.primary_category}
                            </span>
                          )}
                        </div>

                        {garage.top_tags && garage.top_tags.length > 0 && (
                          <div className="flex flex-wrap gap-1.5">
                            {garage.top_tags.slice(0, 2).map((tag, j) => (
                              <span
                                key={j}
                                className="bg-secondary-fixed text-on-secondary-fixed px-2 py-0.5 rounded-md text-[11px] font-semibold"
                              >
                                {tag.value}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </article>
                  </Link>
                );
              })}
            </div>
          )}
        </section>
      </main>

      <BottomNav />
    </div>
  );
}
