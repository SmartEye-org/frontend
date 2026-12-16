export interface ApiResponse<T> {
  success: boolean;
  statusCode: number;
  message: string;
  data: T;
  timestamp: string;
}

export interface Statistics {
  total_detections: number;
  unique_persons: number;
  cameras_online: number;
  cameras_total: number;
  violations_today: number;
  residents_count?: number;
  guests_count?: number;
  unknown_count?: number;
  last_24h?: {
    detections: number;
    violations: number;
  };
}
