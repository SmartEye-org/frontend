'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { cameraService } from '../api/camera-service';
import { getApiErrorMessage } from '@/lib/error';
import type { CreateCameraPayload, UpdateCameraPayload } from '../types/camera';

export const CAMERAS_QUERY_KEY = ['cameras'] as const;

export function useCameras() {
  return useQuery({
    queryKey: CAMERAS_QUERY_KEY,
    queryFn: () => cameraService.getCameras(),
  });
}

export function useCamera(id: string) {
  return useQuery({
    queryKey: [...CAMERAS_QUERY_KEY, id],
    queryFn: () => cameraService.getCamera(id),
    enabled: Boolean(id),
  });
}

export function useCreateCamera() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateCameraPayload) =>
      cameraService.createCamera(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: CAMERAS_QUERY_KEY });
      toast.success('Camera added successfully');
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, 'Failed to add camera'));
    },
  });
}

export function useUpdateCamera(successMessage = 'Camera updated successfully') {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      updates,
    }: {
      id: string;
      updates: UpdateCameraPayload;
    }) => cameraService.updateCamera(id, updates),
    onSuccess: (_, variables) => {
      void queryClient.invalidateQueries({ queryKey: CAMERAS_QUERY_KEY });
      void queryClient.invalidateQueries({
        queryKey: [...CAMERAS_QUERY_KEY, variables.id],
      });
      toast.success(successMessage);
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, 'Failed to update camera'));
    },
  });
}

export function useDeleteCamera() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => cameraService.deleteCamera(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: CAMERAS_QUERY_KEY });
      toast.success('Camera deleted successfully');
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, 'Failed to delete camera'));
    },
  });
}

export function useStartStream() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      cameraId,
      config,
    }: {
      cameraId: string;
      config?: { fps?: number; buffer_size?: number };
    }) => cameraService.startStream(cameraId, config),
    onSuccess: (data) => {
      void queryClient.invalidateQueries({ queryKey: CAMERAS_QUERY_KEY });
      void queryClient.invalidateQueries({
        queryKey: [...CAMERAS_QUERY_KEY, data.camera_id],
      });
      toast.success('Stream started successfully');
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, 'Failed to start stream'));
    },
  });
}

export function useStopStream() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (cameraId: string) => cameraService.stopStream(cameraId),
    onSuccess: (data) => {
      void queryClient.invalidateQueries({ queryKey: CAMERAS_QUERY_KEY });
      void queryClient.invalidateQueries({
        queryKey: [...CAMERAS_QUERY_KEY, data.camera_id],
      });
      toast.success('Stream stopped successfully');
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, 'Failed to stop stream'));
    },
  });
}

export function useActiveStreams() {
  return useQuery({
    queryKey: ['active-streams'],
    queryFn: () => cameraService.getActiveStreams(),
    refetchInterval: 5000,
  });
}
