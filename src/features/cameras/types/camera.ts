import type { Detection } from '@/features/violations';

export enum CameraStatus {
  ONLINE = 'online',
  OFFLINE = 'offline',
  MAINTENANCE = 'maintenance',
  ERROR = 'error',
}

export enum StreamType {
  RTSP = 'rtsp',
  HTTP = 'http',
  FILE = 'file',
  WEBCAM = 'webcam',
}

export type CameraZoneType =
  | 'entrance'
  | 'lobby'
  | 'elevator'
  | 'floor'
  | 'restricted';

export interface StreamConfig {
  fps?: number;
  resolution?: string;
  codec?: string;
  buffer_size?: number;
}

export interface Camera {
  id: string;
  name: string;
  location: string;
  zone_type?: string;
  stream_url?: string;
  stream_type: StreamType;
  is_streaming: boolean;
  stream_config?: StreamConfig;
  last_frame_at?: Date;
  frame_count: number;
  status: CameraStatus;
  building_id: string;
  floor_id?: string | null;
  map_x?: number | null;
  map_y?: number | null;
  fov_angle?: number | null;
  fov_width?: number | null;
  fov_range?: number | null;
  created_at: Date;
  updated_at: Date;
}

export interface CreateCameraPayload {
  id: string;
  name: string;
  location: string;
  zone_type?: CameraZoneType;
  stream_url?: string;
  stream_type: StreamType | `${StreamType}`;
  building_id: string;
}

export interface UpdateCameraPayload {
  name?: string;
  location?: string;
  zone_type?: CameraZoneType;
  stream_url?: string;
  stream_type?: StreamType | `${StreamType}`;
  floor_id?: string | null;
  map_x?: number | null;
  map_y?: number | null;
  fov_angle?: number | null;
  fov_width?: number | null;
  fov_range?: number | null;
}

export type CameraLayout = '1x1' | '2x2' | '3x3' | '4x4';

export interface StreamStatus {
  camera_id: string;
  camera_name: string;
  status: CameraStatus;
  is_streaming: boolean;
  stream_type: StreamType;
  last_frame_at: Date | null;
  frame_count: number;
  stream_config: StreamConfig | null;
  stream_instance?: {
    started_at: Date;
    frames_processed: number;
    is_active: boolean;
  };
}

export interface FrameUpdate {
  camera_id: string;
  camera_name: string;
  frame_number: number;
  frame_data: string;
  detections: Detection[];
  total_persons: number;
  timestamp: string;
}
