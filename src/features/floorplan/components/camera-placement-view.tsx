'use client';

import { useCallback, useRef, useState } from 'react';
import { Info, MapPin, Save } from 'lucide-react';
import { useCurrentBuildingId } from '@/features/auth';
import { useCameras, useUpdateCamera, type Camera } from '@/features/cameras';
import { cn, formatCoordinates } from '@/lib/utils';
import { useFloorSelection } from '../hooks/use-floor-selection';
import { useFloors } from '../hooks/use-floors';
import { CameraMarker } from './camera-marker';
import { FloorSelector } from './floor-selector';
import { FloorplanCanvas } from './floorplan-canvas';

export function CameraPlacementView() {
  const buildingId = useCurrentBuildingId();
  const { data: cameras = [] } = useCameras();
  const { data: floors = [], isLoading: floorsLoading } = useFloors(buildingId);
  const { selectedFloorId, setSelectedFloorId, selectedFloor } =
    useFloorSelection(floors);
  const updateCamera = useUpdateCamera('Camera placement saved');

  const [pendingCamera, setPendingCamera] = useState<Camera | null>(null);
  const [pendingPosition, setPendingPosition] = useState<{
    x: number;
    y: number;
  } | null>(null);
  const mapRef = useRef<HTMLDivElement>(null);

  const floorCameras = cameras.filter((c) => c.floor_id === selectedFloorId);

  const handleMapClick = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (!pendingCamera || !selectedFloorId || !mapRef.current) return;
      const rect = mapRef.current.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;
      setPendingPosition({
        x: Math.round(x * 10) / 10,
        y: Math.round(y * 10) / 10,
      });
    },
    [pendingCamera, selectedFloorId],
  );

  const handleSave = useCallback(() => {
    if (!pendingCamera || !selectedFloorId || !pendingPosition) return;
    updateCamera.mutate(
      {
        id: pendingCamera.id,
        updates: {
          floor_id: selectedFloorId,
          map_x: pendingPosition.x,
          map_y: pendingPosition.y,
        },
      },
      {
        onSuccess: () => {
          setPendingCamera(null);
          setPendingPosition(null);
        },
      },
    );
  }, [pendingCamera, selectedFloorId, pendingPosition, updateCamera]);

  return (
    <div className="flex h-full bg-slate-950 text-slate-100 overflow-hidden">
      <div className="w-64 shrink-0 flex flex-col bg-slate-900 border-r border-slate-700/50">
        <div className="px-4 py-3 border-b border-slate-700/50">
          <h2 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
            <MapPin className="w-4 h-4 text-sky-400" />
            Camera Placement
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Click a camera, then click on the map
          </p>
        </div>

        <div className="px-3 py-2 border-b border-slate-700/50">
          <FloorSelector
            floors={floors}
            selectedFloorId={selectedFloorId}
            onSelect={setSelectedFloorId}
            isLoading={floorsLoading}
          />
        </div>

        <div className="flex-1 overflow-y-auto p-2">
          <p className="text-[10px] text-slate-500 uppercase tracking-wider px-2 mb-2">
            Cameras
          </p>
          {cameras.map((camera) => {
            const coords = formatCoordinates(camera.map_x, camera.map_y);
            return (
              <button
                key={camera.id}
                type="button"
                id={`place-camera-${camera.id}`}
                onClick={() => {
                  setPendingCamera(camera);
                  setPendingPosition(null);
                }}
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
                  {coords && (
                    <span className="text-slate-600">• {coords}</span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex-1 flex flex-col min-w-0">
        <div className="flex items-center justify-between px-4 py-2.5 bg-slate-900/80 border-b border-slate-700/50 shrink-0">
          <div className="flex items-center gap-2 text-sm">
            {pendingCamera ? (
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-sky-400 animate-pulse" />
                <span className="text-sky-300">
                  Placing:{' '}
                  <span className="font-medium">{pendingCamera.name}</span>
                </span>
                {pendingPosition && (
                  <span className="text-slate-500 text-xs">
                    → {formatCoordinates(pendingPosition.x, pendingPosition.y)}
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
              type="button"
              id="save-placement-btn"
              onClick={handleSave}
              disabled={updateCamera.isPending}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-sky-600 hover:bg-sky-500 text-white text-sm rounded-lg transition-colors disabled:opacity-50"
            >
              <Save className="w-3.5 h-3.5" />
              {updateCamera.isPending ? 'Saving...' : 'Save Position'}
            </button>
          )}
        </div>

        <div className="flex-1 relative overflow-hidden">
          <div
            ref={mapRef}
            className={cn(
              'absolute inset-4 rounded-xl overflow-hidden',
              pendingCamera
                ? 'cursor-crosshair ring-2 ring-sky-500/50 ring-offset-2 ring-offset-slate-950'
                : 'cursor-default',
            )}
            onClick={handleMapClick}
          >
            <FloorplanCanvas
              floor={selectedFloor}
              placeholderHint="Click anywhere to place the selected camera"
            >
              {floorCameras.map((camera) => (
                <CameraMarker
                  key={camera.id}
                  camera={camera}
                  hasAlert={false}
                  onClick={(c) => {
                    setPendingCamera(c);
                    setPendingPosition(null);
                  }}
                />
              ))}

              {pendingPosition && (
                <div
                  className="absolute -translate-x-1/2 -translate-y-1/2 z-20 pointer-events-none"
                  style={{
                    left: `${pendingPosition.x}%`,
                    top: `${pendingPosition.y}%`,
                  }}
                >
                  <div className="w-8 h-8 rounded-full bg-sky-500/30 border-2 border-sky-400 border-dashed animate-pulse flex items-center justify-center">
                    <div className="w-2 h-2 rounded-full bg-sky-400" />
                  </div>
                </div>
              )}
            </FloorplanCanvas>
          </div>
        </div>
      </div>
    </div>
  );
}
