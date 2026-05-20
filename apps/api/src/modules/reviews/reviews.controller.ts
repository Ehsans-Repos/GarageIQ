import {
  Body,
  Controller,
  Delete,
  Param,
  Patch,
  Post,
  UseGuards,
} from "@nestjs/common";
import {
  IsBoolean,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  Min,
} from "class-validator";
import { JwtAuthGuard } from "../../common/guards/jwt-auth.guard";
import { CurrentUser, JwtPayload } from "../../common/decorators/current-user.decorator";
import { ReviewsService } from "./reviews.service";

class CreateReviewDto {
  @IsUUID() garage_id!: string;
  @IsNumber() @Min(1) @Max(5) rating!: number;
  @IsOptional() @IsString() review_text?: string;
  @IsOptional() @IsString() service_type?: string;
  @IsOptional() @IsString() vehicle_make?: string;
  @IsOptional() @IsString() vehicle_model?: string;
  @IsOptional() @IsBoolean() is_verified_visit?: boolean;
}

class UpdateReviewDto {
  @IsOptional() @IsNumber() @Min(1) @Max(5) rating?: number;
  @IsOptional() @IsString() review_text?: string;
}

@Controller("reviews")
@UseGuards(JwtAuthGuard)
export class ReviewsController {
  constructor(private readonly reviews: ReviewsService) {}

  @Post()
  create(@CurrentUser() user: JwtPayload, @Body() dto: CreateReviewDto) {
    return this.reviews.create(user.sub, dto);
  }

  @Patch(":id")
  update(
    @CurrentUser() user: JwtPayload,
    @Param("id") id: string,
    @Body() dto: UpdateReviewDto,
  ) {
    return this.reviews.update(user.sub, id, dto);
  }

  @Delete(":id")
  delete(@CurrentUser() user: JwtPayload, @Param("id") id: string) {
    return this.reviews.delete(user.sub, id);
  }
}
