'use client';

import React, { useState, useRef, useCallback } from 'react';
import { useCameras } from '@/hooks/use-camera-queries';
import { useFloors } from '@/hooks/use-floors';
import { FloorSelector } from '@/components/floorplan/FloorSelector';
import { CameraMarker } from '@/components/floorplan/CameraMarker';
import type { Camera, Floor } from '@/types';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { cameraService } from '@/lib/api/camera-service';
import { toast } from 'sonner';
import { useAuthStore } from '@/store/auth-store';
import { MapPin, Save, Info } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function CameraPlacementPage() {
  const user = useAuthStore((s) => s.user);
  const buildingId = user?.building?.id;

  const { data: cameras = [], refetch: refetchCameras } = useCameras();
  const { data: floors = [], isLoading: floorsLoading } = useFloors(buildingId ?? undefined);

  const [selectedFloorId, setSelectedFloorId] = useState<string | null>(null);
  const [pendingCamera, setPendingCamera] = useState<Camera | null>(null);
  const [pendingPosition, setPendingPosition] = useState<{ x: number; y: number } | null>(null);
  const mapRef = useRef<HTMLDivElement>(null);
  const queryClient = useQueryClient();

  const selectedFloor = floors.find((f) => f.id === selectedFloorId) ?? null;
  const floorCameras = cameras.filter((c) => c.floor_id === selectedFloorId);
  const unassignedCameras = cameras.filter((c) => !c.floor_id || c.floor_id === selectedFloorId);

  const savePlacement = useMutation({
    mutationFn: ({ cameraId, floorId, x, y }: { cameraId: string; floorId: string; x: number; y: number }) =>
      cameraService.updateCamera(cameraId, { floor_id: floorId, map_x: x, map_y: y } as any),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cameras'] });
      setPendingCamera(null);
      setPendingPosition(null);
      toast.success('Camera placement saved');
    },
    onError: () => toast.error('Failed to save placement'),
  });

  const handleMapClick = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (!pendingCamera || !selectedFloorId || !mapRef.current) return;
    const rect = mapRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setPendingPosition({ x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10 });
  }, [pendingCamera, selectedFloorId]);

  const handleSave = useCallback(() => {
    if (!pendingCamera || !selectedFloorId || !pendingPosition) return;
    savePlacement.mutate({
      cameraId: pendingCamera.id,
      floorId: selectedFloorId,
      x: pendingPosition.x,
      y: pendingPosition.y,
    });
  }, [pendingCamera, selectedFloorId, pendingPosition, savePlacement]);

  return (
    <div className="flex h-full bg-slate-950 text-slate-100 overflow-hidden">
      {/* LEFT PANEL: Camera list */}
      <div className="w-64 shrink-0 flex flex-col bg-slate-900 border-r border-slate-700/50">
        <div className="px-4 py-3 border-b border-slate-700/50">
          <h2 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
            <MapPin className="w-4 h-4 text-sky-400" />
            Camera Placement
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">Click a camera, then click on the map</p>
        </div>

        {/* Floor selector */}
        <div className="px-3 py-2 border-b border-slate-700/50">
          <FloorSelector
            floors={floors}
            selectedFloorId={selectedFloorId}
            onSelect={setSelectedFloorId}
            isLoading={floorsLoading}
          />
        </div>

        {/* Camera list */}
        <div className="flex-1 overflow-y-auto p-2">
          <p className="text-[10px] text-slate-500 uppercase tracking-wider px-2 mb-2">Cameras</p>
          {cameras.map((camera) => (
            <button
              key={camera.id}
              id={`place-camera-${camera.id}`}
              onClick={() => { setPendingCamera(camera); setPendingPosition(null); }}
              className={cn(
                'w-full text-left px-3 py-2.5 rounded-lg mb-1 transition-all duration-150',
                'border text-sm',
                pendingCamera?.id === camera.id
                  ? 'bg-sky-950/50 border-sky-600/50 text-sky-300'
                  : 'bg-slate-800/40 border-slate-700/30 text-slate-300 hover:bg-slate-800/70',
              )}
            >
              <div className="font-medium truncate">{camera.name}</div>
              <div className="text-xs text-slate-500 mt-0.5 flex items-center gap-1">
                {camera.floor_id ? (
                  <span className="text-emerald-500">✓ Placed</span>
                ) : (
                  <span className="text-amber-500">Unplaced</span>
                )}
                {camera.map_x != null && (
                  <span className="text-slate-600">• ({camera.map_x.toFixed(1)}%, {camera.map_y?.toFixed(1)}%)</span>
                )}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* RIGHT: Map area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Toolbar */}
        <div className="flex items-center justify-between px-4 py-2.5 bg-slate-900/80 border-b border-slate-700/50 shrink-0">
          <div className="flex items-center gap-2 text-sm">
            {pendingCamera ? (
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-sky-400 animate-pulse" />
                <span className="text-sky-300">
                  Placing: <span className="font-medium">{pendingCamera.name}</span>
                </span>
                {pendingPosition && (
                  <span className="text-slate-500 text-xs">
                    → ({pendingPosition.x}%, {pendingPosition.y}%)
                  </span>
                )}
              </div>
            ) : (
              <span className="text-slate-500 flex items-center gap-1.5">
                <Info className="w-3.5 h-3.5" />
                Select a camera from the list, then click on the map to place it
              </span>
            )}
          </div>

          {pendingCamera && pendingPosition && (
            <button
              id="save-placement-btn"
              onClick={handleSave}
              disabled={savePlacement.isPending}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-sky-600 hover:bg-sky-500 text-white text-sm rounded-lg transition-colors disabled:opacity-50"
            >
              <Save className="w-3.5 h-3.5" />
              {savePlacement.isPending ? 'Saving...' : 'Save Position'}
            </button>
          )}
        </div>

        {/* Map */}
        <div className="flex-1 relative overflow-hidden">
          <div
            ref={mapRef}
            className={cn(
              'absolute inset-4 rounded-xl overflow-hidden',
              pendingCamera ? 'cursor-crosshair' : 'cursor-default',
              pendingCamera ? 'ring-2 ring-sky-500/50 ring-offset-2 ring-offset-slate-950' : '',
            )}
            onClick={handleMapClick}
          >
            {selectedFloor?.map_image_url ? (
              <img
                src={selectedFloor.map_image_url}
                alt="Floorplan"
                className="w-full h-full object-contain pointer-events-none select-none"
                draggable={false}
              />
            ) : (
              <div className="w-full h-full bg-slate-800/30 border-2 border-dashed border-slate-700/50 rounded-xl flex items-center justify-center">
                <div
                  className="absolute inset-0 opacity-10"
                  style={{
                    backgroundImage: 'linear-gradient(to right, #475569 1px, transparent 1px), linear-gradient(to bottom, #475569 1px, transparent 1px)',
                    backgroundSize: '48px 48px',
                  }}
                />
                <div className="text-center z-10">
                  <MapPin className="w-8 h-8 text-slate-600 mx-auto mb-2" />
                  <p className="text-slate-500 text-sm">
                    {selectedFloor ? `${selectedFloor.name} — no floorplan image` : 'Select a floor'}
                  </p>
                  <p className="text-slate-700 text-xs mt-1">Click anywhere to place the selected camera</p>
                </div>
              </div>
            )}

            {/* Existing camera markers */}
            {floorCameras.map((camera) => (
              <CameraMarker
                key={camera.id}
                camera={camera}
                hasAlert={false}
                onClick={(c) => { setPendingCamera(c); setPendingPosition(null); }}
              />
            ))}

            {/* Pending position preview */}
            {pendingPosition && (
              <div
                className="absolute -translate-x-1/2 -translate-y-1/2 z-20 pointer-events-none"
                style={{ left: `${pendingPosition.x}%`, top: `${pendingPosition.y}%` }}
              >
                <div className="w-8 h-8 rounded-full bg-sky-500/30 border-2 border-sky-400 border-dashed animate-pulse flex items-center justify-center">
                  <div className="w-2 h-2 rounded-full bg-sky-400" />
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
