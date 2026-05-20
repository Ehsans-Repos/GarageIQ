import type { GarageListItem } from "@garageiq/types";
import { ProfileCompletenessBadge } from "./profile-badge";
import { TrustChips } from "./trust-chips";

export function GarageCard({
  garage,
  onClick,
}: {
  garage: GarageListItem;
  onClick?: () => void;
}) {
  const loc = garage.location;
  const locationLabel = loc
    ? [loc.area, loc.emirate].filter(Boolean).join(", ")
    : "";

  return (
    <article
      role="button"
      tabIndex={0}
      onClick={onClick}
      onKeyDown={(e) => e.key === "Enter" && onClick?.()}
      className="cursor-pointer rounded-card border border-outline/20 bg-white p-4 shadow-sm transition hover:shadow-md dark:bg-surface-container"
    >
      <div className="mb-2 flex items-start justify-between gap-2">
        <h3 className="font-display text-lg font-semibold text-on-surface">{garage.name}</h3>
        <ProfileCompletenessBadge completeness={garage.profile_completeness} />
      </div>
      {locationLabel && (
        <p className="mb-2 text-sm text-on-surface-variant">{locationLabel}</p>
      )}
      <TrustChips
        trustScore={garage.scores?.trust_score}
        speedScore={garage.scores?.speed_score}
      />
      {garage.tags.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1">
          {garage.tags.slice(0, 3).map((t) => (
            <span
              key={`${t.tag_type}-${t.tag_value}`}
              className="rounded-chip bg-surface-container px-2 py-0.5 text-xs text-on-surface-variant"
            >
              {t.tag_value}
            </span>
          ))}
        </div>
      )}
      {garage.distance_km != null && (
        <p className="mt-2 text-xs text-on-surface-variant">
          {garage.distance_km.toFixed(1)} km away
        </p>
      )}
    </article>
  );
}
