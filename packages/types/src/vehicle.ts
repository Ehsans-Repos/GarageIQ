export interface Vehicle {
  id: string;
  user_id: string;
  make: string;
  model: string;
  year: number;
  trim: string | null;
  mileage_km: number | null;
  is_primary: boolean;
  created_at: string;
  updated_at: string;
}

export interface CreateVehicleRequest {
  make: string;
  model: string;
  year: number;
  trim?: string;
  mileage_km?: number;
}

export interface UpdateVehicleRequest {
  make?: string;
  model?: string;
  year?: number;
  trim?: string;
  mileage_km?: number;
  is_primary?: boolean;
}
