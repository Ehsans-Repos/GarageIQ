import { create } from 'zustand';
import { SearchResult, searchGarages } from '@/services/search';

interface SearchState {
  query: string;
  results: SearchResult[];
  isLoading: boolean;
  error: string | null;
  queryResolution: {
    service_type: string | null;
    vehicle_brand: string | null;
    location_text: string | null;
    price_band: string | null;
  } | null;
  locationStrategy: string;
  total: number;

  setQuery: (q: string) => void;
  runSearch: (query: string) => Promise<void>;
  clearResults: () => void;
}

export const useSearchStore = create<SearchState>((set) => ({
  query: '',
  results: [],
  isLoading: false,
  error: null,
  queryResolution: null,
  locationStrategy: 'none',
  total: 0,

  setQuery: (q) => set({ query: q }),

  runSearch: async (query: string) => {
    set({ isLoading: true, error: null, query });
    try {
      const response = await searchGarages({ query, limit: 20, page: 1 });
      const { data } = response;
      set({
        results: data.results,
        queryResolution: data.query_resolution,
        locationStrategy: data.location_resolution.strategy,
        total: data.meta.total,
        isLoading: false,
      });
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : 'Unknown error';
      set({ error: msg, isLoading: false, results: [] });
    }
  },

  clearResults: () => set({ results: [], query: '', queryResolution: null }),
}));
