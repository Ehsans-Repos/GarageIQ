const API_BASE = `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/api/v1`;

export interface SearchResult {
  id: string;
  name: string;
  area: string;
  rating: string | number;
  review_count: number;
  distance_km: number | null;
  relevance_score: number;
  profile_completeness: string;
  scores: { trust: number; speed: number; price: number };
  top_tags: Array<{ type: string; value: string }>;
  price_band: string;
  primary_category?: string;
  image_url?: string | null;
}

export interface SearchResponse {
  success: boolean;
  data: {
    query_resolution: {
      service_type: string | null;
      vehicle_brand: string | null;
      location_text: string | null;
      price_band: string | null;
    } | null;
    location_resolution: {
      strategy: string;
      resolved_area: string | null;
      device_coords_used: boolean;
    };
    results: SearchResult[];
    meta: { page: number; limit: number; total: number };
  };
}

export async function searchGarages(params: {
  query?: string;
  filters?: { price_band?: string; service_type?: string; brand?: string; radius_km?: number };
  location?: { lat: number; lng: number };
  page?: number;
  limit?: number;
}): Promise<SearchResponse> {
  const res = await fetch(`${API_BASE}/search/query`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });

  if (!res.ok) {
    throw new Error(`Search failed: ${res.statusText}`);
  }

  return res.json();
}
