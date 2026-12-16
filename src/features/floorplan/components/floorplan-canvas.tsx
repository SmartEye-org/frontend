'use client';

import type { ReactNode } from 'react';
import { MapPin } from 'lucide-react';
import type { Floor } from '../types/floor';
import { cn } from '@/lib/utils';

interface FloorplanCanvasProps {
  floor: Floor | null;
  placeholderHint?: string;
  children?: ReactNode;
  className?: string;
}

export function FloorplanCanvas({
  floor,
  placeholderHint = 'No floorplan image uploaded',
  children,
  className,
}: FloorplanCanvasProps) {
  return (
    <div className={cn('relative w-full h-full', className)}>
      {floor?.map_image_url ? (
        <img
          src={floor.map_image_url}
          alt={`${floor.name} floorplan`}
          className="w-full h-full object-contain pointer-events-none select-none"
          draggable={false}
        />
      ) : (
        <div className="w-full h-full flex items-center justify-center">
          <div className="relative w-[90%] h-[90%] border-2 border-dashed border-slate-700/50 rounded-2xl bg-slate-800/20 flex items-center justify-center">
            <div
              className="absolute inset-0 rounded-2xl opacity-15 pointer-events-none"
              style={{
                backgroundImage:
                  'linear-gradient(to right, #334155 1px, transparent 1px), linear-gradient(to bottom, #334155 1px, transparent 1px)',
                backgroundSize: '40px 40px',
              }}
            />
            <div className="absolute inset-8 border border-slate-600/35 rounded-lg pointer-events-none">
              <div className="absolute top-0 left-0 w-1/3 h-1/2 border-r border-b border-slate-600/25" />
              <div className="absolute top-0 left-1/3 w-1/3 h-1/2 border-r border-b border-slate-600/25" />
              <div className="absolute top-1/2 left-0 w-1/2 h-1/2 border-r border-slate-600/25" />
            </div>
            <div className="text-center z-10 pointer-events-none">
              <MapPin className="w-8 h-8 text-slate-600 mx-auto mb-2" />
              <p className="text-slate-400 text-sm font-mono">
                {floor ? floor.name : 'Select a floor'}
              </p>
              <p className="text-slate-600 text-xs mt-1">{placeholderHint}</p>
            </div>
          </div>
        </div>
      )}
      {children}
    </div>
  );
}
