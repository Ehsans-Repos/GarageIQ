"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const nav = [
  { href: "/home", label: "Search", icon: "search" },
  { href: "/saved", label: "Saved", icon: "bookmark" },
  { href: "/vehicles", label: "Cars", icon: "directions_car" },
  { href: "/profile", label: "Profile", icon: "person" },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const hideNav = pathname === "/" || pathname.startsWith("/auth") || pathname.startsWith("/onboarding");

  return (
    <div className="mx-auto flex min-h-screen max-w-lg flex-col">
      <main className="flex-1 pb-20">{children}</main>
      {!hideNav && (
        <nav className="fixed bottom-0 left-0 right-0 mx-auto max-w-lg border-t border-outline/20 bg-white/95 backdrop-blur dark:bg-[#1a1c1e]/95">
          <ul className="flex justify-around py-2">
            {nav.map((item) => {
              const active = pathname.startsWith(item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={`flex flex-col items-center gap-0.5 px-3 py-1 text-xs ${
                      active ? "text-secondary font-semibold" : "text-on-surface-variant"
                    }`}
                  >
                    <span className="material-symbols-outlined text-xl">{item.icon}</span>
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      )}
    </div>
  );
}
