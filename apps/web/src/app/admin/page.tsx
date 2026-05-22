'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

const API = `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/api/v1/admin`;

const EMIRATES = ['Dubai', 'Abu Dhabi', 'Sharjah', 'Ajman', 'Ras Al Khaimah', 'Fujairah', 'Umm Al Quwain'];
const CATEGORIES = ['General Repair', 'Tyres & Wheels', 'AC Repair', 'Electrical & Diagnostics', 'Body & Paint', 'Oil Change', 'Transmission', 'Suspension', 'Korean Specialists', 'German Specialists', 'Japanese Specialists'];

function getAdminToken() {
  return typeof window !== 'undefined' ? localStorage.getItem('admin_token') ?? '' : '';
}

function adminFetch(path: string, init: RequestInit = {}) {
  return fetch(`${API}${path}`, {
    ...init,
    headers: { 'Content-Type': 'application/json', 'x-admin-token': getAdminToken(), ...(init.headers ?? {}) },
  });
}

interface Stats {
  garages: number;
  leads: { total: number; today: number; call: number; whatsapp: number };
  reviews: { scraped: number; user_submitted: number };
  favorites: number;
}

interface GarageRow {
  id: string; name: string; slug: string; image_url: string | null;
  primary_category: string | null; area: string | null; emirate: string | null;
  is_active: boolean; is_verified: boolean; profile_completeness: string;
  overall_score: number | null; has_ai_summary: boolean;
  review_count: number; favorite_count: number; lead_count: number;
  phone: string | null; whatsapp: string | null;
}

interface GarageForm {
  name: string;
  primary_category: string;
  phone: string;
  whatsapp: string;
  image_url: string;
  area: string;
  emirate: string;
  place_id: string;
  is_active: boolean;
  is_verified: boolean;
}

const emptyForm = (): GarageForm => ({
  name: '', primary_category: '', phone: '', whatsapp: '',
  image_url: '', area: '', emirate: 'Dubai', place_id: '', is_active: true, is_verified: false,
});

