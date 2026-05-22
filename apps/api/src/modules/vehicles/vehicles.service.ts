import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

export class CreateVehicleDto {
  make: string;
  model: string;
  year: number;
  trim?: string;
  mileage_km?: number;
}

@Injectable()
export class VehiclesService {
  constructor(private prisma: PrismaService) {}

  async list(userId: string) {
    return this.prisma.userVehicle.findMany({
      where: { user_id: userId },
      orderBy: { created_at: 'desc' },
    });
  }

  async create(userId: string, dto: CreateVehicleDto) {
    const vehicle = await this.prisma.userVehicle.create({
      data: {
        user_id: userId,
        make: dto.make,
        model: dto.model,
        year: dto.year,
        trim: dto.trim ?? null,
        mileage_km: dto.mileage_km ?? null,
      },
    });
    return vehicle;
  }

  async remove(userId: string, vehicleId: string) {
    const vehicle = await this.prisma.userVehicle.findUnique({ where: { id: vehicleId } });
    if (!vehicle || vehicle.user_id !== userId) throw new NotFoundException('Vehicle not found');
    await this.prisma.userVehicle.delete({ where: { id: vehicleId } });
    return { deleted: true, vehicle_id: vehicleId };
  }
}
