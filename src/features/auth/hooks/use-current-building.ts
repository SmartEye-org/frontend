'use client';

import { useAuthStore } from '../store/auth-store';

export function useCurrentBuildingId(): string | undefined {
  return useAuthStore((state) => state.user?.building?.id);
}
