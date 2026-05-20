"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { Button, Input } from "@garageiq/ui";
import { vehicleService } from "@/services/vehicle.service";
import { useAuthStore } from "@/stores/auth-store";

const CHIPS = ["AC Repair", "Tyres", "Oil Change", "BMW", "Budget"];

export default function HomePage() {
  const router = useRouter();
  const token = useAuthStore((s) => s.accessToken);
  const [query, setQuery] = useState("");

  const { data: vehicles } = useQuery({
    queryKey: ["vehicles", token],
    queryFn: () => (token ? vehicleService.list(token) : []),
    enabled: !!token,
  });

  const primary = vehicles?.find((v) => v.is_primary) ?? vehicles?.[0];

  function search(q: string) {
    if (!q.trim()) return;
    router.push(`/search?q=${encodeURIComponent(q)}`);
  }

  return (
    <div className="px-4 py-6">
      <header className="mb-6">
        <h1 className="font-display text-2xl font-bold text-primary">GarageIQ</h1>
        <p className="text-sm text-on-surface-variant">Smart garage discovery for UAE</p>
      </header>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          search(query);
        }}
        className="relative"
      >
        <Input
          placeholder='Try "BMW AC repair in Al Quoz"'
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="pr-12"
        />
        <button
          type="submit"
          className="absolute right-3 top-1/2 -translate-y-1/2 text-secondary"
          aria-label="Search"
        >
          <span className="material-symbols-outlined">search</span>
        </button>
      </form>

      {primary && (
        <div className="mt-4 rounded-card bg-primary-container/10 p-4">
          <p className="text-xs text-on-surface-variant">Your vehicle</p>
          <p className="font-display font-semibold">
            {primary.year} {primary.make} {primary.model}
          </p>
        </div>
      )}

      <div className="mt-6 flex gap-2 overflow-x-auto pb-2">
        {CHIPS.map((chip) => (
          <button
            key={chip}
            type="button"
            onClick={() => search(chip)}
            className="shrink-0 rounded-chip bg-surface-container px-4 py-2 text-sm"
          >
            {chip}
          </button>
        ))}
      </div>

      <section className="mt-8">
        <h2 className="mb-3 font-display font-semibold">Popular in Dubai</h2>
        <Button variant="ghost" className="w-full" onClick={() => search("AC repair Al Quoz")}>
          Best AC repair in Al Quoz
        </Button>
      </section>
    </div>
  );
}
