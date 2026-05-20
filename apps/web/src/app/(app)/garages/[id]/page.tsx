"use client";

import { useParams, useRouter } from "next/navigation";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { Button, ProfileCompletenessBadge, TrustChips } from "@garageiq/ui";
function whatsAppUrl(phone: string) {
  return `https://wa.me/${phone.replace(/\D/g, "")}`;
}
import { garageService } from "@/services/garage.service";
import { leadService } from "@/services/lead.service";
import { useAuthStore } from "@/stores/auth-store";

export default function GarageDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const token = useAuthStore((s) => s.accessToken);
  const qc = useQueryClient();

  const { data: garage, isLoading } = useQuery({
    queryKey: ["garage", id],
    queryFn: () => garageService.getById(id, token),
  });

  const favoriteMutation = useMutation({
    mutationFn: async () => {
      if (!token) throw new Error("Login required");
      if (garage?.is_favorited) return garageService.unfavorite(id, token);
      return garageService.favorite(id, token);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["garage", id] }),
  });

  async function trackLead(type: "call" | "whatsapp") {
    await leadService.create(
      { garage_id: id, lead_type: type, source_surface: "garage_detail" },
      token,
    );
  }

  if (isLoading || !garage) {
    return <p className="p-6 text-center">Loading garage...</p>;
  }

  const loc = garage.location;
  const mapUrl =
    loc &&
    `https://www.google.com/maps?q=${loc.latitude},${loc.longitude}`;

  return (
    <div className="pb-8">
      <div className="bg-primary px-4 py-6 text-white">
        <button type="button" onClick={() => router.back()} className="mb-4">
          <span className="material-symbols-outlined">arrow_back</span>
        </button>
        <div className="flex items-start justify-between gap-2">
          <h1 className="font-display text-2xl font-bold">{garage.name}</h1>
          <ProfileCompletenessBadge completeness={garage.profile_completeness} />
        </div>
        {loc && (
          <p className="mt-2 text-sm opacity-90">
            {[loc.area, loc.emirate].filter(Boolean).join(", ")}
          </p>
        )}
      </div>

      <div className="px-4 py-4">
        <TrustChips
          trustScore={garage.scores?.trust_score}
          speedScore={garage.scores?.speed_score}
        />

        {garage.tags.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {garage.tags.map((t) => (
              <span key={`${t.tag_type}-${t.tag_value}`} className="rounded-chip bg-surface-container px-3 py-1 text-sm">
                {t.tag_value}
              </span>
            ))}
          </div>
        )}

        {garage.services && garage.services.length > 0 && (
          <section className="mt-6">
            <h2 className="font-display font-semibold">Services</h2>
            <p className="mt-2 text-sm text-on-surface-variant">{garage.services.join(" · ")}</p>
          </section>
        )}

        {mapUrl && (
          <a
            href={mapUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6 block rounded-card bg-surface-container p-4 text-center text-secondary"
          >
            View on map
          </a>
        )}

        <div className="mt-8 flex gap-3">
          {garage.phone && (
            <a
              href={`tel:${garage.phone}`}
              onClick={() => trackLead("call")}
              className="flex flex-1 items-center justify-center gap-2 rounded-full bg-primary py-3 text-white"
            >
              <span className="material-symbols-outlined">call</span>
              Call
            </a>
          )}
          {garage.whatsapp && (
            <a
              href={whatsAppUrl(garage.whatsapp)}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackLead("whatsapp")}
              className="flex flex-1 items-center justify-center gap-2 rounded-full bg-[#25D366] py-3 text-white"
            >
              WhatsApp
            </a>
          )}
        </div>

        <div className="mt-4 flex flex-col gap-2">
          <Button
            variant="ghost"
            className="w-full"
            onClick={() => favoriteMutation.mutate()}
            disabled={!token}
          >
            {garage.is_favorited ? "Remove from saved" : "Save garage"}
          </Button>
          <Link href={`/reviews/new?garage_id=${id}`}>
            <Button variant="secondary" className="w-full">
              Write a review
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
