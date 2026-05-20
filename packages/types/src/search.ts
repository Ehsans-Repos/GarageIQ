export interface SearchQueryRequest {
  query: string;
  vehicle_id?: string;
  location?: { lat: number; lng: number };
  filters?: {
    price_band?: "budget" | "mid_range" | "premium";
    service_type?: string;
    brand?: string;
    radius_km?: number;
  };
  page?: number;
  limit?: number;
}

export interface QueryResolution {
  service_type: string | null;
  brand: string | null;
  price_band: string | null;
  urgency: string | null;
  location_area?: string | null;
  location_emirate?: string | null;
}

export interface SearchQueryResponse {
  query_resolution: QueryResolution;
  results: import("./garage").GarageListItem[];
  meta: import("./api-response").PaginatedMeta;
}

export interface ResolveQueryRequest {
  query: string;
}

export interface ResolveQueryResponse {
  intent: QueryResolution;
}

export interface SearchArea {
  emirate: string;
  areas: string[];
}

export interface SearchSuggestion {
  text: string;
  type: "query" | "service" | "area";
}
