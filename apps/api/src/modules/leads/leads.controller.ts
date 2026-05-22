import { Body, Controller, Post, Req } from '@nestjs/common';
import type { Request } from 'express';
import { Public } from '../auth/public.decorator';
import { LeadType, LeadsService } from './leads.service';

class CreateLeadDto {
  garage_id: string;
  lead_type: LeadType;
  session_id?: string;
}

@Public()
@Controller('leads')
export class LeadsController {
  constructor(private leadsService: LeadsService) {}

  @Post()
  create(@Req() req: Request, @Body() body: CreateLeadDto) {
    const userId = (req.user as any)?.id;
    return this.leadsService.create(body.garage_id, body.lead_type, userId, body.session_id);
  }
}
