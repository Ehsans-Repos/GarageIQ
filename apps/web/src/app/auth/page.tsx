"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button, Input } from "@garageiq/ui";
import { authService } from "@/services/auth.service";
import { useAuthStore } from "@/stores/auth-store";

export default function AuthPage() {
  const router = useRouter();
  const setAuth = useAuthStore((s) => s.setAuth);
  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");
  const [otp, setOtp] = useState("");
  const [step, setStep] = useState<"form" | "otp">("form");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSignup(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      await authService.signup({ email, full_name: fullName || "User" });
      setStep("otp");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Signup failed");
    } finally {
      setLoading(false);
    }
  }

  async function handleVerify(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const tokens = await authService.verifyOtp({ email, otp });
      setAuth({
        access_token: tokens.access_token,
        refresh_token: tokens.refresh_token,
        user: {
          id: tokens.user.id,
          email: tokens.user.email,
          full_name: tokens.user.full_name ?? null,
        },
      });
      router.push("/onboarding");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Invalid OTP");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col px-6 py-12">
      <h1 className="font-display text-2xl font-bold text-primary">Welcome to GarageIQ</h1>
      <p className="mt-2 text-on-surface-variant">Sign in with email OTP</p>

      {step === "form" ? (
        <form onSubmit={handleSignup} className="mt-8 flex flex-col gap-4">
          <Input
            type="text"
            placeholder="Full name"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
          />
          <Input
            type="email"
            placeholder="Email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          {error && <p className="text-sm text-error">{error}</p>}
          <Button type="submit" disabled={loading}>
            {loading ? "Sending..." : "Send OTP"}
          </Button>
          <p className="text-center text-xs text-on-surface-variant">
            Dev mode: use OTP 123456
          </p>
        </form>
      ) : (
        <form onSubmit={handleVerify} className="mt-8 flex flex-col gap-4">
          <Input
            type="text"
            placeholder="6-digit OTP"
            maxLength={6}
            required
            value={otp}
            onChange={(e) => setOtp(e.target.value)}
          />
          {error && <p className="text-sm text-error">{error}</p>}
          <Button type="submit" disabled={loading}>
            {loading ? "Verifying..." : "Continue"}
          </Button>
        </form>
      )}
    </div>
  );
}
