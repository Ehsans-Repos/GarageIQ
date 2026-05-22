'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import BottomNav from '@/components/layout/BottomNav';

const PRICE_BANDS = ['budget', 'mid_range', 'premium'];

const ALL_BRANDS = [
  'Audi', 'Bentley', 'BMW', 'BYD', 'Cadillac', 'Chevrolet', 'Citroën',
  'Dodge', 'Ferrari', 'Ford', 'Genesis', 'GMC', 'Honda', 'Hyundai',
  'Infiniti', 'Isuzu', 'Jaguar', 'Jeep', 'Kia', 'Lamborghini', 'Land Rover',
  'Lexus', 'Maserati', 'Mazda', 'Mercedes-Benz', 'MG', 'Mini', 'Mitsubishi',
  'Nissan', 'Peugeot', 'Porsche', 'RAM', 'Renault', 'Rolls-Royce', 'Skoda',
  'Subaru', 'Suzuki', 'Tesla', 'Toyota', 'Volkswagen', 'Volvo',
];

const ALL_SERVICES = [
  'AC Repair', 'Battery Replacement', 'Body Work', 'Brake Service',
  'Clutch Repair', 'Detailing & Car Wash', 'Diagnostics', 'Electrical & Diagnostics',
  'Engine Repair', 'EV & Hybrid Repair', 'Exhaust & Muffler', 'Gearbox Repair',
  'General Service', 'Insurance Repair', 'Off-road Modification',
  'Oil Change', 'Paint', 'Pre-purchase Inspection', 'Radiator & Cooling',
  'Registration Inspection', 'Suspension', 'Transmission', 'Tyres & Wheels',
  'Wheel Alignment', 'Wheel Balancing', 'Windscreen & Glass',
];

interface Prefs {
  priceBand: string;
  radiusKm: number;
  brands: string[];
  services: string[];
}

const DEFAULT_PREFS: Prefs = { priceBand: 'mid_range', radiusKm: 10, brands: [], services: [] };

