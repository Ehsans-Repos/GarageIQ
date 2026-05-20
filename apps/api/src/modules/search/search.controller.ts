import { Body, Controller, Get, Post, Query, UseGuards } from "@nestjs/common";
import {
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  Min,
  ValidateNested,
} from "class-validator";
import { Type } from "class-transformer";
import { SearchService } from "./search.service";
import { OptionalJwtAuthGuard } from "../../common/guards/optional-jwt.guard";
import { CurrentUser, JwtPayload } from "../../common/decorators/current-user.decorator";

class LocationDto {
  @IsNumber() lat!: number;
  @IsNumber() lng!: number;
}

class FiltersDto {
  @IsOptional() @IsString() price_band?: string;
  @IsOptional() @IsString() service_type?: string;
  @IsOptional() @IsString() brand?: string;
  @IsOptional() @IsNumber() radius_km?: number;
}

class SearchQueryDto {
  @IsString() query!: string;
  @IsOptional() @IsString() vehicle_id?: string;
  @IsOptional() @ValidateNested() @Type(() => LocationDto) location?: LocationDto;
  @IsOptional() @ValidateNested() @Type(() => FiltersDto) filters?: FiltersDto;
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) page?: number;
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) @Max(50) limit?: number;
}

@Controller("search")
export class SearchController {
  constructor(private readonly search: SearchService) {}

  @Post("query")
  @UseGuards(OptionalJwtAuthGuard)
  query(@Body() dto: SearchQueryDto, @CurrentUser() user?: JwtPayload) {
    return this.search.query({ ...dto, userId: user?.sub });
  }

  @Get("suggestions")
  suggestions(@Query("q") q?: string) {
    return this.search.getSuggestions(q);
  }

  @Get("areas")
  areas() {
    return this.search.getAreas();
  }
}
