'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { sendOtp, verifyOtp } from '@/services/auth';
import { useAuth } from '@/contexts/AuthContext';

export default function AuthPage() {
  const router = useRouter();
  const { refresh } = useAuth();
  const [step, setStep] = useState<'email' | 'otp'>('email');
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSendOtp(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await sendOtp(email);
      setStep('otp');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleVerifyOtp(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await verifyOtp(email, otp);
      await refresh();
      router.replace('/');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  const handleGoogleAuth = () => {
    const base = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
    window.location.href = `${base}/api/v1/auth/google`;
  };

  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: 'var(--surface)' }}>
      <header className="sticky top-0 z-50 h-16 flex items-center justify-between px-container_margin border-b border-outline-variant" style={{ backgroundColor: 'var(--surface)' }}>
        <button onClick={() => router.back()} className="active:scale-95 transition-transform">
          <span className="material-symbols-outlined text-primary">arrow_back</span>
        </button>
        <h1 className="font-manrope font-bold text-headline-md text-primary">Sign In</h1>
        <div className="w-6" />
      </header>

      <main className="flex-1 px-container_margin pt-8 flex flex-col gap-6 max-w-[375px] mx-auto w-full">
        <div className="flex flex-col gap-2">
          <h2 className="font-manrope font-bold text-[22px] text-on-surface">
            {step === 'email' ? 'Enter your email' : 'Check your email'}
          </h2>
          <p className="text-body-md text-on-surface-variant">
            {step === 'email'
              ? "We'll send you a one-time code to sign in."
              : `We sent a 6-digit code to ${email}. Enter it below.`}
          </p>
        </div>

        {step === 'email' ? (
          <form onSubmit={handleSendOtp} className="flex flex-col gap-4">
            <input
              type="email"
              required
              autoFocus
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-outline-variant text-on-surface text-body-md outline-none focus:border-primary transition-colors"
              style={{ backgroundColor: 'var(--surface-container-low)' }}
            />
            {error && <p className="text-error text-label-sm">{error}</p>}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-primary text-on-primary font-semibold text-label-bold active:scale-[0.98] transition-transform disabled:opacity-60"
            >
              {loading ? 'Sending…' : 'Send Code'}
            </button>

            <div className="flex items-center gap-3 my-1">
              <div className="flex-1 h-px bg-outline-variant" />
              <span className="text-label-sm text-on-surface-variant">or</span>
              <div className="flex-1 h-px bg-outline-variant" />
            </div>

            <button
              type="button"
              onClick={handleGoogleAuth}
              className="w-full py-3 rounded-xl border-[1.5px] border-outline-variant text-on-surface font-semibold text-label-bold active:scale-[0.98] transition-transform flex items-center justify-center gap-2"
              style={{ backgroundColor: 'var(--surface-container-low)' }}
            >
              <span className="material-symbols-outlined text-[18px]">language</span>
              Continue with Google
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp} className="flex flex-col gap-4">
            <input
              type="text"
              required
              autoFocus
              inputMode="numeric"
              maxLength={6}
              placeholder="000000"
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
              className="w-full px-4 py-3 rounded-xl border border-outline-variant text-on-surface text-body-md outline-none focus:border-primary transition-colors text-center text-[24px] tracking-widest"
              style={{ backgroundColor: 'var(--surface-container-low)' }}
            />
            {error && <p className="text-error text-label-sm">{error}</p>}
            <button
              type="submit"
              disabled={loading || otp.length !== 6}
              className="w-full py-3 rounded-xl bg-primary text-on-primary font-semibold text-label-bold active:scale-[0.98] transition-transform disabled:opacity-60"
            >
              {loading ? 'Verifying…' : 'Verify Code'}
            </button>
            <button
              type="button"
              onClick={() => { setStep('email'); setOtp(''); setError(''); }}
              className="text-center text-label-bold text-on-surface-variant underline"
            >
              Use a different email
            </button>
          </form>
        )}
      </main>
    </div>
  );
}
