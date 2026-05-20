"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button, Input } from "@garageiq/ui";
import { useAuthStore } from "@/stores/auth-store";
import { vehicleService } from "@/services/vehicle.service";

const SERVICES = ["AC Repair", "Tyres", "Oil Change", "Brake Service", "Engine Repair"];

export default function OnboardingPage() {
  const router = useRouter();
  const token = useAuthStore((s) => s.accessToken);
  const [step, setStep] = useState(0);
  const [emirate, setEmirate] = useState("Dubai");
  const [services, setServices] = useState<string[]>([]);
  const [make, setMake] = useState("");
  const [model, setModel] = useState("");
  const [year, setYear] = useState("2020");

  async function finish() {
    if (token && make && model) {
      await vehicleService.create(
        { make, model, year: Number(year) },
        token,
      );
    }
    localStorage.setItem("garageiq-emirate", emirate);
    localStorage.setItem("garageiq-services", JSON.stringify(services));
    router.push("/home");
  }

  return (
    <div className="min-h-screen px-6 py-10">
      {step === 0 && (
        <>
          <h1 className="font-display text-2xl font-bold">Where are you based?</h1>
          <select
            className="mt-6 w-full rounded-xl border px-4 py-3"
            value={emirate}
            onChange={(e) => setEmirate(e.target.value)}
          >
            {["Dubai", "Sharjah", "Abu Dhabi"].map((e) => (
              <option key={e} value={e}>
                {e}
              </option>
            ))}
          </select>
          <Button className="mt-8 w-full" onClick={() => setStep(1)}>
            Continue
          </Button>
          <button type="button" className="mt-4 w-full text-sm text-on-surface-variant" onClick={() => router.push("/home")}>
            Skip for now
          </button>
        </>
      )}
      {step === 1 && (
        <>
          <h1 className="font-display text-2xl font-bold">What can we help with?</h1>
          <div className="mt-6 flex flex-wrap gap-2">
            {SERVICES.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() =>
                  setServices((prev) =>
                    prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s],
                  )
                }
                className={`rounded-chip px-4 py-2 text-sm ${
                  services.includes(s) ? "bg-secondary text-white" : "bg-surface-container"
                }`}
              >
                {s}
              </button>
            ))}
          </div>
          <Button className="mt-8 w-full" onClick={() => setStep(2)}>
            Continue
          </Button>
        </>
      )}
      {step === 2 && (
        <>
          <h1 className="font-display text-2xl font-bold">What car do you drive?</h1>
          <div className="mt-6 flex flex-col gap-3">
            <Input placeholder="Make" value={make} onChange={(e) => setMake(e.target.value)} />
            <Input placeholder="Model" value={model} onChange={(e) => setModel(e.target.value)} />
            <Input placeholder="Year" value={year} onChange={(e) => setYear(e.target.value)} />
          </div>
          <Button className="mt-8 w-full" onClick={finish}>
            Get started
          </Button>
          <button type="button" className="mt-4 w-full text-sm text-on-surface-variant" onClick={() => router.push("/home")}>
            Skip for now
          </button>
        </>
      )}
    </div>
  );
}
