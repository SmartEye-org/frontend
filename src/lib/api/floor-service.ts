import { BaseApiService } from './base-service';
import type { Floor, ApiResponse } from '@/types';

export interface CreateFloorPayload {
  building_id: string;
  name: string;
  level: number;
  map_image_url?: string;
  map_width?: number;
  map_height?: number;
}

export interface UpdateFloorPayload extends Partial<CreateFloorPayload> {}

class FloorService extends BaseApiService {
  constructor() {
    super('/floors');
  }

  async getFloors(buildingId?: string): Promise<Floor[]> {
    const params = buildingId ? { buildingId } : undefined;
    const response = await this.get<Floor[]>('', params as Record<string, unknown>);
    return response || [];
  }

  async getFloor(id: string): Promise<Floor> {
    return this.get<Floor>(`/${id}`);
  }

  async createFloor(payload: CreateFloorPayload): Promise<Floor> {
    return this.post<Floor>('', payload);
  }

  async updateFloor(id: string, payload: UpdateFloorPayload): Promise<Floor> {
    return this.patch<Floor>(`/${id}`, payload);
  }

  async deleteFloor(id: string): Promise<void> {
    return this.delete(`/${id}`);
  }
}

export const floorService = new FloorService();
