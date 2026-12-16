'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import {
  violationsService,
  type ViolationsFilter,
} from '../api/violations-service';
import { getApiErrorMessage } from '@/lib/error';

export const VIOLATIONS_KEY = ['violations'] as const;
export const VIOLATIONS_STATS_KEY = ['violations', 'stats'] as const;

export function useViolations(filter?: ViolationsFilter) {
  return useQuery({
    queryKey: [...VIOLATIONS_KEY, filter],
    queryFn: () => violationsService.getViolations(filter),
    staleTime: 30_000,
    refetchInterval: 60_000,
  });
}

export function useViolationStats() {
  return useQuery({
    queryKey: VIOLATIONS_STATS_KEY,
    queryFn: () => violationsService.getDashboardStats(),
    staleTime: 60_000,
    refetchInterval: 120_000,
  });
}

export function useAcknowledgeViolation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, notes }: { id: string; notes?: string }) =>
      violationsService.acknowledgeViolation(id, notes),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: VIOLATIONS_KEY });
      toast.success('Đã xác nhận vi phạm');
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, 'Không thể xác nhận vi phạm'));
    },
  });
}

export function useResolveViolation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, notes }: { id: string; notes?: string }) =>
      violationsService.resolveViolation(id, notes),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: VIOLATIONS_KEY });
      void queryClient.invalidateQueries({ queryKey: VIOLATIONS_STATS_KEY });
      toast.success('Đã giải quyết vi phạm');
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, 'Không thể giải quyết vi phạm'));
    },
  });
}
