import { Injectable } from "@nestjs/common";
import type { StructuredIntent } from "./query-resolver.service";

export interface RankableGarage {
  id: string;
  profile_completeness: string;
  scores: {
    trust_score: number | null;
    speed_score: number | null;
    price_score: number | null;
    review_confidence_score: number | null;
    overall_score: number | null;
  } | null;
  tags: { tag_type: string; tag_value: string }[];
  services: string[];
  brand_specializations: string[];
  distance_km?: number;
}

@Injectable()
export class RankingService {
  rank(garages: RankableGarage[], intent: StructuredIntent): RankableGarage[] {
    const scored = garages.map((g) => ({
      garage: g,
      score: this.scoreGarage(g, intent),
    }));
    scored.sort((a, b) => b.score - a.score);
    return scored.map((s) => s.garage);
  }

  private scoreGarage(g: RankableGarage, intent: StructuredIntent): number {
    let score = g.scores?.overall_score ?? 0.3;

    if (intent.service_type) {
      const match =
        g.services.some(
          (s) => s.toLowerCase() === intent.service_type!.toLowerCase(),
        ) ||
        g.tags.some(
          (t) =>
            t.tag_type === "service" &&
            t.tag_value.toLowerCase().includes(intent.service_type!.toLowerCase()),
        );
      score += match ? 0.25 : -0.1;
    }

    if (intent.brand) {
      const match = g.brand_specializations.some(
        (b) => b.toLowerCase() === intent.brand!.toLowerCase(),
      );
      score += match ? 0.2 : 0;
    }

    if (intent.price_band) {
      const priceScore = g.scores?.price_score ?? 0.5;
      if (intent.price_band === "budget") score += (1 - priceScore) * 0.15;
      if (intent.price_band === "premium") score += priceScore * 0.15;
    }

    if (g.distance_km != null) {
      score += Math.max(0, 0.15 - g.distance_km * 0.01);
    }

    const trust = g.scores?.trust_score ?? 0;
    score += trust * 0.2;

    if (g.profile_completeness === "new") {
      score *= 0.5;
    } else if (g.profile_completeness === "limited") {
      const conf = g.scores?.review_confidence_score ?? 0;
      score *= 0.7 + Math.min(conf, 0.3);
    }

    return score;
  }
}
