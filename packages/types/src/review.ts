export interface CreateReviewRequest {
  garage_id: string;
  rating: number;
  review_text?: string;
  service_type?: string;
  vehicle_make?: string;
  vehicle_model?: string;
  is_verified_visit?: boolean;
}

export interface UserReview {
  id: string;
  garage_id: string;
  user_id: string;
  rating: number;
  review_text: string | null;
  service_type: string | null;
  moderation_status: "pending" | "approved" | "rejected";
  created_at: string;
}

export interface UpdateReviewRequest {
  rating?: number;
  review_text?: string;
}
