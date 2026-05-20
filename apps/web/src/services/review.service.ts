import type { CreateReviewRequest, UserReview } from "@garageiq/types";
import { apiFetch } from "@/lib/api-client";

export const reviewService = {
  create: (body: CreateReviewRequest, token: string) =>
    apiFetch<UserReview>("/reviews", { method: "POST", body: JSON.stringify(body), token }),
};
