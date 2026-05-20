import { Injectable, NotFoundException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { PrismaService } from "../../db/prisma.service";
import { JobsService } from "../../jobs/jobs.service";

@Injectable()
export class ReviewsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jobs: JobsService,
    private readonly config: ConfigService,
  ) {}

  async create(
    userId: string,
    data: {
      garage_id: string;
      rating: number;
      review_text?: string;
      service_type?: string;
      vehicle_make?: string;
      vehicle_model?: string;
      is_verified_visit?: boolean;
    },
  ) {
    const garage = await this.prisma.garage.findUnique({ where: { id: data.garage_id } });
    if (!garage) throw new NotFoundException("Garage not found");

    const autoApprove = this.config.get<boolean>("AUTO_APPROVE_REVIEWS");
    const review = await this.prisma.userReview.create({
      data: {
        userId,
        garageId: data.garage_id,
        rating: data.rating,
        reviewText: data.review_text,
        serviceType: data.service_type,
        vehicleMake: data.vehicle_make,
        vehicleModel: data.vehicle_model,
        isVerifiedVisit: data.is_verified_visit ?? false,
        moderationStatus: autoApprove ? "approved" : "pending",
      },
    });

    if (autoApprove) {
      await this.jobs.enqueueEnrichment(data.garage_id);
    }

    return this.toDto(review);
  }

  async update(userId: string, id: string, data: { rating?: number; review_text?: string }) {
    const review = await this.prisma.userReview.findFirst({ where: { id, userId } });
    if (!review) throw new NotFoundException();
    const updated = await this.prisma.userReview.update({
      where: { id },
      data: { rating: data.rating, reviewText: data.review_text },
    });
    return this.toDto(updated);
  }

  async delete(userId: string, id: string) {
    const review = await this.prisma.userReview.findFirst({ where: { id, userId } });
    if (!review) throw new NotFoundException();
    await this.prisma.userReview.delete({ where: { id } });
    return { deleted: true };
  }

  private toDto(review: {
    id: string;
    garageId: string;
    userId: string;
    rating: { toNumber?: () => number } | number | { valueOf: () => number };
    reviewText: string | null;
    serviceType: string | null;
    moderationStatus: string;
    createdAt: Date;
  }) {
    return {
      id: review.id,
      garage_id: review.garageId,
      user_id: review.userId,
      rating: Number(review.rating),
      review_text: review.reviewText,
      service_type: review.serviceType,
      moderation_status: review.moderationStatus,
      created_at: review.createdAt.toISOString(),
    };
  }
}
