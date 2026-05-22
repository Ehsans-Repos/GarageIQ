import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

export class SubmitReviewDto {
  rating: number;
  text?: string;
  service_type?: string;
  vehicle_make?: string;
  vehicle_model?: string;
}

@Injectable()
export class ReviewsService {
  constructor(private prisma: PrismaService) {}

  async list(garageId: string) {
    const garage = await this.prisma.garage.findUnique({ where: { id: garageId } });
    if (!garage) throw new NotFoundException('Garage not found');

    const [scraped, userSubmitted] = await Promise.all([
      this.prisma.garageReview.findMany({
        where: { garage_id: garageId },
        orderBy: { review_date: 'desc' },
        take: 10,
        select: { id: true, author_name: true, rating: true, review_text: true, review_date: true },
      }),
      this.prisma.userReview.findMany({
        where: { garage_id: garageId, moderation_status: 'approved' },
        orderBy: { created_at: 'desc' },
        take: 10,
        select: { id: true, rating: true, review_text: true, created_at: true },
      }),
    ]);

    const combined = [
      ...scraped.map((r) => ({
        id: r.id,
        author: r.author_name ?? 'Google Review',
        rating: Number(r.rating),
        text: r.review_text ?? '',
        date: r.review_date,
        source: 'google',
      })),
      ...userSubmitted.map((r) => ({
        id: r.id,
        author: 'Verified User',
        rating: Number(r.rating),
        text: r.review_text ?? '',
        date: r.created_at,
        source: 'user',
      })),
    ].sort((a, b) => new Date(b.date ?? 0).getTime() - new Date(a.date ?? 0).getTime());

    return combined.slice(0, 20);
  }

  async submit(garageId: string, dto: SubmitReviewDto, userId: string) {
    const rating = Number(dto.rating);
    if (!rating || rating < 1 || rating > 5) {
      throw new BadRequestException('Rating must be between 1 and 5');
    }

    const garage = await this.prisma.garage.findUnique({ where: { id: garageId } });
    if (!garage) throw new NotFoundException('Garage not found');

    const review = await this.prisma.userReview.create({
      data: {
        user_id: userId,
        garage_id: garageId,
        rating,
        review_text: dto.text ?? null,
        service_type: dto.service_type ?? null,
        vehicle_make: dto.vehicle_make ?? null,
        vehicle_model: dto.vehicle_model ?? null,
        moderation_status: 'approved',
      },
    });

    return { submitted: true, review_id: review.id };
  }
}
