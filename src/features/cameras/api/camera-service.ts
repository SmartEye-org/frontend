import { BaseApiService } from '@/lib/api/base-service';
import type { ApiResponse } from '@/types';
import type {
  Camera,
  CreateCameraPayload,
  StreamStatus,
  UpdateCameraPayload,
} from '../types/camera';

export interface StartStreamRequest {
  fps?: number;
  buffer_size?: number;
}

class CameraService extends BaseApiService {
  constructor() {
    super('/cameras');
  }

  async getCameras(): Promise<Camera[]> {
    const response = await this.get<ApiResponse<Camera[]>>('');
    return response.data || [];
  }

  async getCamera(id: string): Promise<Camera> {
    const response = await this.get<ApiResponse<Camera>>(`/${id}`);
    if (!response.data) {
      throw new Error('Camera not found');
    }
    return response.data;
  }

  async createCamera(payload: CreateCameraPayload): Promise<Camera> {
    const response = await this.post<ApiResponse<Camera>>('', payload);
    if (!response.data) {
      throw new Error('Failed to create camera');
    }
    return response.data;
  }

  async updateCamera(
    id: string,
    updates: UpdateCameraPayload,
  ): Promise<Camera> {
    const response = await this.patch<ApiResponse<Camera>>(`/${id}`, updates);
    if (!response.data) {
      throw new Error('Failed to update camera');
    }
    return response.data;
  }

  async deleteCamera(id: string): Promise<void> {
    await this.delete<ApiResponse<void>>(`/${id}`);
  }

  async startStream(
    cameraId: string,
    config?: StartStreamRequest,
  ): Promise<StreamStatus> {
    const response = await this.post<ApiResponse<StreamStatus>>(
      `/${cameraId}/start-stream`,
      config || {},
    );
    if (!response.data) {
      throw new Error('Failed to start stream');
    }
    return response.data;
  }

  async stopStream(cameraId: string): Promise<StreamStatus> {
    const response = await this.post<ApiResponse<StreamStatus>>(
      `/${cameraId}/stop-stream`,
    );
    if (!response.data) {
      throw new Error('Failed to stop stream');
    }
    return response.data;
  }

  async getStreamStatus(cameraId: string): Promise<StreamStatus> {
    const response = await this.get<ApiResponse<StreamStatus>>(
      `/${cameraId}/stream-status`,
    );
    if (!response.data) {
      throw new Error('Failed to get stream status');
    }
    return response.data;
  }

  async getActiveStreams(): Promise<{
    total: number;
    streams: StreamStatus[];
  }> {
    const response = await this.get<
      ApiResponse<{ total: number; streams: StreamStatus[] }>
    >('/active-streams/list');

    return response.data || { total: 0, streams: [] };
  }
}

export const cameraService = new CameraService();