export default function PreferencesPage() {
  const router = useRouter();
  const [prefs, setPrefs] = useState<Prefs>(DEFAULT_PREFS);
  const [saved, setSaved] = useState(false);
  const [brandSearch, setBrandSearch] = useState('');

  useEffect(() => {
    try {
      const stored = localStorage.getItem('preferences');
      if (stored) setPrefs(JSON.parse(stored));
    } catch { /* ignore */ }
  }, []);

  const save = () => {
    localStorage.setItem('preferences', JSON.stringify(prefs));
    setSaved(true);
    setTimeout(() => { setSaved(false); router.push('/'); }, 1200);
  };

  const toggleArray = (key: 'brands' | 'services', val: string) => {
    setPrefs((p) => ({
      ...p,
      [key]: p[key].includes(val) ? p[key].filter((x) => x !== val) : [...p[key], val],
    }));
  };

  const filteredBrands = brandSearch.trim()
    ? ALL_BRANDS.filter((b) => b.toLowerCase().includes(brandSearch.toLowerCase()))
    : ALL_BRANDS;

  return (
    <div className="min-h-screen pb-24" style={{ backgroundColor: 'var(--surface)' }}>
      <header className="sticky top-0 z-50 w-full max-w-[375px] mx-auto h-16 flex items-center justify-between px-container_margin border-b border-outline-variant card-shadow" style={{ backgroundColor: 'var(--surface)' }}>
        <div className="flex items-center gap-3">
          <button onClick={() => router.back()} className="active:scale-95 transition-transform">
            <span className="material-symbols-outlined text-primary">arrow_back</span>
          </button>
          <h1 className="font-manrope font-bold text-headline-md text-primary">Preferences</h1>
        </div>
      </header>

      <main className="max-w-[375px] mx-auto px-container_margin pt-6 flex flex-col gap-stack_lg">

        {/* Price Band */}
        <section>
          <h3 className="text-label-bold font-semibold text-outline uppercase tracking-wider mb-3">Price Band</h3>
          <div className="flex gap-2">
            {PRICE_BANDS.map((band) => (
              <button
                key={band}
                onClick={() => setPrefs((p) => ({ ...p, priceBand: band }))}
                className={`flex-1 py-2.5 rounded-lg text-label-bold font-semibold capitalize transition-all active:scale-95 ${
                  prefs.priceBand === band
                    ? 'bg-primary text-on-primary'
                    : 'border border-outline-variant text-on-surface-variant'
                }`}
                style={prefs.priceBand !== band ? { backgroundColor: 'var(--surface-container-lowest)' } : undefined}
              >
                {band.replace('_', '-')}
              </button>
            ))}
          </div>
        </section>

        {/* Radius */}
        <section>
          <div className="flex justify-between mb-3">
            <h3 className="text-label-bold font-semibold text-outline uppercase tracking-wider">Search Radius</h3>
            <span className="text-label-bold font-semibold text-primary">{prefs.radiusKm} km</span>
          </div>
          <input
            type="range" min={2} max={50} step={2} value={prefs.radiusKm}
            onChange={(e) => setPrefs((p) => ({ ...p, radiusKm: Number(e.target.value) }))}
            className="w-full accent-primary"
          />
          <div className="flex justify-between text-label-sm text-on-surface-variant mt-1">
            <span>2 km</span><span>50 km</span>
          </div>
        </section>

        {/* Brand affinity */}
        <section>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-label-bold font-semibold text-outline uppercase tracking-wider">My Car Brands</h3>
            {prefs.brands.length > 0 && (
              <span className="text-label-sm text-secondary font-semibold">{prefs.brands.length} selected</span>
            )}
          </div>

          {/* Search bar */}
          <div className="flex items-center gap-2 px-3 py-2.5 rounded-xl border border-outline-variant mb-3" style={{ backgroundColor: 'var(--surface-container-lowest)' }}>
            <span className="material-symbols-outlined text-outline text-[18px]">search</span>
            <input
              type="text"
              placeholder="Search brand..."
              value={brandSearch}
              onChange={(e) => setBrandSearch(e.target.value)}
              className="flex-1 bg-transparent text-body-md text-on-surface outline-none placeholder:text-outline"
            />
            {brandSearch && (
              <button onClick={() => setBrandSearch('')}>
                <span className="material-symbols-outlined text-outline text-[18px]">close</span>
              </button>
            )}
          </div>

          {/* Selected brands shown first */}
          {prefs.brands.length > 0 && !brandSearch && (
            <div className="flex flex-wrap gap-2 mb-2 pb-2 border-b border-outline-variant">
              {prefs.brands.sort().map((brand) => (
                <button
                  key={brand}
                  onClick={() => toggleArray('brands', brand)}
                  className="px-3 py-1.5 rounded-lg text-label-bold font-semibold active:scale-95 transition-transform border bg-secondary-container text-on-secondary-container border-secondary-container"
                >
                  {brand}
                </button>
              ))}
            </div>
          )}

          <div className="flex flex-wrap gap-2">
            {filteredBrands
              .filter((b) => !prefs.brands.includes(b))
              .map((brand) => (
                <button
                  key={brand}
                  onClick={() => toggleArray('brands', brand)}
                  className="px-3 py-1.5 rounded-lg text-label-bold font-semibold active:scale-95 transition-transform border border-outline-variant text-on-surface-variant"
                  style={{ backgroundColor: 'var(--surface-container-lowest)' }}
                >
                  {brand}
                </button>
              ))}
            {filteredBrands.length === 0 && (
              <p className="text-body-md text-outline italic">No brands match &ldquo;{brandSearch}&rdquo;</p>
            )}
          </div>
        </section>

        {/* Service affinity */}
        <section>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-label-bold font-semibold text-outline uppercase tracking-wider">Services I Need</h3>
            {prefs.services.length > 0 && (
              <span className="text-label-sm text-secondary font-semibold">{prefs.services.length} selected</span>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            {ALL_SERVICES.map((svc) => {
              const active = prefs.services.includes(svc);
              return (
                <button
                  key={svc}
                  onClick={() => toggleArray('services', svc)}
                  className={`px-3 py-1.5 rounded-lg text-label-bold font-semibold active:scale-95 transition-transform border ${
                    active
                      ? 'bg-primary-fixed text-on-primary-fixed border-primary-fixed'
                      : 'border-outline-variant text-on-surface-variant'
                  }`}
                  style={!active ? { backgroundColor: 'var(--surface-container-lowest)' } : undefined}
                >
                  {svc}
                </button>
              );
            })}
          </div>
        </section>

        {/* Save */}
        <button
          onClick={save}
          className="w-full flex items-center justify-center gap-2 py-4 bg-primary text-on-primary font-semibold rounded-xl active:scale-[0.98] transition-transform"
        >
          {saved ? (
            <>
              <span className="material-symbols-outlined text-[20px]" style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span>
              Saved!
            </>
          ) : (
            <>
              <span className="material-symbols-outlined text-[20px]">save</span>
              Save Preferences
            </>
          )}
        </button>
      </main>

      <BottomNav />
    </div>
  );
}
