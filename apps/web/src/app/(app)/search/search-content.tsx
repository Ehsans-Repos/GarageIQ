"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { GarageCard } from "@garageiq/ui";
import { searchService } from "@/services/search.service";
import { useAuthStore } from "@/stores/auth-store";

export function SearchContent() {
  const params = useSearchParams();
  const router = useRouter();
  const q = params.get("q") ?? "";
  const token = useAuthStore((s) => s.accessToken);

  const { data, isLoading, error } = useQuery({
    queryKey: ["search", q],
    queryFn: () => searchService.query({ query: q, page: 1, limit: 20 }, token),
    enabled: !!q,
  });

  return (
    <div className="px-4 py-6">
      <h1 className="font-display text-xl font-bold">Search results</h1>
      {q && <p className="mt-1 text-sm text-on-surface-variant">for &ldquo;{q}&rdquo;</p>}
      {isLoading && <p className="mt-8 text-center text-on-surface-variant">Searching...</p>}
      {error && <p className="mt-8 text-center text-error">Search failed. Try again.</p>}
      {data && data.results.length === 0 && (
        <p className="mt-8 text-center text-on-surface-variant">No garages found.</p>
      )}
      <div className="mt-6 flex flex-col gap-4">
        {data?.results.map((garage) => (
          <GarageCard
            key={garage.id}
            garage={garage}
            onClick={() => router.push(`/garages/${garage.id}`)}
          />
        ))}
      </div>
    </div>
  );
}
