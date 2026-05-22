'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { authedFetch } from '@/services/auth';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

const MAKES = [
  'Audi', 'Bentley', 'BMW', 'BYD', 'Cadillac', 'Chevrolet', 'Citroën',
  'Dodge', 'Ferrari', 'Ford', 'Genesis', 'GMC', 'Honda', 'Hyundai',
  'Infiniti', 'Isuzu', 'Jaguar', 'Jeep', 'Kia', 'Lamborghini', 'Land Rover',
  'Lexus', 'Maserati', 'Mazda', 'Mercedes-Benz', 'MG', 'Mini', 'Mitsubishi',
  'Nissan', 'Peugeot', 'Porsche', 'RAM', 'Renault', 'Rolls-Royce', 'Skoda',
  'Subaru', 'Suzuki', 'Tesla', 'Toyota', 'Volkswagen', 'Volvo',
];
const CURRENT_YEAR = new Date().getFullYear();
const YEARS = Array.from({ length: 25 }, (_, i) => String(CURRENT_YEAR - i));

const STEPS = ['Make', 'Model & Year', 'Mileage'];

export default function AddVehiclePage() {
  const router = useRouter();
  const { isAuthenticated } = useAuth();
  const [step, setStep] = useState(0);
  const [make, setMake] = useState('');
  const [model, setModel] = useState('');
  const [year, setYear] = useState('');
  const [mileage, setMileage] = useState('');
  const [saving, setSaving] = useState(false);
  const [makeSearch, setMakeSearch] = useState('');

  const canNext = [
    make !== '',
    model.trim() !== '' && year !== '',
    true,
  ][step];

  const next = async () => {
    if (step < 2) { setStep((s) => s + 1); return; }
    setSaving(true);
    const vehicleData = { make, model, year: parseInt(year, 10), mileage_km: mileage ? parseInt(mileage, 10) : undefined };
    localStorage.setItem('vehicle', JSON.stringify({ make, model, year, mileage }));
    if (isAuthenticated) {
      try {
        await authedFetch(`${API_BASE}/api/v1/vehicles`, {
          method: 'POST',
          body: JSON.stringify(vehicleData),
        });
      } catch {
        // localStorage already saved — non-fatal
      }
    }
    setSaving(false);
    router.push('/');
  };

  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: 'var(--surface)' }}>
      {/* Header */}
      <header className="sticky top-0 z-50 w-full max-w-[375px] mx-auto h-16 flex items-center justify-between px-container_margin border-b border-outline-variant card-shadow" style={{ backgroundColor: 'var(--surface)' }}>
        <button onClick={() => step === 0 ? router.back() : setStep((s) => s - 1)} className="active:scale-95 transition-transform">
          <span className="material-symbols-outlined text-primary">arrow_back</span>
        </button>
        <h1 className="font-manrope font-bold text-headline-md text-primary">Add Vehicle</h1>
        <button onClick={() => router.push('/')} className="text-label-bold font-semibold text-outline">
          Skip
        </button>
      </header>

      {/* Progress */}
      <div className="px-container_margin pt-4">
        <div className="flex gap-2">
          {STEPS.map((s, i) => (
            <div
              key={s}
              className={`flex-1 h-1 rounded-full transition-all ${i <= step ? 'bg-primary' : 'bg-outline-variant'}`}
            />
          ))}
        </div>
        <p className="text-label-sm text-on-surface-variant mt-2">Step {step + 1} of {STEPS.length} — {STEPS[step]}</p>
      </div>

      <main className="flex-1 px-container_margin pt-6 flex flex-col gap-stack_lg max-w-[375px] mx-auto w-full">
        {/* Step 0: Make */}
        {step === 0 && (
          <section className="flex flex-col gap-3">
            <h2 className="font-manrope font-semibold text-title-sm text-primary">What&apos;s the make?</h2>
            {/* Search bar */}
            <div className="flex items-center gap-2 px-3 py-2.5 rounded-xl border border-outline-variant" style={{ backgroundColor: 'var(--surface-container-lowest)' }}>
              <span className="material-symbols-outlined text-outline text-[18px]">search</span>
              <input
                type="text"
                placeholder="Search brand..."
                value={makeSearch}
                onChange={(e) => setMakeSearch(e.target.value)}
                className="flex-1 bg-transparent text-body-md text-on-surface outline-none placeholder:text-outline"
              />
              {makeSearch && (
                <button onClick={() => setMakeSearch('')}>
                  <span className="material-symbols-outlined text-outline text-[18px]">close</span>
                </button>
              )}
            </div>
            <div className="grid grid-cols-2 gap-2">
              {MAKES.filter((m) => m.toLowerCase().includes(makeSearch.toLowerCase())).map((m) => (
                <button
                  key={m}
                  onClick={() => { setMake(m); setMakeSearch(''); }}
                  className={`py-3 px-4 rounded-xl text-label-bold font-semibold active:scale-95 transition-transform border text-left ${
                    make === m
                      ? 'bg-primary text-on-primary border-primary'
                      : 'border-outline-variant text-on-surface'
                  }`}
                  style={make !== m ? { backgroundColor: 'var(--surface-container-lowest)' } : undefined}
                >
                  {m}
                </button>
              ))}
            </div>
          </section>
        )}

        {/* Step 1: Model + Year */}
        {step === 1 && (
          <section className="flex flex-col gap-stack_md">
            <h2 className="font-manrope font-semibold text-title-sm text-primary">Model & Year</h2>
            <div>
              <label className="text-label-bold font-semibold text-on-surface-variant mb-1.5 block">Model</label>
              <input
                type="text"
                value={model}
                onChange={(e) => setModel(e.target.value)}
                placeholder={`e.g. X5, C-Class, Corolla`}
                className="w-full h-12 px-4 rounded-lg border border-outline-variant text-body-md focus:outline-none focus:ring-1 focus:ring-secondary"
                style={{ backgroundColor: 'var(--surface-container-lowest)', color: 'var(--on-surface)' }}
              />
            </div>
            <div>
              <label className="text-label-bold font-semibold text-on-surface-variant mb-1.5 block">Year</label>
              <select
                value={year}
                onChange={(e) => setYear(e.target.value)}
                className="w-full h-12 px-4 rounded-lg border border-outline-variant text-body-md focus:outline-none focus:ring-1 focus:ring-secondary"
                style={{ backgroundColor: 'var(--surface-container-lowest)', color: 'var(--on-surface)' }}
              >
                <option value="">Select year</option>
                {YEARS.map((y) => <option key={y} value={y}>{y}</option>)}
              </select>
            </div>
          </section>
        )}

        {/* Step 2: Mileage */}
        {step === 2 && (
          <section className="flex flex-col gap-stack_md">
            <h2 className="font-manrope font-semibold text-title-sm text-primary">Approximate mileage?</h2>
            <p className="text-body-md text-on-surface-variant">This helps us suggest the right service intervals.</p>
            <div>
              <label className="text-label-bold font-semibold text-on-surface-variant mb-1.5 block">Mileage (km)</label>
              <input
                type="number"
                value={mileage}
                onChange={(e) => setMileage(e.target.value)}
                placeholder="e.g. 45000"
                className="w-full h-12 px-4 rounded-lg border border-outline-variant text-body-md focus:outline-none focus:ring-1 focus:ring-secondary"
                style={{ backgroundColor: 'var(--surface-container-lowest)', color: 'var(--on-surface)' }}
              />
            </div>

            {/* Summary card */}
            <div className="p-card_padding rounded-xl border border-outline-variant" style={{ backgroundColor: 'var(--surface-container-low)' }}>
              <p className="text-label-bold font-semibold text-outline uppercase tracking-wider mb-2">Your Vehicle</p>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-on-primary text-[20px]" style={{ fontVariationSettings: "'FILL' 1" }}>directions_car</span>
                </div>
                <div>
                  <p className="font-manrope font-semibold text-[15px] text-primary">{make} {model} {year}</p>
                  {mileage && <p className="text-label-sm text-on-surface-variant">{Number(mileage).toLocaleString()} km</p>}
                </div>
              </div>
            </div>
          </section>
        )}
      </main>

      {/* CTA */}
      <div className="px-container_margin pb-12 pt-4 max-w-[375px] mx-auto w-full">
        <button
          onClick={next}
          disabled={!canNext || saving}
          className="w-full flex items-center justify-center gap-2 py-4 bg-primary text-on-primary font-semibold rounded-xl active:scale-[0.98] transition-transform disabled:opacity-50"
        >
          {step < 2 ? (
            <>Next <span className="material-symbols-outlined text-[20px]">arrow_forward</span></>
          ) : (
            <>
              <span className="material-symbols-outlined text-[20px]" style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span>
              Save Vehicle
            </>
          )}
        </button>
      </div>
    </div>
  );
}