function GarageFormModal({
  title, form, setForm, onSave, onClose, saving,
}: {
  title: string;
  form: GarageForm;
  setForm: (f: GarageForm) => void;
  onSave: () => void;
  onClose: () => void;
  saving: boolean;
}) {
  const field = (key: keyof GarageForm, label: string, type = 'text', opts?: string[]) => (
    <div className="flex flex-col gap-1">
      <label className="text-label-sm text-on-surface-variant">{label}</label>
      {opts ? (
        <select
          value={form[key] as string}
          onChange={e => setForm({ ...form, [key]: e.target.value })}
          className="w-full px-3 py-2.5 rounded-xl border border-outline-variant text-on-surface outline-none focus:border-primary"
          style={{ backgroundColor: 'var(--surface-container-low)' }}
        >
          <option value="">— select —</option>
          {opts.map(o => <option key={o} value={o}>{o}</option>)}
        </select>
      ) : (
        <input
          type={type}
          value={form[key] as string}
          onChange={e => setForm({ ...form, [key]: e.target.value })}
          className="w-full px-3 py-2.5 rounded-xl border border-outline-variant text-on-surface outline-none focus:border-primary"
          style={{ backgroundColor: 'var(--surface-container-low)' }}
        />
      )}
    </div>
  );

  return (
    <div className="fixed inset-0 z-50 flex items-end" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }} onClick={onClose}>
      <div
        className="w-full max-w-[375px] mx-auto rounded-t-2xl p-5 flex flex-col gap-4 max-h-[90vh] overflow-y-auto"
        style={{ backgroundColor: 'var(--surface)' }}
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h3 className="font-manrope font-bold text-on-surface text-[16px]">{title}</h3>
          <button onClick={onClose}><span className="material-symbols-outlined text-outline">close</span></button>
        </div>

        {field('name', 'Garage Name *')}
        {field('primary_category', 'Category', 'text', CATEGORIES)}
        {field('emirate', 'Emirate', 'text', EMIRATES)}
        {field('area', 'Area / District')}
        {field('phone', 'Phone (e.g. +971501234567)')}
        {field('whatsapp', 'WhatsApp Number')}
        {field('image_url', 'Image URL (Cloudinary)')}
        {field('place_id', 'Google Place ID (ChIJ...)')}

        <div className="flex gap-4">
          <label className="flex items-center gap-2 text-label-sm text-on-surface cursor-pointer">
            <input type="checkbox" checked={form.is_active} onChange={e => setForm({ ...form, is_active: e.target.checked })} />
            Active
          </label>
          <label className="flex items-center gap-2 text-label-sm text-on-surface cursor-pointer">
            <input type="checkbox" checked={form.is_verified} onChange={e => setForm({ ...form, is_verified: e.target.checked })} />
            Verified
          </label>
        </div>

        {form.image_url && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={form.image_url} alt="preview" className="w-full h-28 object-cover rounded-xl" />
        )}

        <div className="flex gap-3 pb-2">
          <button onClick={onClose} className="flex-1 py-3 rounded-xl border border-outline-variant text-on-surface font-semibold active:scale-[0.98] transition-transform">Cancel</button>
          <button onClick={onSave} disabled={saving || !form.name.trim()} className="flex-1 py-3 rounded-xl bg-primary text-on-primary font-semibold active:scale-[0.98] transition-transform disabled:opacity-60">
            {saving ? 'Saving…' : 'Save'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function AdminPage() {
  const [authed, setAuthed] = useState(false);
  const [tokenInput, setTokenInput] = useState('');
  const [stats, setStats] = useState<Stats | null>(null);
  const [garages, setGarages] = useState<GarageRow[]>([]);
  const [tab, setTab] = useState<'dashboard' | 'garages'>('dashboard');
  const [editingImage, setEditingImage] = useState<{ id: string; url: string } | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  // Create modal
  const [showCreate, setShowCreate] = useState(false);
  const [createForm, setCreateForm] = useState<GarageForm>(emptyForm());

  // Edit modal
  const [editingGarage, setEditingGarage] = useState<GarageRow | null>(null);
  const [editForm, setEditForm] = useState<GarageForm>(emptyForm());

  async function login() {
    localStorage.setItem('admin_token', tokenInput);
    const res = await adminFetch('/stats');
    if (res.ok) { setAuthed(true); loadData(); }
    else { setError('Invalid token'); localStorage.removeItem('admin_token'); }
  }

  async function loadData() {
    const [sRes, gRes] = await Promise.all([adminFetch('/stats'), adminFetch('/garages')]);
    if (sRes.ok) setStats(await sRes.json());
    if (gRes.ok) setGarages(await gRes.json());
  }

  useEffect(() => {
    const t = getAdminToken();
    if (t) adminFetch('/stats').then(async r => {
      if (r.ok) {
        setAuthed(true);
        setStats(await r.json());
        const r2 = await adminFetch('/garages');
        if (r2.ok) setGarages(await r2.json());
      }
    });
  }, []);

  async function saveImage() {
    if (!editingImage) return;
    setSaving(true);
    const res = await adminFetch(`/garages/${editingImage.id}/image`, {
      method: 'PATCH', body: JSON.stringify({ image_url: editingImage.url }),
    });
    if (res.ok) {
      setGarages(g => g.map(r => r.id === editingImage.id ? { ...r, image_url: editingImage.url } : r));
      setEditingImage(null);
    }
    setSaving(false);
  }

  async function toggleActive(id: string) {
    const res = await adminFetch(`/garages/${id}/toggle-active`, { method: 'PATCH' });
    if (res.ok) {
      const { is_active } = await res.json();
      setGarages(g => g.map(r => r.id === id ? { ...r, is_active } : r));
    }
  }

  async function createGarage() {
    setSaving(true);
    const res = await adminFetch('/garages', {
      method: 'POST',
      body: JSON.stringify({
        name: createForm.name.trim(),
        primary_category: createForm.primary_category || undefined,
        phone: createForm.phone || undefined,
        whatsapp: createForm.whatsapp || undefined,
        image_url: createForm.image_url || undefined,
        area: createForm.area || undefined,
        emirate: createForm.emirate || undefined,
      }),
    });
    if (res.ok) {
      const { id } = await res.json();
      if (createForm.place_id && id) {
        await adminFetch(`/garages/${id}/place-id`, {
          method: 'PATCH', body: JSON.stringify({ place_id: createForm.place_id }),
        });
      }
      setShowCreate(false);
      setCreateForm(emptyForm());
      await loadData();
    }
    setSaving(false);
  }

  function openEdit(g: GarageRow) {
    setEditingGarage(g);
    setEditForm({
      name: g.name,
      primary_category: g.primary_category ?? '',
      phone: (g as any).phone ?? '',
      whatsapp: (g as any).whatsapp ?? '',
      image_url: g.image_url ?? '',
      area: g.area ?? '',
      emirate: g.emirate ?? 'Dubai',
      place_id: (g as any).place_id ?? '',
      is_active: g.is_active,
      is_verified: g.is_verified,
    });
  }

  async function saveEdit() {
    if (!editingGarage) return;
    setSaving(true);
    const [res, placeRes] = await Promise.all([
      adminFetch(`/garages/${editingGarage.id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          name: editForm.name.trim() || undefined,
          primary_category: editForm.primary_category || undefined,
          phone: editForm.phone || undefined,
          whatsapp: editForm.whatsapp || undefined,
          image_url: editForm.image_url || undefined,
          area: editForm.area || undefined,
          emirate: editForm.emirate || undefined,
          is_active: editForm.is_active,
          is_verified: editForm.is_verified,
        }),
      }),
      editForm.place_id
        ? adminFetch(`/garages/${editingGarage.id}/place-id`, {
            method: 'PATCH', body: JSON.stringify({ place_id: editForm.place_id }),
          })
        : Promise.resolve({ ok: true }),
    ]);
    if (res.ok && (placeRes as Response).ok) {
      setGarages(gs => gs.map(g => g.id === editingGarage.id
        ? { ...g, ...editForm, image_url: editForm.image_url || null, area: editForm.area || null, emirate: editForm.emirate || null }
        : g));
      setEditingGarage(null);
    }
    setSaving(false);
  }

  if (!authed) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: 'var(--surface)' }}>
        <div className="w-full max-w-[320px] mx-auto px-6 flex flex-col gap-4">
          <div className="flex items-center gap-2 mb-2">
            <span className="material-symbols-outlined text-primary text-[28px]">admin_panel_settings</span>
            <h1 className="font-manrope font-bold text-[20px] text-primary">GarageIQ Admin</h1>
          </div>
          <input
            type="password" placeholder="Admin token" value={tokenInput}
            onChange={e => setTokenInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && login()}
            className="w-full px-4 py-3 rounded-xl border border-outline-variant text-on-surface outline-none focus:border-primary"
            style={{ backgroundColor: 'var(--surface-container-low)' }}
          />
          {error && <p className="text-error text-label-sm">{error}</p>}
          <button onClick={login} className="w-full py-3 rounded-xl bg-primary text-on-primary font-semibold active:scale-[0.98] transition-transform">
            Sign in
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: 'var(--surface)' }}>
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-outline-variant card-shadow px-4 h-14 flex items-center justify-between" style={{ backgroundColor: 'var(--surface)' }}>
        <div className="flex items-center gap-2">
          <span className="material-symbols-outlined text-primary text-[22px]">admin_panel_settings</span>
          <span className="font-manrope font-bold text-primary text-[16px]">GarageIQ Admin</span>
        </div>
        <div className="flex items-center gap-1">
          <Link href="/" className="text-label-sm text-on-surface-variant px-3 py-1.5 rounded-lg hover:bg-surface-container transition-colors">← App</Link>
          <button onClick={() => { localStorage.removeItem('admin_token'); setAuthed(false); }} className="text-label-sm text-error px-3 py-1.5 rounded-lg hover:bg-error/10 transition-colors">Sign out</button>
        </div>
      </header>

      {/* Tabs */}
      <div className="border-b border-outline-variant px-4 flex gap-1" style={{ backgroundColor: 'var(--surface)' }}>
        {(['dashboard', 'garages'] as const).map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-4 py-3 text-label-bold font-semibold capitalize border-b-2 transition-colors ${tab === t ? 'border-primary text-primary' : 'border-transparent text-on-surface-variant'}`}>
            {t}
          </button>
        ))}
      </div>

      <main className="max-w-[375px] mx-auto px-4 py-4">
        {tab === 'dashboard' && stats && (
          <div className="flex flex-col gap-4">
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: 'Garages', value: stats.garages, icon: 'garage' },
                { label: 'Total Leads', value: stats.leads.total, icon: 'phone_in_talk' },
                { label: 'Leads Today', value: stats.leads.today, icon: 'trending_up' },
                { label: 'Favorites', value: stats.favorites, icon: 'favorite' },
              ].map(({ label, value, icon }) => (
                <div key={label} className="p-4 rounded-xl border border-outline-variant" style={{ backgroundColor: 'var(--surface-container-lowest)' }}>
                  <span className="material-symbols-outlined text-secondary text-[22px]">{icon}</span>
                  <p className="font-manrope font-bold text-[24px] text-on-surface mt-1">{value}</p>
                  <p className="text-label-sm text-on-surface-variant">{label}</p>
                </div>
              ))}
            </div>

            <div className="p-4 rounded-xl border border-outline-variant" style={{ backgroundColor: 'var(--surface-container-lowest)' }}>
              <h3 className="font-semibold text-on-surface mb-3">Lead Breakdown</h3>
              <div className="flex gap-4">
                <div className="flex-1 text-center p-3 rounded-lg" style={{ backgroundColor: 'var(--surface-container)' }}>
                  <p className="font-bold text-[20px] text-on-surface">{stats.leads.call}</p>
                  <p className="text-label-sm text-on-surface-variant">Call</p>
                </div>
                <div className="flex-1 text-center p-3 rounded-lg" style={{ backgroundColor: 'var(--surface-container)' }}>
                  <p className="font-bold text-[20px] text-on-surface">{stats.leads.whatsapp}</p>
                  <p className="text-label-sm text-on-surface-variant">WhatsApp</p>
                </div>
              </div>
            </div>

            <div className="p-4 rounded-xl border border-outline-variant" style={{ backgroundColor: 'var(--surface-container-lowest)' }}>
              <h3 className="font-semibold text-on-surface mb-3">Reviews</h3>
              <p className="text-body-md text-on-surface-variant">Scraped: <span className="font-semibold text-on-surface">{stats.reviews.scraped}</span></p>
              <p className="text-body-md text-on-surface-variant">User submitted: <span className="font-semibold text-on-surface">{stats.reviews.user_submitted}</span></p>
            </div>
          </div>
        )}

        {tab === 'garages' && (
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <p className="text-label-sm text-on-surface-variant">{garages.length} garages</p>
              <button
                onClick={() => { setCreateForm(emptyForm()); setShowCreate(true); }}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary text-on-primary text-label-bold font-semibold text-[12px] active:scale-95 transition-transform"
              >
                <span className="material-symbols-outlined text-[16px]">add</span>
                Add Garage
              </button>
            </div>

            {garages.map(g => (
              <div key={g.id} className="rounded-xl border border-outline-variant overflow-hidden" style={{ backgroundColor: 'var(--surface-container-lowest)' }}>
                {/* Image */}
                <div className="relative w-full h-28 bg-surface-container">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {g.image_url ? <img src={g.image_url} alt={g.name} className="w-full h-full object-cover" /> : (
                    <div className="w-full h-full flex items-center justify-center">
                      <span className="material-symbols-outlined text-outline text-[32px]">image</span>
                    </div>
                  )}
                  <div className="absolute top-2 right-2 flex gap-1">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${g.is_active ? 'bg-green-500 text-white' : 'bg-outline text-on-surface'}`}>
                      {g.is_active ? 'Active' : 'Inactive'}
                    </span>
                    {g.is_verified && <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-primary text-on-primary">Verified</span>}
                  </div>
                </div>

                <div className="p-3 flex flex-col gap-2">
                  <div>
                    <p className="font-manrope font-semibold text-[14px] text-on-surface">{g.name}</p>
                    <p className="text-label-sm text-on-surface-variant">{g.area}, {g.emirate} · {g.primary_category}</p>
                  </div>

                  <div className="flex gap-3 text-label-sm text-on-surface-variant">
                    <span><span className="font-semibold text-on-surface">{g.review_count}</span> reviews</span>
                    <span><span className="font-semibold text-on-surface">{g.lead_count}</span> leads</span>
                    <span><span className="font-semibold text-on-surface">{g.favorite_count}</span> saves</span>
                  </div>

                  <div className="flex items-center gap-1 flex-wrap">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${g.profile_completeness === 'enriched' || g.profile_completeness === 'full' ? 'bg-green-100 text-green-700' : 'bg-surface-container text-on-surface-variant'}`}>
                      {g.profile_completeness}
                    </span>
                    {g.has_ai_summary && <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-secondary-fixed text-on-secondary-fixed">AI summary ✓</span>}
                    {g.overall_score !== null && <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-primary-fixed text-on-primary-fixed">Score: {(g.overall_score * 100).toFixed(0)}</span>}
                  </div>

                  <div className="flex gap-2">
                    <button onClick={() => openEdit(g)}
                      className="flex-1 py-2 rounded-lg text-label-bold font-semibold text-[12px] border border-outline-variant text-on-surface active:scale-95 transition-transform">
                      Edit
                    </button>
                    <button onClick={() => setEditingImage({ id: g.id, url: g.image_url ?? '' })}
                      className="flex-1 py-2 rounded-lg text-label-bold font-semibold text-[12px] border border-outline-variant text-on-surface active:scale-95 transition-transform">
                      Image URL
                    </button>
                    <button onClick={() => toggleActive(g.id)}
                      className={`flex-1 py-2 rounded-lg text-label-bold font-semibold text-[12px] border active:scale-95 transition-transform ${g.is_active ? 'border-error/40 text-error' : 'border-green-500/40 text-green-600'}`}>
                      {g.is_active ? 'Deactivate' : 'Activate'}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Image edit modal */}
      {editingImage && (
        <div className="fixed inset-0 z-50 flex items-end" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }} onClick={() => setEditingImage(null)}>
          <div className="w-full max-w-[375px] mx-auto rounded-t-2xl p-6 flex flex-col gap-4" style={{ backgroundColor: 'var(--surface)' }} onClick={e => e.stopPropagation()}>
            <h3 className="font-manrope font-bold text-on-surface">Update Image URL</h3>
            <input
              type="url" value={editingImage.url} placeholder="https://res.cloudinary.com/..."
              onChange={e => setEditingImage({ ...editingImage, url: e.target.value })}
              className="w-full px-4 py-3 rounded-xl border border-outline-variant text-on-surface text-body-md outline-none focus:border-primary"
              style={{ backgroundColor: 'var(--surface-container-low)' }}
            />
            {editingImage.url && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={editingImage.url} alt="preview" className="w-full h-36 object-cover rounded-xl" />
            )}
            <div className="flex gap-3">
              <button onClick={() => setEditingImage(null)} className="flex-1 py-3 rounded-xl border border-outline-variant text-on-surface font-semibold active:scale-[0.98] transition-transform">Cancel</button>
              <button onClick={saveImage} disabled={saving} className="flex-1 py-3 rounded-xl bg-primary text-on-primary font-semibold active:scale-[0.98] transition-transform disabled:opacity-60">
                {saving ? 'Saving…' : 'Save'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create garage modal */}
      {showCreate && (
        <GarageFormModal
          title="Add New Garage"
          form={createForm}
          setForm={setCreateForm}
          onSave={createGarage}
          onClose={() => setShowCreate(false)}
          saving={saving}
        />
      )}

      {/* Edit garage modal */}
      {editingGarage && (
        <GarageFormModal
          title={`Edit: ${editingGarage.name}`}
          form={editForm}
          setForm={setEditForm}
          onSave={saveEdit}
          onClose={() => setEditingGarage(null)}
          saving={saving}
        />
      )}
    </div>
  );
}
