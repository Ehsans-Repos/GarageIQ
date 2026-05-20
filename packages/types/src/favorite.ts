import type { GarageListItem } from "./garage";

export interface FavoriteItem {
  id: string;
  garage_id: string;
  created_at: string;
  garage: GarageListItem;
}
