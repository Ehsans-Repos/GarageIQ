import { Body, Controller, Get, Param, Post, Req, UnauthorizedException } from '@nestjs/common';
import type { Request } from 'express';
import { Public } from '../auth/public.decorator';
import { ReviewsService, SubmitReviewDto } from './reviews.service';

@Controller('reviews')
export class ReviewsController {
  constructor(private reviewsService: ReviewsService) {}

  @Public()
  @Get(':garageId')
  list(@Param('garageId') garageId: string) {
    return this.reviewsService.list(garageId);
  }

  @Post(':garageId')
  submit(
    @Param('garageId') garageId: string,
    @Body() body: SubmitReviewDto,
    @Req() req: Request,
  ) {
    const userId = (req.user as any)?.id;
    if (!userId) throw new UnauthorizedException('Sign in to submit a review');
    return this.reviewsService.submit(garageId, body, userId);
  }
}
