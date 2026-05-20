"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Button, Input } from "@garageiq/ui";
import { reviewService } from "@/services/review.service";
import { useAuthStore } from "@/stores/auth-store";

export function ReviewForm() {
  const params = useSearchParams();
  const router = useRouter();
  const garageId = params.get("garage_id") ?? "";
  const token = useAuthStore((s) => s.accessToken);
  const [rating, setRating] = useState(5);
  const [text, setText] = useState("");

  const mutation = useMutation({
    mutationFn: () =>
      reviewService.create(
        { garage_id: garageId, rating, review_text: text },
        token!,
      ),
    onSuccess: () => router.push(`/garages/${garageId}`),
  });

  if (!token) {
    return <p className="p-6">Please log in to write a review</p>;
  }

  return (
    <div className="px-4 py-6">
      <h1 className="font-display text-2xl font-bold">Write a review</h1>
      <div className="mt-6 flex flex-col gap-4">
        <label className="text-sm">Rating (1-5)</label>
        <Input
          type="number"
          min={1}
          max={5}
          value={rating}
          onChange={(e) => setRating(Number(e.target.value))}
        />
        <Input
          placeholder="Your experience..."
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <Button onClick={() => mutation.mutate()} disabled={mutation.isPending}>
          Submit review
        </Button>
      </div>
    </div>
  );
}
