export interface SignupRequest {
  email: string;
  full_name: string;
}

export interface SignupResponse {
  user_id: string;
  otp_sent: boolean;
}

export interface VerifyOtpRequest {
  email: string;
  otp: string;
}

export interface AuthTokens {
  access_token: string;
  refresh_token: string;
  user: {
    id: string;
    email: string;
    full_name: string | null;
  };
}

export interface RefreshTokenRequest {
  refresh_token: string;
}

export interface RefreshTokenResponse {
  access_token: string;
}
