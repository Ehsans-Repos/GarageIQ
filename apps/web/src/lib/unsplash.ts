export function unsplashUrl(seed: string, keywords = 'auto+workshop+garage', size = '800x450'): string {
  const slug = seed.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  return `https://source.unsplash.com/featured/${size}/?${keywords}&sig=${encodeURIComponent(slug)}`;
}

export function unsplashHeroUrl(seed: string): string {
  return unsplashUrl(seed, 'auto+workshop+car+garage', '1200x675');
}
