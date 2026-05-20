import type {
  ResolveQueryResponse,
  SearchArea,
  SearchQueryRequest,
  SearchQueryResponse,
  SearchSuggestion,
} from "@garageiq/types";
import { apiFetch } from "@/lib/api-client";

export const searchService = {
  query: (body: SearchQueryRequest, token?: string | null) =>
    apiFetch<SearchQueryResponse>("/search/query", {
      method: "POST",
      body: JSON.stringify(body),
      token,
    }),

  resolve: (query: string) =>
    apiFetch<ResolveQueryResponse>("/chat/resolve-query", {
      method: "POST",
      body: JSON.stringify({ query }),
    }),

  areas: () => apiFetch<SearchArea[]>("/search/areas"),

  suggestions: (q?: string) =>
    apiFetch<SearchSuggestion[]>(`/search/suggestions${q ? `?q=${encodeURIComponent(q)}` : ""}`),
};
