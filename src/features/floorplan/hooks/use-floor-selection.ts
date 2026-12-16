'use client';

import { useMemo, useState } from 'react';
import type { Floor } from '../types/floor';

export function useFloorSelection(floors: Floor[]) {
  const [manualFloorId, setSelectedFloorId] = useState<string | null>(null);

  const selectedFloor = useMemo(() => {
    if (manualFloorId) {
      const matched = floors.find((f) => f.id === manualFloorId);
      if (matched) return matched;
    }
    return floors.find((f) => f.level === 1) ?? floors[0] ?? null;
  }, [floors, manualFloorId]);

  return {
    selectedFloorId: selectedFloor?.id ?? null,
    setSelectedFloorId,
    selectedFloor,
  };
}
