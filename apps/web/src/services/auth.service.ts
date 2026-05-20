import type { AuthTokens, SignupRequest, SignupResponse, VerifyOtpRequest } from "@garageiq/types";
import { apiFetch } from "@/lib/api-client";

export const authService = {
  signup: (body: SignupRequest) =>
    apiFetch<SignupResponse>("/auth/signup", { method: "POST", body: JSON.stringify(body) }),

  verifyOtp: (body: VerifyOtpRequest) =>
    apiFetch<AuthTokens>("/auth/verify-otp", { method: "POST", body: JSON.stringify(body) }),

  refresh: (refresh_token: string) =>
    apiFetch<{ access_token: string }>("/auth/refresh", {
      method: "POST",
      body: JSON.stringify({ refresh_token }),
    }),
};
