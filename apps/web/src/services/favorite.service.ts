import type { FavoriteItem } from "@garageiq/types";
import { apiFetch } from "@/lib/api-client";

export const favoriteService = {
  list: (token: string) => apiFetch<FavoriteItem[]>("/favorites", { token }),
};
