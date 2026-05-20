import { Suspense } from "react";
import { ReviewForm } from "./review-form";

export default function NewReviewPage() {
  return (
    <Suspense fallback={<p className="p-6">Loading...</p>}>
      <ReviewForm />
    </Suspense>
  );
}
