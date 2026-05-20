import type { CreateLeadRequest, Lead } from "@garageiq/types";
import { apiFetch } from "@/lib/api-client";

export const leadService = {
  create: (body: CreateLeadRequest, token?: string | null) =>
    apiFetch<Lead>("/leads", { method: "POST", body: JSON.stringify(body), token }),
};
