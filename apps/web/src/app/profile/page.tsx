'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import BottomNav from '@/components/layout/BottomNav';
import ThemeToggle from '@/components/theme/ThemeToggle';
import { useAuth } from '@/contexts/AuthContext';
import { authedFetch } from '@/services/auth';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

interface Vehicle {
  id: string;
  make: string;
  model: string;
  year: number;
  trim?: string;
}

export default function ProfilePage() {
  const router = useRouter();
  const { user, isAuthenticated, loading, logout } = useAuth();
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [savedCount, setSavedCount] = useState(0);
  const [vehiclesLoading, setVehiclesLoading] = useState(false);

  useEffect(() => {
    if (loading) return;
    if (!isAuthenticated) {
      router.replace('/auth');
      return;
    }
    const fetchData = async () => {
      setVehiclesLoading(true);
      try {
        const [vRes, fRes] = await Promise.all([
          authedFetch(`${API_BASE}/api/v1/vehicles`),
          authedFetch(`${API_BASE}/api/v1/favorites`),
        ]);
        if (vRes.ok) setVehicles(await vRes.json());
        if (fRes.ok) {
          const favs = await fRes.json();
          setSavedCount(favs.length);
        }
      } catch { /* ignore */ }
      setVehiclesLoading(false);
    };
    fetchData();
  }, [isAuthenticated, loading, router]);

  function handleLogout() {
    logout();
    router.push('/');
  }

  const initials = user?.email
    ? user.email.slice(0, 2).toUpperCase()
    : '??';

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: 'var(--surface)' }}>
        <span className="material-symbols-outlined text-secondary text-[40px]">progress_activity</span>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-24" style={{ backgroundColor: 'var(--surface)' }}>
      {/* Header */}
      <header className="sticky top-0 z-50 w-full max-w-[375px] mx-auto h-16 flex items-center justify-between px-container_margin border-b border-outline-variant card-shadow" style={{ backgroundColor: 'var(--surface)' }}>
        <h1 className="font-manrope font-bold text-headline-md text-primary">Profile</h1>
        <ThemeToggle />
      </header>

      <main className="max-w-[375px] mx-auto px-container_margin pt-6 flex flex-col gap-5">
        {/* Avatar + email */}
        <div className="flex items-center gap-4 p-4 rounded-2xl border border-outline-variant" style={{ backgroundColor: 'var(--surface-container-lowest)' }}>
          <div className="w-14 h-14 rounded-full bg-primary flex items-center justify-center shrink-0">
            <span className="font-manrope font-bold text-on-primary text-[20px]">{initials}</span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-manrope font-bold text-on-surface text-[16px] truncate">{user?.email ?? 'Unknown'}</p>
            <p className="text-label-sm text-on-surface-variant mt-0.5">GarageIQ Member</p>
          </div>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-2 gap-3">
          <Link href="/saved" className="flex flex-col items-center justify-center p-4 rounded-xl border border-outline-variant gap-1 active:scale-95 transition-transform" style={{ backgroundColor: 'var(--surface-container-lowest)' }}>
            <span className="material-symbols-outlined text-primary text-[26px]" style={{ fontVariationSettings: "'FILL' 1" }}>bookmark</span>
            <p className="font-manrope font-bold text-on-surface text-[22px]">{savedCount}</p>
            <p className="text-label-sm text-on-surface-variant">Saved Garages</p>
          </Link>
          <Link href="/vehicles/new" className="flex flex-col items-center justify-center p-4 rounded-xl border border-outline-variant gap-1 active:scale-95 transition-transform" style={{ backgroundColor: 'var(--surface-container-lowest)' }}>
            <span className="material-symbols-outlined text-secondary text-[26px]" style={{ fontVariationSettings: "'FILL' 1" }}>directions_car</span>
            <p className="font-manrope font-bold text-on-surface text-[22px]">{vehicles.length}</p>
            <p className="text-label-sm text-on-surface-variant">My Cars</p>
          </Link>
        </div>

        {/* Vehicles list */}
        {vehicles.length > 0 && (
          <div className="flex flex-col gap-2">
            <p className="text-label-bold font-semibold text-outline uppercase tracking-wider text-[11px]">My Vehicles</p>
            {vehicles.map((v) => (
              <div key={v.id} className="flex items-center gap-3 p-3 rounded-xl border border-outline-variant" style={{ backgroundColor: 'var(--surface-container-lowest)' }}>
                <div className="w-9 h-9 rounded-full flex items-center justify-center shrink-0" style={{ backgroundColor: 'var(--secondary-fixed)' }}>
                  <span className="material-symbols-outlined text-on-secondary-fixed text-[18px]">directions_car</span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-on-surface text-[14px]">{v.year} {v.make} {v.model}</p>
                  {v.trim && <p className="text-label-sm text-on-surface-variant">{v.trim}</p>}
                </div>
              </div>
            ))}
            {vehiclesLoading && (
              <p className="text-label-sm text-on-surface-variant text-center py-2">Loading…</p>
            )}
          </div>
        )}

        {/* Menu items */}
        <div className="flex flex-col gap-2">
          <p className="text-label-bold font-semibold text-outline uppercase tracking-wider text-[11px]">Account</p>
          <Link href="/preferences" className="flex items-center gap-3 p-4 rounded-xl border border-outline-variant active:bg-surface-container transition-colors" style={{ backgroundColor: 'var(--surface-container-lowest)' }}>
            <span className="material-symbols-outlined text-on-surface-variant text-[22px]">tune</span>
            <span className="flex-1 text-on-surface font-medium text-[14px]">Service Preferences</span>
            <span className="material-symbols-outlined text-outline text-[18px]">chevron_right</span>
          </Link>
          <Link href="/vehicles/new" className="flex items-center gap-3 p-4 rounded-xl border border-outline-variant active:bg-surface-container transition-colors" style={{ backgroundColor: 'var(--surface-container-lowest)' }}>
            <span className="material-symbols-outlined text-on-surface-variant text-[22px]">add_circle</span>
            <span className="flex-1 text-on-surface font-medium text-[14px]">Add a Vehicle</span>
            <span className="material-symbols-outlined text-outline text-[18px]">chevron_right</span>
          </Link>
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 p-4 rounded-xl border border-error/30 w-full text-left active:bg-error/5 transition-colors"
            style={{ backgroundColor: 'var(--surface-container-lowest)' }}
          >
            <span className="material-symbols-outlined text-error text-[22px]">logout</span>
            <span className="flex-1 text-error font-medium text-[14px]">Sign out</span>
          </button>
        </div>

        {/* App version */}
        <p className="text-label-sm text-outline text-center pb-2">GarageIQ v0.1.0 · UAE</p>
      </main>

      <BottomNav />
    </div>
  );
}
