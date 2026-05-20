import type { CreateVehicleRequest, UpdateVehicleRequest, Vehicle } from "@garageiq/types";
import { apiFetch } from "@/lib/api-client";

export const vehicleService = {
  list: (token: string) => apiFetch<Vehicle[]>("/vehicles", { token }),

  create: (body: CreateVehicleRequest, token: string) =>
    apiFetch<Vehicle>("/vehicles", { method: "POST", body: JSON.stringify(body), token }),

  update: (id: string, body: UpdateVehicleRequest, token: string) =>
    apiFetch<Vehicle>(`/vehicles/${id}`, { method: "PATCH", body: JSON.stringify(body), token }),

  delete: (id: string, token: string) =>
    apiFetch<{ deleted: boolean }>(`/vehicles/${id}`, { method: "DELETE", token }),
};
