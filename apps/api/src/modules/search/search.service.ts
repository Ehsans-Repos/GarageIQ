import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { GoogleGenerativeAI, GenerativeModel } from '@google/generative-ai';
import { SearchQueryDto } from './dto/search-query.dto';
import { Prisma } from '@prisma/client';

@Injectable()
export class SearchService {
  private model: GenerativeModel | null = null;
  private readonly logger = new Logger(SearchService.name);

  constructor(private prisma: PrismaService) {
    if (process.env.GEMINI_API_KEY) {
      const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
      this.model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });
    } else {
      this.logger.warn('GEMINI_API_KEY not set. Using keyword fallback for intent resolution.');
    }
  }

  async resolveQuery(query: string) {
    if (!this.model) {
      return this.mockResolveQuery(query);
    }

    const prompt = `You are an intent extractor for GarageIQ — a UAE garage discovery app.
Extract the following fields from the user query. Return ONLY a JSON object, no markdown.

Fields:
- service_type: string or null (e.g. "Tyres", "AC Repair", "Engine", "Oil Change", "Brakes", "Suspension", "Gearbox")
- vehicle_brand: string or null (e.g. "Honda", "BMW", "Mercedes-Benz", "Toyota", "Porsche")
- location_text: string or null (e.g. "Sharjah", "Al Quoz", "Deira", "Mussafah", "JLT", "Dubai")
- price_band: string or null ("budget", "mid_range", or "premium")

Query: "${query}"`;

    try {
      const result = await this.model.generateContent({
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0,
          maxOutputTokens: 256,
          responseMimeType: 'application/json',
        },
      });
      return JSON.parse(result.response.text());
    } catch (e) {
      this.logger.error(`Gemini intent resolution failed: ${e.message}`);
      return this.mockResolveQuery(query);
    }
  }

  private mockResolveQuery(query: string) {
    const q = query.toLowerCase();
    return {
      service_type: q.includes('tyre') || q.includes('tire') ? 'Tyres'
        : q.includes('ac') || q.includes('air con') ? 'AC Repair'
        : q.includes('oil') ? 'Oil Change'
        : q.includes('brake') ? 'Brakes'
        : q.includes('engine') ? 'Engine'
        : q.includes('gearbox') ? 'Gearbox'
        : null,
      vehicle_brand: q.includes('honda') ? 'Honda'
        : q.includes('bmw') ? 'BMW'
        : q.includes('mercedes') ? 'Mercedes-Benz'
        : q.includes('toyota') ? 'Toyota'
        : q.includes('porsche') ? 'Porsche'
        : null,
      location_text: q.includes('sharjah') ? 'Sharjah'
        : q.includes('al quoz') ? 'Al Quoz'
        : q.includes('deira') ? 'Deira'
        : q.includes('mussafah') ? 'Mussafah'
        : q.includes('jlt') ? 'JLT'
        : q.includes('abu dhabi') ? 'Abu Dhabi'
        : null,
      price_band: q.includes('cheap') || q.includes('budget') ? 'budget'
        : q.includes('premium') || q.includes('luxury') ? 'premium'
        : null,
    };
  }

  async searchGarages(dto: SearchQueryDto) {
    const startTime = Date.now();
    const { query, location, filters, page, limit } = dto;

    // 1. Resolve intent from query
    const intent = query ? await this.resolveQuery(query) : { service_type: null, vehicle_brand: null, location_text: null, price_band: null };

    // 2. Build dynamic SQL filters
    let geoCondition = Prisma.empty;
    let locationStrategy = 'none';
    let resolvedArea: string | null = null;

    if (filters?.radius_km && location?.lat && location?.lng) {
      locationStrategy = 'device_coords';
      const radiusMeters = filters.radius_km * 1000;
      geoCondition = Prisma.sql`
        AND ST_DWithin(
          gl.geo_point,
          ST_MakePoint(${location.lng}, ${location.lat})::geography,
          ${radiusMeters}
        )
      `;
    } else if (intent.location_text) {
      locationStrategy = 'text_match';
      resolvedArea = intent.location_text;
    }

    const locationTextCondition = intent.location_text && locationStrategy === 'text_match'
      ? Prisma.sql`AND (gl.area ILIKE ${'%' + intent.location_text + '%'} OR gl.emirate ILIKE ${'%' + intent.location_text + '%'} OR gl.city ILIKE ${'%' + intent.location_text + '%'})`
      : Prisma.empty;

    const serviceCondition = intent.service_type
      ? Prisma.sql`AND EXISTS (
          SELECT 1 FROM garage_services gs
          WHERE gs.garage_id = g.id
          AND gs.service_category ILIKE ${'%' + intent.service_type + '%'}
        )`
      : Prisma.empty;

    const brandCondition = intent.vehicle_brand
      ? Prisma.sql`AND EXISTS (
          SELECT 1 FROM garage_brand_specializations gbs
          WHERE gbs.garage_id = g.id
          AND gbs.brand_name ILIKE ${'%' + intent.vehicle_brand + '%'}
        )`
      : Prisma.empty;

    // 3. Run the main query
    const candidates = await this.prisma.$queryRaw`
      SELECT
        g.id,
        g.name,
        g.slug,
        g.primary_category,
        g.image_url,
        g.phone,
        g.whatsapp,
        gl.emirate,
        gl.city,
        gl.area,
        gs.trust_score,
        gs.speed_score,
        gs.price_score,
        gs.review_confidence_score,
        gs.overall_score,
        gs.profile_completeness,
        (SELECT COUNT(*) FROM garage_reviews gr WHERE gr.garage_id = g.id) AS review_count,
        (SELECT AVG(rating) FROM garage_reviews gr WHERE gr.garage_id = g.id) AS avg_rating,
        (
          SELECT json_agg(json_build_object('type', gt.tag_type, 'value', gt.tag_value))
          FROM (
            SELECT tag_type, tag_value FROM garage_tags
            WHERE garage_id = g.id AND tag_type = 'best_for'
            ORDER BY confidence_score DESC LIMIT 3
          ) gt
        ) AS top_tags
      FROM garages g
      LEFT JOIN garage_locations gl ON gl.garage_id = g.id
      LEFT JOIN garage_scores gs ON gs.garage_id = g.id
      WHERE g.is_active = true
      ${geoCondition}
      ${locationTextCondition}
      ${serviceCondition}
      ${brandCondition}
      LIMIT 100
    `;

    // 4. Score and rank — spec §9 composite formula (06-ranking.md)
    const scoredResults = (candidates as any[]).map(c => {
      const trust      = c.trust_score              ? Number(c.trust_score)              : 0.5;
      const speed      = c.speed_score              ? Number(c.speed_score)              : 0.5;
      const priceScore = c.price_score              ? Number(c.price_score)              : 0.5;
      const confidence = c.review_confidence_score  ? Number(c.review_confidence_score)  : 0.3;
      const reviewCount = Number(c.review_count || 0);
      const completeness = c.profile_completeness || 'new';

      // Cold-start: cap confidence per spec §10.7
      const cappedConfidence = completeness === 'new' ? 0.0
        : completeness === 'limited' ? Math.min(confidence, 0.3)
        : confidence;

      // Service match (§10.1, weight 0.24)
      // All SQL-filtered candidates matched the service filter; 0.5 if no filter applied
      const serviceMatch = intent.service_type ? 1.0 : 0.5;

      // Brand match (§10.2, weight 0.18)
      const brandMatch = intent.vehicle_brand ? 1.0 : 0.5;

      // Geo score (§10.3, weight 0.10)
      let geoScore = 0.3; // no location signal
      if (resolvedArea) {
        const area    = (c.area    || '').toLowerCase();
        const emirate = (c.emirate || '').toLowerCase();
        const target  = resolvedArea.toLowerCase();
        if (area.includes(target) || target.includes(area)) geoScore = 1.0;
        else if (emirate.includes(target) || target.includes(emirate)) geoScore = 0.6;
        else geoScore = 0.2;
      } else if (locationStrategy === 'device_coords') {
        geoScore = 0.8; // within radius = near match
      }

      // Price fit (§10.5, weight 0.08) — exact table from spec
      const priceFitTable: Record<string, Record<string, number>> = {
        budget:    { budget: 1.0, mid_range: 0.5, premium: 0.1 },
        mid_range: { mid_range: 1.0, budget: 0.6, premium: 0.4 },
        premium:   { premium: 1.0, mid_range: 0.5, budget: 0.1 },
      };
      // Infer garage price band from price_score
      const garagePriceBand = priceScore >= 0.7 ? 'premium' : priceScore >= 0.4 ? 'mid_range' : 'budget';
      const priceFit = intent.price_band
        ? (priceFitTable[intent.price_band]?.[garagePriceBand] ?? 0.5)
        : 0.5;

      // Popularity score (§10.8, weight 0.06) — review volume capped at 50
      const popularityScore = Math.min(reviewCount / 50, 1.0);

      // User preference score (§10.9, weight 0.05) — MVP: neutral
      const userPrefScore = 0.5;

      // Composite formula (§9) — weights sum to 1.0
      const finalScore =
        (0.24 * serviceMatch)      +
        (0.18 * brandMatch)        +
        (0.14 * trust)             +
        (0.10 * geoScore)          +
        (0.08 * priceFit)          +
        (0.07 * speed)             +
        (0.08 * cappedConfidence)  +
        (0.06 * popularityScore)   +
        (0.05 * userPrefScore);

      const areaStr = [c.area, c.emirate].filter(Boolean).join(', ') || 'UAE';

      return {
        id: c.id,
        name: c.name,
        slug: c.slug,
        area: areaStr,
        primary_category: c.primary_category,
        image_url: c.image_url ?? null,
        phone: c.phone,
        whatsapp: c.whatsapp,
        rating: c.avg_rating ? Number(c.avg_rating).toFixed(1) : null,
        review_count: reviewCount,
        relevance_score: Number(finalScore.toFixed(3)),
        profile_completeness: completeness,
        scores: { trust, speed, price: priceScore },
        top_tags: c.top_tags || [],
        _review_confidence: cappedConfidence,
        _overall: c.overall_score ? Number(c.overall_score) : 0.5,
      };
    });

    // Initial sort by composite score
    scoredResults.sort((a, b) => b.relevance_score - a.relevance_score);

    // 5. Re-ranking rules (spec §11)
    const reRanked = applyReRanking(scoredResults);

    const offset = ((page || 1) - 1) * (limit || 20);
    const paginated = reRanked.slice(offset, offset + (limit || 20));

    const latencyMs = Date.now() - startTime;
    // strip internal scoring fields before returning
    reRanked.forEach((r: any) => { delete r._review_confidence; delete r._overall; });
    this.logger.log(`Search "${query}" → intent: ${JSON.stringify(intent)} → ${scoredResults.length} results in ${latencyMs}ms`);

    return {
      query_resolution: intent,
      location_resolution: {
        strategy: locationStrategy,
        resolved_area: resolvedArea,
        device_coords_used: locationStrategy === 'device_coords',
      },
      results: paginated,
      meta: {
        page: page || 1,
        limit: limit || 20,
        total: scoredResults.length,
        latency_ms: latencyMs,
      },
    };
  }

  async getAreas() {
    const areas = await this.prisma.garageLocation.findMany({
      select: { emirate: true, area: true },
      distinct: ['area', 'emirate'],
    });

    const emirates = [...new Set(areas.map(a => a.emirate).filter(Boolean))];
    const distinctAreas = [...new Set(areas.map(a => a.area).filter(Boolean))];

    return { emirates, areas: distinctAreas };
  }
}

// Re-ranking rules — spec §11 (06-ranking.md)
function applyReRanking(results: any[]): any[] {
  const out: any[] = [];
  const demoted: any[] = [];
  const areaCounts: Record<string, number> = {};

  for (let i = 0; i < results.length; i++) {
    const r = results[i];
    const isDemoted =
      r.profile_completeness === 'new' ||              // cold-start: push below pos 15
      (r._review_confidence ?? 0) < 0.2 ||            // spam suppression: out of top 10
      (r._overall ?? 0.5) < 0.3;                      // low-confidence: bottom of list

    if (isDemoted) {
      demoted.push(r);
      continue;
    }

    // Diversity: max 3 from same area in top 5
    if (out.length < 5) {
      const area = r.area || 'unknown';
      areaCounts[area] = (areaCounts[area] || 0) + 1;
      if (areaCounts[area] > 3) {
        demoted.push(r);
        continue;
      }
    }

    out.push(r);
  }

  // Merge: promoted first, then demoted — preserving sub-order within each group
  return [...out, ...demoted];
}
