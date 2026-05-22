const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
const BASE = `${API_BASE}/api/v1/auth`;

const TOKEN_KEY = 'giq_access_token';
const REFRESH_KEY = 'giq_refresh_token';

export function getToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(TOKEN_KEY);
}

export function setTokens(accessToken: string, refreshToken: string) {
  localStorage.setItem(TOKEN_KEY, accessToken);
  localStorage.setItem(REFRESH_KEY, refreshToken);
}

export function clearTokens() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(REFRESH_KEY);
}

export async function sendOtp(email: string) {
  const res = await fetch(`${BASE}/signup`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email }),
  });
  if (!res.ok) throw new Error((await res.json()).message ?? 'Failed to send OTP');
  return res.json();
}

export async function verifyOtp(email: string, token: string) {
  const res = await fetch(`${BASE}/verify-otp`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, token }),
  });
  if (!res.ok) throw new Error((await res.json()).message ?? 'Invalid OTP');
  const data = await res.json();
  setTokens(data.access_token, data.refresh_token);
  return data;
}

export async function refreshTokens() {
  const refresh_token = typeof window !== 'undefined' ? localStorage.getItem(REFRESH_KEY) : null;
  if (!refresh_token) return null;
  const res = await fetch(`${BASE}/refresh`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refresh_token }),
  });
  if (!res.ok) { clearTokens(); return null; }
  const data = await res.json();
  setTokens(data.access_token, data.refresh_token);
  return data;
}

export async function getMe() {
  const token = getToken();
  if (!token) return null;
  const res = await fetch(`${BASE}/me`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (res.status === 401) {
    const refreshed = await refreshTokens();
    if (!refreshed) return null;
    const r2 = await fetch(`${BASE}/me`, {
      headers: { Authorization: `Bearer ${refreshed.access_token}` },
    });
    if (!r2.ok) return null;
    return r2.json();
  }
  if (!res.ok) return null;
  return res.json();
}

export async function authedFetch(url: string, init: RequestInit = {}): Promise<Response> {
  const token = getToken();
  const headers = {
    ...(init.headers || {}),
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
  const res = await fetch(url, { ...init, headers });
  if (res.status === 401) {
    const refreshed = await refreshTokens();
    if (!refreshed) return res;
    const headers2 = { ...headers, Authorization: `Bearer ${refreshed.access_token}` };
    return fetch(url, { ...init, headers: headers2 });
  }
  return res;
}
