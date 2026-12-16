export type ViolationSeverity = 'low' | 'medium' | 'high' | 'critical';

export interface Detection {
  id: string;
  bbox: [number, number, number, number];
  confidence: number;
  action: string;
  person_type: 'unknown' | 'resident' | 'guest' | 'staff';
  person_id?: string;
  person_name?: string;
  face_confidence?: number;
  violation_detected: boolean;
  timestamp: string;
}

export interface Violation {
  id: string;
  track_id: string;
  type: string;
  violation_type?: string;
  severity: ViolationSeverity;
  camera_id: string;
  location: string;
  timestamp: string;
  description: string;
  snapshot_url?: string;
  video_url?: string;
  resolved: boolean;
  acknowledged?: boolean;
  acknowledged_at?: string;
  person_type?: 'resident' | 'guest' | 'unknown';
  person_name?: string;
  floor_id?: string | null;
  map_x?: number | null;
  map_y?: number | null;
  ai_metadata?: {
    confidence?: number;
    bbox?: [number, number, number, number];
    track_id?: string;
  } | null;
}

export interface ViolationEvent {
  event_id: string;
  type: 'violation';
  building_id: string | null;
  floor_id: string | null;
  camera_id: string;
  violation_type: string;
  severity: ViolationSeverity;
  timestamp: string;
  map_anchor: { x: number | null; y: number | null; source: string };
  evidence: { snapshot_url: string | null; video_url: string | null };
  ai: { confidence?: number; bbox?: number[]; track_id?: string };
}

export interface TrackingRoute {
  track_id: string;
  person_type: 'resident' | 'guest' | 'unknown';
  person_name?: string;
  route: Array<{
    camera_id: string;
    camera_name: string;
    timestamp: string;
    action?: string;
  }>;
  start_time: string;
  end_time?: string;
  duration_seconds?: number;
  violation_detected: boolean;
}
