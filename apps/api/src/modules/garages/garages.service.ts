import { Injectable, NotFoundException } from "@nestjs/common";
import { Prisma } from "@prisma/client";
import { PrismaService } from "../../db/prisma.service";
import { mapGarageListItem } from "../../common/mappers/garage.mapper";

const garageInclude = {
  location: true,
  scores: true,
  tags: true,
  services: true,
  brandSpecializations: true,
  reviews: { select: { rating: true }, take: 50 },
  _count: { select: { reviews: true } },
} satisfies Prisma.GarageInclude;

@Injectable()
export class GaragesService {
  constructor(private readonly prisma: PrismaService) {}

  async list(params: {
    page?: number;
    limit?: number;
    emirate?: string;
    area?: string;
    userId?: string;
  }) {
    const page = params.page ?? 1;
    const limit = Math.min(params.limit ?? 20, 50);
    const skip = (page - 1) * limit;

    const where: Prisma.GarageWhereInput = { isActive: true };
    if (params.emirate || params.area) {
      where.location = {
        ...(params.emirate ? { emirate: { equals: params.emirate, mode: "insensitive" } } : {}),
        ...(params.area ? { area: { equals: params.area, mode: "insensitive" } } : {}),
      };
    }

    const [items, total] = await Promise.all([
      this.prisma.garage.findMany({
        where,
        include: garageInclude,
        skip,
        take: limit,
        orderBy: { name: "asc" },
      }),
      this.prisma.garage.count({ where }),
    ]);

    let favorited = new Set<string>();
    if (params.userId) {
      const favs = await this.prisma.favorite.findMany({
        where: { userId: params.userId, garageId: { in: items.map((g) => g.id) } },
      });
      favorited = new Set(favs.map((f) => f.garageId));
    }

    return {
      results: items.map((g) =>
        mapGarageListItem(g, { is_favorited: favorited.has(g.id) }),
      ),
      meta: {
        page,
        limit,
        total,
        total_pages: Math.ceil(total / limit),
      },
    };
  }

  async getById(id: string, userId?: string) {
    const garage = await this.prisma.garage.findFirst({
      where: { id, isActive: true },
      include: garageInclude,
    });
    if (!garage) throw new NotFoundException("Garage not found");

    let is_favorited = false;
    if (userId) {
      const fav = await this.prisma.favorite.findUnique({
        where: { userId_garageId: { userId, garageId: id } },
      });
      is_favorited = !!fav;
    }

    return mapGarageListItem(garage, { is_favorited });
  }

  async getReviews(garageId: string, page = 1, limit = 20) {
    const garage = await this.prisma.garage.findUnique({ where: { id: garageId } });
    if (!garage) throw new NotFoundException();

    const skip = (page - 1) * limit;
    const [reviews, total] = await Promise.all([
      this.prisma.garageReview.findMany({
        where: { garageId },
        orderBy: { reviewDate: "desc" },
        skip,
        take: limit,
      }),
      this.prisma.garageReview.count({ where: { garageId } }),
    ]);

    return {
      reviews: reviews.map((r) => ({
        id: r.id,
        author_name: r.authorName,
        rating: Number(r.rating),
        review_text: r.reviewText,
        review_date: r.reviewDate?.toISOString() ?? null,
        source_provider: r.sourceProvider,
      })),
      meta: { page, limit, total, total_pages: Math.ceil(total / limit) },
    };
  }
}
