import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { Prisma } from '@prisma/client';
import { normalizeArea, normalizeEmirate } from '../../lib/normalize';

@Injectable()
export class AdminService {
  constructor(private prisma: PrismaService) {}

  async getStats() {
    const [garages, leads, reviews, favorites, userReviews] = await Promise.all([
      this.prisma.garage.count(),
      this.prisma.lead.count(),
      this.prisma.garageReview.count(),
      this.prisma.favorite.count(),
      this.prisma.userReview.count(),
    ]);

    const leadsToday = await this.prisma.lead.count({
      where: { created_at: { gte: new Date(new Date().setHours(0, 0, 0, 0)) } },
    });

    const callLeads = await this.prisma.lead.count({ where: { lead_type: 'call' } });
    const waLeads = await this.prisma.lead.count({ where: { lead_type: 'whatsapp' } });

    return {
      garages,
      leads: { total: leads, today: leadsToday, call: callLeads, whatsapp: waLeads },
      reviews: { scraped: reviews, user_submitted: userReviews },
      favorites,
    };
  }

  async listGarages() {
    const garages = await this.prisma.garage.findMany({
      include: {
        location: { select: { area: true, emirate: true } },
        scores: { select: { profile_completeness: true, overall_score: true, ai_summary: true } },
        _count: { select: { garage_reviews: true, favorites: true, leads: true } },
      },
      orderBy: { name: 'asc' },
    });

    return garages.map((g) => ({
      id: g.id,
      name: g.name,
      slug: g.slug,
      image_url: g.image_url,
      primary_category: g.primary_category,
      area: g.location?.area ?? null,
      emirate: g.location?.emirate ?? null,
      is_active: g.is_active,
      is_verified: g.is_verified,
      profile_completeness: g.scores?.profile_completeness ?? 'none',
      overall_score: g.scores?.overall_score ? Number(g.scores.overall_score) : null,
      has_ai_summary: !!g.scores?.ai_summary,
      review_count: g._count.garage_reviews,
      favorite_count: g._count.favorites,
      lead_count: g._count.leads,
    }));
  }

  async updateGarageImage(garageId: string, imageUrl: string) {
    const garage = await this.prisma.garage.findUnique({ where: { id: garageId } });
    if (!garage) throw new NotFoundException('Garage not found');
    await this.prisma.garage.update({ where: { id: garageId }, data: { image_url: imageUrl } });
    return { updated: true, garage_id: garageId, image_url: imageUrl };
  }

  async toggleGarageActive(garageId: string) {
    const garage = await this.prisma.garage.findUnique({ where: { id: garageId } });
    if (!garage) throw new NotFoundException('Garage not found');
    await this.prisma.garage.update({ where: { id: garageId }, data: { is_active: !garage.is_active } });
    return { garage_id: garageId, is_active: !garage.is_active };
  }

  async getRecentLeads(limit = 20) {
    return this.prisma.lead.findMany({
      take: limit,
      orderBy: { created_at: 'desc' },
      include: { garage: { select: { name: true, slug: true } } },
    });
  }

  async setGaragePlaceId(garageId: string, placeId: string) {
    const garage = await this.prisma.garage.findUnique({ where: { id: garageId } });
    if (!garage) throw new NotFoundException('Garage not found');
    await this.prisma.garage.update({
      where: { id: garageId },
      data: { external_source_id: placeId },
    });
    return { updated: true, garage_id: garageId, place_id: placeId };
  }

  async createGarage(body: {
    name: string;
    primary_category?: string;
    phone?: string;
    whatsapp?: string;
    image_url?: string;
    area?: string;
    emirate?: string;
  }) {
    const slug = body.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');

    const uniqueSlug = `${slug}-${Date.now().toString(36)}`;

    const garage = await this.prisma.garage.create({
      data: {
        name: body.name,
        slug: uniqueSlug,
        source_provider: 'admin',
        primary_category: body.primary_category ?? null,
        phone: body.phone ?? null,
        whatsapp: body.whatsapp ?? null,
        image_url: body.image_url ?? null,
        is_active: true,
      },
    });

    if (body.area || body.emirate) {
      const normArea = normalizeArea(body.area);
      const normEmirate = normalizeEmirate(body.emirate);
      await this.prisma.$executeRaw(Prisma.sql`
        INSERT INTO garage_locations (id, garage_id, area, city, emirate, country, latitude, longitude, geo_point)
        VALUES (
          uuid_generate_v4(),
          ${garage.id}::uuid,
          ${normArea},
          ${normEmirate},
          ${normEmirate},
          'UAE',
          0,
          0,
          ST_SetSRID(ST_MakePoint(0, 0), 4326)
        )
      `);
    }

    return { created: true, id: garage.id, slug: uniqueSlug };
  }

  async updateGarage(garageId: string, body: {
    name?: string;
    primary_category?: string;
    phone?: string;
    whatsapp?: string;
    image_url?: string;
    area?: string;
    emirate?: string;
    is_active?: boolean;
    is_verified?: boolean;
  }) {
    const garage = await this.prisma.garage.findUnique({ where: { id: garageId } });
    if (!garage) throw new NotFoundException('Garage not found');

    await this.prisma.garage.update({
      where: { id: garageId },
      data: {
        ...(body.name !== undefined && { name: body.name }),
        ...(body.primary_category !== undefined && { primary_category: body.primary_category }),
        ...(body.phone !== undefined && { phone: body.phone }),
        ...(body.whatsapp !== undefined && { whatsapp: body.whatsapp }),
        ...(body.image_url !== undefined && { image_url: body.image_url }),
        ...(body.is_active !== undefined && { is_active: body.is_active }),
        ...(body.is_verified !== undefined && { is_verified: body.is_verified }),
      },
    });

    if (body.area !== undefined || body.emirate !== undefined) {
      const loc = await this.prisma.garageLocation.findUnique({ where: { garage_id: garageId } });
      if (loc) {
        await this.prisma.garageLocation.update({
          where: { garage_id: garageId },
          data: {
            ...(body.area !== undefined && { area: normalizeArea(body.area) }),
            ...(body.emirate !== undefined && {
              emirate: normalizeEmirate(body.emirate),
              city: normalizeEmirate(body.emirate),
            }),
          },
        });
      }
    }

    return { updated: true, garage_id: garageId };
  }
}
