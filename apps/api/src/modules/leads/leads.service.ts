import { Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../../db/prisma.service";

@Injectable()
export class LeadsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(
    data: {
      garage_id: string;
      lead_type: "call" | "whatsapp" | "click";
      source_surface: "search" | "garage_detail";
    },
    userId?: string,
  ) {
    const garage = await this.prisma.garage.findUnique({ where: { id: data.garage_id } });
    if (!garage) throw new NotFoundException("Garage not found");

    const lead = await this.prisma.lead.create({
      data: {
        userId,
        garageId: data.garage_id,
        leadType: data.lead_type,
        sourceSurface: data.source_surface,
      },
    });

    return {
      id: lead.id,
      garage_id: lead.garageId,
      lead_type: lead.leadType,
      created_at: lead.createdAt.toISOString(),
    };
  }
}
