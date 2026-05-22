'use client';

interface Props {
  src: string | null | undefined;
  alt: string;
}

export default function GarageHeroImage({ src, alt }: Props) {
  const fallback = `https://placehold.co/800x450/e9e7eb/74777f?text=${encodeURIComponent((alt ?? '').substring(0, 20))}`;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src ?? fallback}
      alt={alt}
      className="w-full h-full object-cover"
      onError={(e) => { (e.target as HTMLImageElement).src = fallback; }}
    />
  );
}
