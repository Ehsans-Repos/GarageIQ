import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class FavoritesService {
  constructor(private prisma: PrismaService) {}

  async list(userId: string) {
    const rows = await this.prisma.favorite.findMany({
      where: { user_id: userId },
      include: {
        garage: {
          include: {
            location: true,
            tags: { where: { tag_type: { in: ['best_for', 'vibe'] } }, take: 3 },
          },
        },
      },
      orderBy: { created_at: 'desc' },
    });

    return rows.map((r: any) => ({
      id: r.garage.id,
      name: r.garage.name,
      area: r.garage.location?.area ?? null,
      emirate: r.garage.location?.emirate ?? null,
      rating: r.garage.rating,
      review_count: r.garage.review_count,
      primary_category: r.garage.primary_category,
      top_tags: r.garage.tags.map((t: any) => ({ type: t.tag_type, value: t.tag_value })),
      saved_at: r.created_at,
    }));
  }

  async add(userId: string, garageId: string) {
    const garage = await this.prisma.garage.findUnique({ where: { id: garageId } });
    if (!garage) throw new NotFoundException('Garage not found');

    try {
      await this.prisma.favorite.create({ data: { user_id: userId, garage_id: garageId } });
    } catch (e: any) {
      if (e?.code === 'P2002') throw new ConflictException('Already saved');
      throw e;
    }
    return { saved: true, garage_id: garageId };
  }

  async remove(userId: string, garageId: string) {
    const row = await this.prisma.favorite.findUnique({
      where: { user_id_garage_id: { user_id: userId, garage_id: garageId } },
    });
    if (!row) throw new NotFoundException('Favorite not found');
    await this.prisma.favorite.delete({
      where: { user_id_garage_id: { user_id: userId, garage_id: garageId } },
    });
    return { saved: false, garage_id: garageId };
  }

  async isSaved(userId: string, garageId: string): Promise<boolean> {
    const row = await this.prisma.favorite.findUnique({
      where: { user_id_garage_id: { user_id: userId, garage_id: garageId } },
    });
    return !!row;
  }
}
