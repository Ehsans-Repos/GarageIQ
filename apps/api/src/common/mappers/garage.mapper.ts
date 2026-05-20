import type { Garage, GarageLocation, GarageScore, GarageTag } from "@prisma/client";

type GarageWithRelations = Garage & {
  location: GarageLocation | null;
  scores: GarageScore | null;
  tags: GarageTag[];
  services?: { serviceName: string }[];
  brandSpecializations?: { brandName: string }[];
  reviews?: { rating: { toNumber?: () => number } | number }[];
  _count?: { reviews: number };
};

export function mapGarageListItem(
  garage: GarageWithRelations,
  extras?: { distance_km?: number; is_favorited?: boolean },
) {
  const avgRating =
    garage.reviews && garage.reviews.length > 0
      ? garage.reviews.reduce((s, r) => {
          const n = typeof r.rating === "object" && "toNumber" in r.rating
            ? (r.rating as { toNumber: () => number }).toNumber()
            : Number(r.rating);
          return s + n;
        }, 0) / garage.reviews.length
      : null;

  return {
    id: garage.id,
    name: garage.name,
    slug: garage.slug,
    phone: garage.phone,
    whatsapp: garage.whatsapp,
    primary_category: garage.primaryCategory,
    location: garage.location
      ? {
          address_line: garage.location.addressLine,
          area: garage.location.area,
          city: garage.location.city,
          emirate: garage.location.emirate,
          country: garage.location.country,
          latitude: Number(garage.location.latitude),
          longitude: Number(garage.location.longitude),
        }
      : null,
    scores: garage.scores
      ? {
          trust_score: garage.scores.trustScore ? Number(garage.scores.trustScore) : null,
          speed_score: garage.scores.speedScore ? Number(garage.scores.speedScore) : null,
          price_score: garage.scores.priceScore ? Number(garage.scores.priceScore) : null,
          review_confidence_score: garage.scores.reviewConfidenceScore
            ? Number(garage.scores.reviewConfidenceScore)
            : null,
          overall_score: garage.scores.overallScore ? Number(garage.scores.overallScore) : null,
        }
      : null,
    tags: garage.tags
      .filter((t) => !t.confidenceScore || Number(t.confidenceScore) >= 0.5)
      .map((t) => ({
        tag_type: t.tagType,
        tag_value: t.tagValue,
        confidence_score: t.confidenceScore ? Number(t.confidenceScore) : null,
      })),
    profile_completeness: garage.profileCompleteness as "new" | "limited" | "full",
    distance_km: extras?.distance_km,
    is_favorited: extras?.is_favorited,
    average_rating: avgRating,
    review_count: garage._count?.reviews ?? garage.reviews?.length ?? 0,
    services: garage.services?.map((s) => s.serviceName) ?? [],
    brand_specializations:
      garage.brandSpecializations?.map((b) => b.brandName) ?? [],
    website_url: garage.websiteUrl,
  };
}
