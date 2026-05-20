"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

const btnPrimary =
  "flex w-full items-center justify-center rounded-full bg-primary px-6 py-3 font-display text-sm font-semibold text-white transition hover:opacity-90";

const btnGhost =
  "flex w-full items-center justify-center rounded-full border border-outline bg-transparent px-6 py-3 font-display text-sm font-semibold text-on-surface transition hover:bg-surface-container";

export default function SplashPage() {
  const router = useRouter();

  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-6 text-center">
      <h1 className="font-display text-3xl font-bold text-primary">
        Find the right garage, not just a nearby one
      </h1>
      <p className="mt-4 max-w-sm text-on-surface-variant">
        AI-powered garage discovery for UAE car owners
      </p>
      <div className="mt-10 flex w-full max-w-xs flex-col gap-3">
        <Link href="/home" className={btnPrimary}>
          Start Searching
        </Link>
        <button type="button" className={btnGhost} onClick={() => router.push("/auth")}>
          Log In
        </button>
      </div>
    </div>
  );
}
