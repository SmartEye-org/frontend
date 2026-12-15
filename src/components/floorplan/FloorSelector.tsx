'use client';

import React from 'react';
import type { Floor } from '@/types';
import { Layers, ChevronDown } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface FloorSelectorProps {
  floors: Floor[];
  selectedFloorId: string | null;
  onSelect: (floorId: string) => void;
  isLoading?: boolean;
}

export function FloorSelector({ floors, selectedFloorId, onSelect, isLoading }: FloorSelectorProps) {
  const sorted = [...floors].sort((a, b) => b.level - a.level);

  return (
    <div className="flex items-center gap-2">
      <div className="flex items-center gap-1.5 text-slate-400">
        <Layers className="w-4 h-4" />
        <span className="text-sm font-medium">Floor</span>
      </div>

      <Select
        value={selectedFloorId ?? ''}
        onValueChange={onSelect}
        disabled={isLoading || floors.length === 0}
      >
        <SelectTrigger
          id="floor-selector"
          className="w-44 bg-slate-800/80 border-slate-700 text-slate-100 h-9 text-sm"
        >
          <SelectValue placeholder={isLoading ? 'Loading...' : 'Select floor'} />
        </SelectTrigger>
        <SelectContent className="bg-slate-800 border-slate-700 text-slate-100">
          {sorted.map((floor) => (
            <SelectItem
              key={floor.id}
              value={floor.id}
              className="focus:bg-slate-700 focus:text-white"
            >
              <span className="flex items-center gap-2">
                <span className="text-xs font-mono text-slate-400 w-6 text-right">
                  {floor.level > 0 ? `+${floor.level}` : floor.level}
                </span>
                {floor.name}
              </span>
            </SelectItem>
          ))}
          {floors.length === 0 && !isLoading && (
            <div className="px-2 py-4 text-center text-slate-500 text-sm">
              No floors configured
            </div>
          )}
        </SelectContent>
      </Select>
    </div>
  );
}
