import type { UpdateUserRequest, UserProfile } from "@garageiq/types";
import { apiFetch } from "@/lib/api-client";

export const userService = {
  me: (token: string) => apiFetch<UserProfile>("/users/me", { token }),

  update: (body: UpdateUserRequest, token: string) =>
    apiFetch<UserProfile>("/users/me", { method: "PATCH", body: JSON.stringify(body), token }),
};
