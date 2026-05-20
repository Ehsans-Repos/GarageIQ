export type ProfileCompleteness = "new" | "limited" | "full";
export type PriceBand = "budget" | "mid_range" | "premium";

export interface GarageLocation {
  address_line: string | null;
  area: string | null;
  city: string;
  emirate: string;
  country: string;
  latitude: number;
  longitude: number;
}

export interface GarageTag {
  tag_type: string;
  tag_value: string;
  confidence_score: number | null;
}

export interface GarageScores {
  trust_score: number | null;
  speed_score: number | null;
  price_score: number | null;
  review_confidence_score: number | null;
  overall_score: number | null;
}

export interface GarageListItem {
  id: string;
  name: string;
  slug: string;
  phone: string | null;
  whatsapp: string | null;
  primary_category: string | null;
  location: GarageLocation;
  scores: GarageScores | null;
  tags: GarageTag[];
  profile_completeness: ProfileCompleteness;
  distance_km?: number;
  is_favorited?: boolean;
}

export interface GarageDetail extends GarageListItem {
  website_url: string | null;
  services: string[];
  brand_specializations: string[];
  review_count: number;
  average_rating: number | null;
}

export interface GarageReview {
  id: string;
  author_name: string | null;
  rating: number;
  review_text: string | null;
  review_date: string | null;
  source_provider: string;
}
