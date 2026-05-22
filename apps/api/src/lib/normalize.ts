// Canonical area and emirate name normalization.
// Text-match search depends on consistent spelling — raw Apify/Google data is noisy.

const EMIRATE_MAP: Record<string, string> = {
  dubai: 'Dubai',
  'abu dhabi': 'Abu Dhabi',
  abudhabi: 'Abu Dhabi',
  'abu-dhabi': 'Abu Dhabi',
  sharjah: 'Sharjah',
  ajman: 'Ajman',
  'ras al khaimah': 'Ras Al Khaimah',
  'ras-al-khaimah': 'Ras Al Khaimah',
  rak: 'Ras Al Khaimah',
  fujairah: 'Fujairah',
  'umm al quwain': 'Umm Al Quwain',
  'umm-al-quwain': 'Umm Al Quwain',
  uaq: 'Umm Al Quwain',
  'al ain': 'Abu Dhabi',
  'al-ain': 'Abu Dhabi',
  alain: 'Abu Dhabi',
};

// Common Dubai/UAE area variants → canonical form
const AREA_MAP: Record<string, string> = {
  // Al Quoz variants
  'al quoz': 'Al Quoz',
  'al-quoz': 'Al Quoz',
  alquoz: 'Al Quoz',
  'al qouz': 'Al Quoz',
  'al quoz industrial': 'Al Quoz',
  'al quoz 1': 'Al Quoz',
  'al quoz 2': 'Al Quoz',
  'al quoz 3': 'Al Quoz',
  'al quoz 4': 'Al Quoz',
  // Deira
  deira: 'Deira',
  'al rigga': 'Deira',
  'al muteena': 'Deira',
  naif: 'Deira',
  // Bur Dubai
  'bur dubai': 'Bur Dubai',
  karama: 'Bur Dubai',
  mankhool: 'Bur Dubai',
  // Al Barsha
  'al barsha': 'Al Barsha',
  'al-barsha': 'Al Barsha',
  albarsha: 'Al Barsha',
  'al barsha 1': 'Al Barsha',
  'al barsha 2': 'Al Barsha',
  // Jumeirah
  jumeirah: 'Jumeirah',
  'jumeirah 1': 'Jumeirah',
  'jumeirah 2': 'Jumeirah',
  'jumeirah 3': 'Jumeirah',
  jlt: 'Jumeirah Lake Towers',
  'jumeirah lake towers': 'Jumeirah Lake Towers',
  jvc: 'Jumeirah Village Circle',
  'jumeirah village circle': 'Jumeirah Village Circle',
  'jumeirah village triangle': 'Jumeirah Village Triangle',
  // Sheikh Zayed Road
  'sheikh zayed road': 'Sheikh Zayed Road',
  'szr': 'Sheikh Zayed Road',
  // DIP
  dip: 'Dubai Investment Park',
  'dubai investment park': 'Dubai Investment Park',
  'dip 1': 'Dubai Investment Park',
  'dip 2': 'Dubai Investment Park',
  // Industrial areas
  'al qusais': 'Al Qusais',
  'al-qusais': 'Al Qusais',
  'qusais': 'Al Qusais',
  'al rashidiya': 'Al Rashidiya',
  musaffah: 'Musaffah',
  'mussafah': 'Musaffah',
  'industrial area': 'Industrial Area',
  // Sharjah areas
  'al nahda': 'Al Nahda',
  'al-nahda': 'Al Nahda',
  'al nahdha': 'Al Nahda',
  rolla: 'Rolla',
  // Abu Dhabi areas
  'khalifa city': 'Khalifa City',
  'khalifah city': 'Khalifa City',
  'mohammed bin zayed city': 'Mohammed Bin Zayed City',
  'mbz': 'Mohammed Bin Zayed City',
  'al ain industrial': 'Al Ain',
  // Common misspellings
  'ras al khor': 'Ras Al Khor',
  'ras-al-khor': 'Ras Al Khor',
};

export function normalizeEmirate(raw: string | null | undefined): string {
  if (!raw) return 'Dubai';
  const key = raw.trim().toLowerCase();
  return EMIRATE_MAP[key] ?? raw.trim().replace(/\b\w/g, (c) => c.toUpperCase());
}

export function normalizeArea(raw: string | null | undefined): string {
  if (!raw) return '';
  const key = raw.trim().toLowerCase();
  return AREA_MAP[key] ?? raw.trim().replace(/\b\w/g, (c) => c.toUpperCase());
}
