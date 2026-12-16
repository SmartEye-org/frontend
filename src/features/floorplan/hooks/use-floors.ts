'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import {
  floorService,
  type CreateFloorPayload,
  type UpdateFloorPayload,
} from '../api/floor-service';
import { getApiErrorMessage } from '@/lib/error';

export const FLOORS_QUERY_KEY = 'floors';

export function useFloors(buildingId?: string) {
  return useQuery({
    queryKey: [FLOORS_QUERY_KEY, buildingId],
    queryFn: () => floorService.getFloors(buildingId),
  });
}

export function useFloor(id: string) {
  return useQuery({
    queryKey: [FLOORS_QUERY_KEY, 'detail', id],
    queryFn: () => floorService.getFloor(id),
    enabled: Boolean(id),
  });
}

export function useCreateFloor() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateFloorPayload) =>
      floorService.createFloor(payload),
    onSuccess: (floor) => {
      void queryClient.invalidateQueries({ queryKey: [FLOORS_QUERY_KEY] });
      toast.success(`Floor "${floor.name}" created`);
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, 'Failed to create floor'));
    },
  });
}

export function useUpdateFloor() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: UpdateFloorPayload;
    }) => floorService.updateFloor(id, payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: [FLOORS_QUERY_KEY] });
      toast.success('Floor updated');
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, 'Failed to update floor'));
    },
  });
}

export function useDeleteFloor() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => floorService.deleteFloor(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: [FLOORS_QUERY_KEY] });
      toast.success('Floor deleted');
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, 'Failed to delete floor'));
    },
  });
}
