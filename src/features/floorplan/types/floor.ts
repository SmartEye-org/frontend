export interface Floor {
  id: string;
  building_id: string;
  name: string;
  level: number;
  map_image_url?: string | null;
  map_width?: number | null;
  map_height?: number | null;
  created_at: string;
  updated_at: string;
}
