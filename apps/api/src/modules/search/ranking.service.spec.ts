import { RankingService } from "./ranking.service";

describe("RankingService", () => {
  const ranking = new RankingService();

  it("ranks brand-specialist garage higher for BMW query", () => {
    const garages = [
      {
        id: "1",
        profile_completeness: "full",
        scores: { trust_score: 0.7, speed_score: 0.7, price_score: 0.5, review_confidence_score: 0.9, overall_score: 0.7 },
        tags: [],
        services: ["AC Repair"],
        brand_specializations: ["Honda"],
      },
      {
        id: "2",
        profile_completeness: "full",
        scores: { trust_score: 0.8, speed_score: 0.7, price_score: 0.5, review_confidence_score: 0.9, overall_score: 0.75 },
        tags: [],
        services: ["AC Repair"],
        brand_specializations: ["BMW"],
      },
    ];

    const result = ranking.rank(garages, {
      service_type: "AC Repair",
      brand: "BMW",
      price_band: null,
      urgency: null,
      location_area: null,
      location_emirate: null,
    });

    expect(result[0].id).toBe("2");
  });

  it("demotes new profile completeness garages", () => {
    const garages = [
      {
        id: "new",
        profile_completeness: "new",
        scores: { trust_score: 0.9, speed_score: 0.9, price_score: 0.5, review_confidence_score: 0, overall_score: 0.9 },
        tags: [],
        services: [],
        brand_specializations: [],
      },
      {
        id: "full",
        profile_completeness: "full",
        scores: { trust_score: 0.7, speed_score: 0.7, price_score: 0.5, review_confidence_score: 0.9, overall_score: 0.7 },
        tags: [],
        services: [],
        brand_specializations: [],
      },
    ];

    const result = ranking.rank(garages, {
      service_type: null,
      brand: null,
      price_band: null,
      urgency: null,
      location_area: null,
      location_emirate: null,
    });

    expect(result[0].id).toBe("full");
  });
});
