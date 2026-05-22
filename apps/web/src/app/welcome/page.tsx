'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

const EMIRATES = ['Dubai', 'Abu Dhabi', 'Sharjah', 'Ajman', 'Ras Al Khaimah', 'Fujairah', 'Umm Al Quwain'];

export default function WelcomePage() {
  const router = useRouter();
  const [showPicker, setShowPicker] = useState(false);
  const [loading, setLoading] = useState(false);

  const useLocation = async () => {
    setLoading(true);
    try {
      const pos = await new Promise<GeolocationPosition>((resolve, reject) =>
        navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 8000 })
      );
      localStorage.setItem('location', JSON.stringify({
        lat: pos.coords.latitude,
        lng: pos.coords.longitude,
        strategy: 'gps',
      }));
      router.push('/');
    } catch {
      setShowPicker(true);
    } finally {
      setLoading(false);
    }
  };

  const setEmirate = (emirate: string) => {
    localStorage.setItem('location', JSON.stringify({ emirate, strategy: 'manual' }));
    router.push('/');
  };

  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: 'var(--surface)' }}>
      {/* Hero section */}
      <div className="flex-1 flex flex-col items-center justify-center px-container_margin text-center gap-stack_lg pt-16 pb-8">
        {/* Logo */}
        <div className="w-20 h-20 rounded-2xl bg-primary flex items-center justify-center card-shadow">
          <span className="material-symbols-outlined text-on-primary text-[40px]" style={{ fontVariationSettings: "'FILL' 1" }}>
            car_repair
          </span>
        </div>

        <div>
          <h1 className="font-manrope font-bold text-display-lg text-primary mb-2">GarageIQ</h1>
          <p className="text-body-lg text-on-surface-variant">Find the right garage for your exact car issue in the UAE.</p>
        </div>

        {/* Feature list */}
        <div className="w-full flex flex-col gap-3 text-left mt-4">
          {[
            { icon: 'psychology', text: 'AI-powered garage matching' },
            { icon: 'verified', text: 'Trust scores & verified reviews' },
            { icon: 'location_on', text: 'Area-based search across UAE' },
          ].map((f) => (
            <div key={f.icon} className="flex items-center gap-3 p-3 rounded-xl border border-outline-variant" style={{ backgroundColor: 'var(--surface-container-low)' }}>
              <span className="material-symbols-outlined text-secondary text-[22px]" style={{ fontVariationSettings: "'FILL' 1" }}>{f.icon}</span>
              <span className="text-body-md text-on-surface font-medium">{f.text}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Actions */}
      <div className="px-container_margin pb-12 flex flex-col gap-3">
        {!showPicker ? (
          <>
            <button
              onClick={useLocation}
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 py-4 bg-primary text-on-primary font-semibold rounded-xl active:scale-[0.98] transition-transform disabled:opacity-70"
            >
              {loading ? (
                <span className="material-symbols-outlined text-[20px]">progress_activity</span>
              ) : (
                <span className="material-symbols-outlined text-[20px]" style={{ fontVariationSettings: "'FILL' 1" }}>my_location</span>
              )}
              {loading ? 'Getting location...' : 'Use my location'}
            </button>
            <button
              onClick={() => setShowPicker(true)}
              className="w-full flex items-center justify-center gap-2 py-4 border-[1.5px] border-primary text-primary font-semibold rounded-xl active:scale-[0.98] transition-transform"
            >
              <span className="material-symbols-outlined text-[20px]">location_city</span>
              Set my emirate manually
            </button>
          </>
        ) : (
          <div className="flex flex-col gap-2">
            <p className="text-label-bold font-semibold text-outline uppercase tracking-wider mb-2">Select your emirate</p>
            {EMIRATES.map((emirate) => (
              <button
                key={emirate}
                onClick={() => setEmirate(emirate)}
                className="w-full flex items-center justify-between px-4 py-3.5 rounded-xl border border-outline-variant text-on-surface font-medium active:scale-[0.98] transition-transform"
                style={{ backgroundColor: 'var(--surface-container-lowest)' }}
              >
                {emirate}
                <span className="material-symbols-outlined text-outline text-[20px]">chevron_right</span>
              </button>
            ))}
          </div>
        )}
        <button onClick={() => router.push('/')} className="text-label-sm text-on-surface-variant text-center mt-2">
          Skip for now
        </button>
      </div>
    </div>
  );
}
