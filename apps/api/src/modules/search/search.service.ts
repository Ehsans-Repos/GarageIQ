import { Injectable } from "@nestjs/common";
import { Prisma } from "@prisma/client";
import { PrismaService } from "../../db/prisma.service";
import { QueryResolverService } from "./query-resolver.service";
import { RankingService } from "./ranking.service";
import { mapGarageListItem } from "../../common/mappers/garage.mapper";

const garageInclude = {
  location: true,
  scores: true,
  tags: true,
  services: true,
  brandSpecializations: true,
  reviews: { select: { rating: true }, take: 20 },
};

@Injectable()
export class SearchService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly resolver: QueryResolverService,
    private readonly ranking: RankingService,
  ) {}

  async query(params: {
    query: string;
    vehicle_id?: string;
    location?: { lat: number; lng: number };
    filters?: {
      price_band?: string;
      service_type?: string;
      brand?: string;
      radius_km?: number;
    };
    page?: number;
    limit?: number;
    userId?: string;
  }) {
    const intent = await this.resolver.resolve(params.query);
    if (params.filters?.service_type) intent.service_type = params.filters.service_type;
    if (params.filters?.brand) intent.brand = params.filters.brand;
    if (params.filters?.price_band) intent.price_band = params.filters.price_band;

    const where: Prisma.GarageWhereInput = { isActive: true };

    if (intent.location_emirate || intent.location_area) {
      where.location = {
        ...(intent.location_emirate
          ? { emirate: { contains: intent.location_emirate, mode: "insensitive" } }
          : {}),
        ...(intent.location_area
          ? { area: { contains: intent.location_area, mode: "insensitive" } }
          : {}),
      };
    }

    if (intent.service_type) {
      where.OR = [
        { services: { some: { serviceName: { equals: intent.service_type, mode: "insensitive" } } } },
        { primaryCategory: { contains: intent.service_type, mode: "insensitive" } },
        { name: { contains: intent.service_type, mode: "insensitive" } },
      ];
    }

    const garages = await this.prisma.garage.findMany({
      where,
      include: garageInclude,
      take: 100,
    });

    const distanceMap = new Map<string, number>();
    if (params.location && !intent.location_emirate && !intent.location_area) {
      for (const g of garages) {
        if (g.location) {
          const d = haversineKm(
            params.location.lat,
            params.location.lng,
            Number(g.location.latitude),
            Number(g.location.longitude),
          );
          distanceMap.set(g.id, d);
        }
      }
    }

    const radiusKm = params.filters?.radius_km ?? 15;
    let filteredGarages = garages;
    if (params.location && !intent.location_emirate && !intent.location_area) {
      filteredGarages = garages.filter((g) => {
        const d = distanceMap.get(g.id);
        return d != null && d <= radiusKm;
      });
    }

    const mapped = filteredGarages.map((g) => {
      const item = mapGarageListItem(g, { distance_km: distanceMap.get(g.id) });
      return {
        ...item,
        services: g.services.map((s) => s.serviceName),
        brand_specializations: g.brandSpecializations.map((b) => b.brandName),
      };
    });

    const ranked = this.ranking.rank(
      mapped.map((m) => ({
        id: m.id,
        profile_completeness: m.profile_completeness,
        scores: m.scores,
        tags: m.tags,
        services: m.services ?? [],
        brand_specializations: m.brand_specializations ?? [],
        distance_km: m.distance_km,
      })),
      intent,
    );

    const rankedIds = new Set(ranked.map((r) => r.id));
    const results = mapped
      .filter((m) => rankedIds.has(m.id))
      .sort((a, b) => ranked.findIndex((r) => r.id === a.id) - ranked.findIndex((r) => r.id === b.id));

    const page = params.page ?? 1;
    const limit = Math.min(params.limit ?? 20, 50);
    const start = (page - 1) * limit;
    const paged = results.slice(start, start + limit);

    await this.prisma.searchQuery.create({
      data: {
        userId: params.userId,
        rawQuery: params.query,
        parsedQuery: intent as object,
        resultsCount: results.length,
      },
    });

    return {
      query_resolution: {
        service_type: intent.service_type,
        brand: intent.brand,
        price_band: intent.price_band,
        urgency: intent.urgency,
      },
      results: paged,
      meta: {
        page,
        limit,
        total: results.length,
        total_pages: Math.ceil(results.length / limit),
      },
    };
  }

  getAreas() {
    return [
      { emirate: "Dubai", areas: ["Al Quoz", "Deira", "JLT", "Marina", "Mirdif"] },
      { emirate: "Sharjah", areas: ["Sharjah Industrial", "Al Nahda"] },
      { emirate: "Abu Dhabi", areas: ["Mussafah", "Khalifa City"] },
    ];
  }

  getSuggestions(q?: string) {
    const base = [
      { text: "BMW AC repair Al Quoz", type: "query" as const },
      { text: "Cheap tyre replacement Sharjah", type: "query" as const },
      { text: "Tyres", type: "service" as const },
      { text: "AC Repair", type: "service" as const },
      { text: "Al Quoz", type: "area" as const },
    ];
    if (!q) return base;
    return base.filter((s) => s.text.toLowerCase().includes(q.toLowerCase()));
  }
}

function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}
