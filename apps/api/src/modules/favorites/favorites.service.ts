import { Injectable, ConflictException, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../../db/prisma.service";
import { GaragesService } from "../garages/garages.service";

@Injectable()
export class FavoritesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly garages: GaragesService,
  ) {}

  async list(userId: string) {
    const favorites = await this.prisma.favorite.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
    });
    const items = await Promise.all(
      favorites.map(async (f) => ({
        id: f.id,
        garage_id: f.garageId,
        created_at: f.createdAt.toISOString(),
        garage: await this.garages.getById(f.garageId, userId),
      })),
    );
    return items;
  }

  async add(userId: string, garageId: string) {
    const garage = await this.prisma.garage.findUnique({ where: { id: garageId } });
    if (!garage) throw new NotFoundException("Garage not found");
    try {
      await this.prisma.favorite.create({ data: { userId, garageId } });
    } catch {
      throw new ConflictException("Already favorited");
    }
    return { favorited: true };
  }

  async remove(userId: string, garageId: string) {
    const fav = await this.prisma.favorite.findUnique({
      where: { userId_garageId: { userId, garageId } },
    });
    if (!fav) throw new NotFoundException();
    await this.prisma.favorite.delete({ where: { id: fav.id } });
    return { favorited: false };
  }
}
