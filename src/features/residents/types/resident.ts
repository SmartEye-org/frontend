export interface Resident {
  id: string;
  name: string;
  apartment: string;
  phone?: string;
  email?: string;
  photo_url?: string;
  face_encoding?: number[];
  status: 'active' | 'inactive';
  registered_at: string;
}
