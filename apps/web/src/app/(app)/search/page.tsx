import { Suspense } from "react";
import { SearchContent } from "./search-content";

export default function SearchPage() {
  return (
    <Suspense fallback={<p className="p-6 text-center">Loading search...</p>}>
      <SearchContent />
    </Suspense>
  );
}
