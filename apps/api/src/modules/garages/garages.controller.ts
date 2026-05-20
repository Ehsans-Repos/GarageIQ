import { Controller, Get, Param, Query, UseGuards } from "@nestjs/common";
import { IsInt, IsOptional, IsString, Max, Min } from "class-validator";
import { Type } from "class-transformer";
import { GaragesService } from "./garages.service";
import { OptionalJwtAuthGuard } from "../../common/guards/optional-jwt.guard";
import { CurrentUser, JwtPayload } from "../../common/decorators/current-user.decorator";

class ListGaragesQuery {
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) page?: number;
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) @Max(50) limit?: number;
  @IsOptional() @IsString() emirate?: string;
  @IsOptional() @IsString() area?: string;
}

class ReviewsQuery {
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) page?: number;
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) @Max(50) limit?: number;
}

@Controller("garages")
export class GaragesController {
  constructor(private readonly garages: GaragesService) {}

  @Get()
  @UseGuards(OptionalJwtAuthGuard)
  list(@Query() query: ListGaragesQuery, @CurrentUser() user?: JwtPayload) {
    return this.garages.list({ ...query, userId: user?.sub });
  }

  @Get(":id")
  @UseGuards(OptionalJwtAuthGuard)
  getById(@Param("id") id: string, @CurrentUser() user?: JwtPayload) {
    return this.garages.getById(id, user?.sub);
  }

  @Get(":id/reviews")
  getReviews(@Param("id") id: string, @Query() query: ReviewsQuery) {
    return this.garages.getReviews(id, query.page, query.limit);
  }
}
