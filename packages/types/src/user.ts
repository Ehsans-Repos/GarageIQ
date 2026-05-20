export interface UserProfile {
  id: string;
  email: string;
  full_name: string | null;
  profile_image_url: string | null;
  created_at: string;
}

export interface UpdateUserRequest {
  full_name?: string;
  profile_image_url?: string;
}
