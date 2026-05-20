import { z } from "zod";

export const envSchema = z.object({
  DATABASE_URL: z.string().default("postgresql://garageiq:garageiq@localhost:5432/garageiq"),
  REDIS_URL: z.string().default("redis://localhost:6379"),
  JWT_ACCESS_SECRET: z
    .string()
    .default("dev-access-secret-minimum-32-characters-long"),
  JWT_REFRESH_SECRET: z
    .string()
    .default("dev-refresh-secret-minimum-32-characters-long"),
  JWT_ACCESS_EXPIRY: z.string().default("15m"),
  JWT_REFRESH_EXPIRY: z.string().default("7d"),
  OTP_DEV_MODE: z
    .string()
    .optional()
    .transform((v) => v === "true"),
  DEV_OTP_CODE: z.string().default("123456"),
  API_PORT: z.string().optional(),
  CORS_ORIGIN: z.string().optional(),
  GEMINI_API_KEY: z.string().optional(),
  GROQ_API_KEY: z.string().optional(),
  AUTO_APPROVE_REVIEWS: z
    .string()
    .optional()
    .transform((v) => v !== "false"),
});

export type Env = z.infer<typeof envSchema>;
