import { Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../../db/prisma.service";

@Injectable()
export class VehiclesService {
  constructor(private readonly prisma: PrismaService) {}

  private toDto(v: {
    id: string;
    userId: string;
    make: string;
    model: string;
    year: number;
    trim: string | null;
    mileageKm: number | null;
    isPrimary: boolean;
    createdAt: Date;
    updatedAt: Date;
  }) {
    return {
      id: v.id,
      user_id: v.userId,
      make: v.make,
      model: v.model,
      year: v.year,
      trim: v.trim,
      mileage_km: v.mileageKm,
      is_primary: v.isPrimary,
      created_at: v.createdAt.toISOString(),
      updated_at: v.updatedAt.toISOString(),
    };
  }

  async list(userId: string) {
    const items = await this.prisma.userVehicle.findMany({
      where: { userId },
      orderBy: [{ isPrimary: "desc" }, { createdAt: "desc" }],
    });
    return items.map((v) => this.toDto(v));
  }

  async create(
    userId: string,
    data: { make: string; model: string; year: number; trim?: string; mileage_km?: number },
  ) {
    const count = await this.prisma.userVehicle.count({ where: { userId } });
    const vehicle = await this.prisma.userVehicle.create({
      data: {
        userId,
        make: data.make,
        model: data.model,
        year: data.year,
        trim: data.trim,
        mileageKm: data.mileage_km,
        isPrimary: count === 0,
      },
    });
    return this.toDto(vehicle);
  }

  async update(
    userId: string,
    id: string,
    data: Partial<{
      make: string;
      model: string;
      year: number;
      trim: string;
      mileage_km: number;
      is_primary: boolean;
    }>,
  ) {
    const existing = await this.prisma.userVehicle.findFirst({ where: { id, userId } });
    if (!existing) throw new NotFoundException();

    if (data.is_primary) {
      await this.prisma.userVehicle.updateMany({
        where: { userId },
        data: { isPrimary: false },
      });
    }

    const vehicle = await this.prisma.userVehicle.update({
      where: { id },
      data: {
        make: data.make,
        model: data.model,
        year: data.year,
        trim: data.trim,
        mileageKm: data.mileage_km,
        isPrimary: data.is_primary,
      },
    });
    return this.toDto(vehicle);
  }

  async delete(userId: string, id: string) {
    const existing = await this.prisma.userVehicle.findFirst({ where: { id, userId } });
    if (!existing) throw new NotFoundException();
    await this.prisma.userVehicle.delete({ where: { id } });
    return { deleted: true };
  }
}
