import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

export type LeadType = 'call' | 'whatsapp';

@Injectable()
export class LeadsService {
  constructor(private prisma: PrismaService) {}

  async create(garageId: string, leadType: LeadType, userId?: string, sessionId?: string) {
    if (!['call', 'whatsapp'].includes(leadType)) {
      throw new BadRequestException('lead_type must be "call" or "whatsapp"');
    }

    const garage = await this.prisma.garage.findUnique({ where: { id: garageId } });
    if (!garage) throw new NotFoundException('Garage not found');

    const lead = await this.prisma.lead.create({
      data: {
        garage_id: garageId,
        lead_type: leadType,
        user_id: userId ?? null,
        session_id: sessionId ?? null,
      },
    });

    return { logged: true, lead_id: lead.id };
  }
}
