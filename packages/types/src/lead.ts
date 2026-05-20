export interface CreateLeadRequest {
  garage_id: string;
  lead_type: "call" | "whatsapp" | "click";
  source_surface: "search" | "garage_detail";
}

export interface Lead {
  id: string;
  garage_id: string;
  lead_type: string;
  created_at: string;
}
