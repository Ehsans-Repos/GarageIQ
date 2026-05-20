import type { GarageDetail, GarageReview, PaginatedMeta } from "@garageiq/types";
import { apiFetch } from "@/lib/api-client";

export const garageService = {
  getById: (id: string, token?: string | null) =>
    apiFetch<GarageDetail>(`/garages/${id}`, { token }),

  getReviews: (id: string, page = 1) =>
    apiFetch<{ reviews: GarageReview[]; meta: PaginatedMeta }>(
      `/garages/${id}/reviews?page=${page}`,
    ),

  favorite: (id: string, token: string) =>
    apiFetch<{ favorited: boolean }>(`/garages/${id}/favorite`, {
      method: "POST",
      token,
    }),

  unfavorite: (id: string, token: string) =>
    apiFetch<{ favorited: boolean }>(`/garages/${id}/favorite`, {
      method: "DELETE",
      token,
    }),
};
