'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { floorService } from '@/lib/api/floor-service';
import type { CreateFloorPayload, UpdateFloorPayload } from '@/lib/api/floor-service';
import { toast } from 'sonner';
import type { AxiosError } from 'axios';

export const FLOORS_QUERY_KEY = 'floors';

export function useFloors(buildingId?: string) {
  return useQuery({
    queryKey: [FLOORS_QUERY_KEY, buildingId],
    queryFn: () => floorService.getFloors(buildingId),
    enabled: true,
  });
}

export function useFloor(id: string) {
  return useQuery({
    queryKey: [FLOORS_QUERY_KEY, 'detail', id],
    queryFn: () => floorService.getFloor(id),
    enabled: !!id,
  });
}

export function useCreateFloor() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateFloorPayload) => floorService.createFloor(payload),
    onSuccess: (floor) => {
      queryClient.invalidateQueries({ queryKey: [FLOORS_QUERY_KEY] });
      toast.success(`Floor "${floor.name}" created`);
    },
    onError: (err: AxiosError<{ message?: string }>) => {
      toast.error(err.response?.data?.message || 'Failed to create floor');
    },
  });
}

export function useUpdateFloor() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateFloorPayload }) =>
      floorService.updateFloor(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [FLOORS_QUERY_KEY] });
      toast.success('Floor updated');
    },
    onError: (err: AxiosError<{ message?: string }>) => {
      toast.error(err.response?.data?.message || 'Failed to update floor');
    },
  });
}

export function useDeleteFloor() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => floorService.deleteFloor(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [FLOORS_QUERY_KEY] });
      toast.success('Floor deleted');
    },
    onError: (err: AxiosError<{ message?: string }>) => {
      toast.error(err.response?.data?.message || 'Failed to delete floor');
    },
  });
}
