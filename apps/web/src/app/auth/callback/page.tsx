'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { setTokens } from '@/services/auth';
import { useAuth } from '@/contexts/AuthContext';

export default function AuthCallbackPage() {
  const router = useRouter();
  const { refresh } = useAuth();

  useEffect(() => {
    const hash = window.location.hash.slice(1);
    const params = new URLSearchParams(hash);
    const access_token = params.get('access_token');
    const refresh_token = params.get('refresh_token');

    if (access_token && refresh_token) {
      setTokens(access_token, refresh_token);
      refresh().then(() => router.replace('/'));
    } else {
      router.replace('/auth?error=oauth_failed');
    }
  }, [refresh, router]);

  return (
    <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: 'var(--surface)' }}>
      <div className="flex flex-col items-center gap-4">
        <span className="material-symbols-outlined text-secondary text-[40px]">progress_activity</span>
        <p className="text-on-surface-variant text-body-md">Signing you in…</p>
      </div>
    </div>
  );
}
