"use client";

import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { GarageCard } from "@garageiq/ui";
import { favoriteService } from "@/services/favorite.service";
import { useAuthStore } from "@/stores/auth-store";

export default function SavedPage() {
  const router = useRouter();
  const token = useAuthStore((s) => s.accessToken);

  const { data, isLoading } = useQuery({
    queryKey: ["favorites", token],
    queryFn: () => favoriteService.list(token!),
    enabled: !!token,
  });

  if (!token) {
    return (
      <div className="p-6 text-center">
        <p>Log in to see saved garages</p>
        <button type="button" className="mt-4 text-secondary" onClick={() => router.push("/auth")}>
          Log in
        </button>
      </div>
    );
  }

  return (
    <div className="px-4 py-6">
      <h1 className="font-display text-2xl font-bold">Saved garages</h1>
      {isLoading && <p className="mt-8 text-center">Loading...</p>}
      <div className="mt-6 flex flex-col gap-4">
        {data?.map((f) => (
          <GarageCard
            key={f.id}
            garage={f.garage}
            onClick={() => router.push(`/garages/${f.garage_id}`)}
          />
        ))}
        {data?.length === 0 && !isLoading && (
          <p className="text-center text-on-surface-variant">No saved garages yet</p>
        )}
      </div>
    </div>
  );
}
