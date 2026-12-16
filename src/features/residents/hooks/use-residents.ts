'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import {
  residentsService,
  type CreateResidentDto,
} from '../api/residents-service';
import { getApiErrorMessage } from '@/lib/error';

export const RESIDENTS_KEY = ['residents'] as const;

export function useResidents(buildingId?: string) {
  return useQuery({
    queryKey: [...RESIDENTS_KEY, buildingId],
    queryFn: () => residentsService.getResidents(buildingId),
    staleTime: 60_000,
  });
}

export function useResident(id: string) {
  return useQuery({
    queryKey: [...RESIDENTS_KEY, id],
    queryFn: () => residentsService.getResident(id),
    enabled: Boolean(id),
  });
}

export function useCreateResident() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateResidentDto) =>
      residentsService.createResident(data),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: RESIDENTS_KEY });
      toast.success('Đã thêm cư dân mới');
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, 'Không thể thêm cư dân'));
    },
  });
}

export function useUpdateResident() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: string;
      data: Partial<CreateResidentDto>;
    }) => residentsService.updateResident(id, data),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: RESIDENTS_KEY });
      toast.success('Đã cập nhật thông tin cư dân');
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, 'Không thể cập nhật cư dân'));
    },
  });
}

export function useDeleteResident() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => residentsService.deleteResident(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: RESIDENTS_KEY });
      toast.success('Đã xóa cư dân');
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, 'Không thể xóa cư dân'));
    },
  });
}

export function useEnrollFace() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      faceEncoding,
    }: {
      id: string;
      faceEncoding: number[];
    }) => residentsService.enrollFace(id, faceEncoding),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: RESIDENTS_KEY });
      toast.success('Đã đăng ký khuôn mặt');
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, 'Không thể đăng ký khuôn mặt'));
    },
  });
}
