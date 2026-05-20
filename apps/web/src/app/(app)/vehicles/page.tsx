"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button, Input } from "@garageiq/ui";
import { vehicleService } from "@/services/vehicle.service";
import { useAuthStore } from "@/stores/auth-store";

export default function VehiclesPage() {
  const token = useAuthStore((s) => s.accessToken);
  const qc = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [make, setMake] = useState("");
  const [model, setModel] = useState("");
  const [year, setYear] = useState("2020");

  const { data: vehicles } = useQuery({
    queryKey: ["vehicles", token],
    queryFn: () => vehicleService.list(token!),
    enabled: !!token,
  });

  const createMutation = useMutation({
    mutationFn: () =>
      vehicleService.create({ make, model, year: Number(year) }, token!),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["vehicles"] });
      setShowForm(false);
    },
  });

  if (!token) return <p className="p-6">Please log in</p>;

  return (
    <div className="px-4 py-6">
      <h1 className="font-display text-2xl font-bold">My vehicles</h1>
      <ul className="mt-6 flex flex-col gap-3">
        {vehicles?.map((v) => (
          <li key={v.id} className="rounded-card border p-4">
            <p className="font-semibold">
              {v.year} {v.make} {v.model}
            </p>
            {v.is_primary && <span className="text-xs text-secondary">Primary</span>}
          </li>
        ))}
      </ul>
      {showForm ? (
        <div className="mt-6 flex flex-col gap-3">
          <Input placeholder="Make" value={make} onChange={(e) => setMake(e.target.value)} />
          <Input placeholder="Model" value={model} onChange={(e) => setModel(e.target.value)} />
          <Input placeholder="Year" value={year} onChange={(e) => setYear(e.target.value)} />
          <Button onClick={() => createMutation.mutate()}>Save vehicle</Button>
        </div>
      ) : (
        <Button className="mt-6 w-full" onClick={() => setShowForm(true)}>
          Add vehicle
        </Button>
      )}
    </div>
  );
}
