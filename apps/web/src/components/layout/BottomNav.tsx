'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';

const BASE_NAV = [
  { href: '/', icon: 'search', label: 'Search', activeOn: ['/', '/results'] },
  { href: '/saved', icon: 'bookmark', label: 'Saved', activeOn: ['/saved'] },
  { href: '/vehicles/new', icon: 'directions_car', label: 'My Cars', activeOn: ['/vehicles'] },
];

export default function BottomNav() {
  const pathname = usePathname();
  const { isAuthenticated } = useAuth();
  const profileItem = isAuthenticated
    ? { href: '/profile', icon: 'person', label: 'Profile', activeOn: ['/profile'] }
    : { href: '/auth', icon: 'person', label: 'Sign in', activeOn: ['/auth'] };
  const NAV_ITEMS = [...BASE_NAV, profileItem];

  return (
    <nav
      className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[375px] z-50 border-t border-outline-variant card-shadow flex justify-around items-center py-2 px-2 pb-safe"
      style={{ backgroundColor: 'var(--surface)' }}
    >
      {NAV_ITEMS.map((item) => {
        const isActive = item.activeOn.some((path) =>
          path === '/' ? pathname === '/' : pathname.startsWith(path)
        );
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`flex flex-col items-center justify-center px-4 py-1 rounded-xl transition-all active:scale-90 duration-150 ${
              isActive
                ? 'bg-secondary-container text-on-secondary-container'
                : 'text-on-surface-variant hover:bg-surface-container-high'
            }`}
          >
            <span
              className="material-symbols-outlined"
              style={isActive ? { fontVariationSettings: "'FILL' 1" } : undefined}
            >
              {item.icon}
            </span>
            <span className="text-label-sm font-medium mt-0.5">{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
