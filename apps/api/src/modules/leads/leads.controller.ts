import { Body, Controller, Post, UseGuards } from "@nestjs/common";
import { IsIn, IsUUID } from "class-validator";
import { LeadsService } from "./leads.service";
import { OptionalJwtAuthGuard } from "../../common/guards/optional-jwt.guard";
import { CurrentUser, JwtPayload } from "../../common/decorators/current-user.decorator";

class CreateLeadDto {
  @IsUUID() garage_id!: string;
  @IsIn(["call", "whatsapp", "click"]) lead_type!: "call" | "whatsapp" | "click";
  @IsIn(["search", "garage_detail"]) source_surface!: "search" | "garage_detail";
}

@Controller("leads")
export class LeadsController {
  constructor(private readonly leads: LeadsService) {}

  @Post()
  @UseGuards(OptionalJwtAuthGuard)
  create(@Body() dto: CreateLeadDto, @CurrentUser() user?: JwtPayload) {
    return this.leads.create(dto, user?.sub);
  }
}
