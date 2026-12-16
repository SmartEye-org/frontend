'use client';

import { useCallback, useState } from 'react';
import { LayoutDashboard, Shield } from 'lucide-react';
import { ConnectionStatusBadge } from '@/components/shared/connection-status-badge';
import { useCurrentBuildingId } from '@/features/auth';
import { useCameras, type Camera } from '@/features/cameras';
import type { ViolationEvent } from '@/features/violations';
import { cn } from '@/lib/utils';
import { useFloorSelection } from '../hooks/use-floor-selection';
import { useFloorplanAlerts } from '../hooks/use-floorplan-alerts';
import { useFloors } from '../hooks/use-floors';
import { AttentionQueue } from './attention-queue';
import { CameraDetailPanel } from './camera-detail-panel';
import { CameraMarker } from './camera-marker';
import { FloorSelector } from './floor-selector';
import { FloorplanCanvas } from './floorplan-canvas';

export function FloorplanCenterView() {
  const buildingId = useCurrentBuildingId();
  const { data: cameras = [] } = useCameras();
  const { data: floors = [], isLoading: floorsLoading } = useFloors(buildingId);
  const { selectedFloorId, setSelectedFloorId, selectedFloor } =
    useFloorSelection(floors);
  const { isConnected, alertMap, attentionQueue, dismissAlert } =
    useFloorplanAlerts();

  const [selectedCamera, setSelectedCamera] = useState<Camera | null>(null);

  const floorCameras = cameras.filter((c) => c.floor_id === selectedFloorId);

  const handleSelectAlert = useCallback(
    (event: ViolationEvent) => {
      const camera = cameras.find((c) => c.id === event.camera_id);
      if (camera) setSelectedCamera(camera);
    },
    [cameras],
  );

  return (
    <div className="flex h-full bg-slate-950 text-slate-100 overflow-hidden">
      <div className="flex-1 flex flex-col min-w-0">
        <div className="flex items-center justify-between px-4 py-2.5 bg-slate-900/80 border-b border-slate-700/50 backdrop-blur-sm shrink-0">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 text-slate-300">
              <LayoutDashboard className="w-4 h-4 text-sky-400" />
              <span className="font-semibold text-sm">
                Floorplan Command Center
              </span>
            </div>
            <div className="w-px h-4 bg-slate-700" />
            <FloorSelector
              floors={floors}
              selectedFloorId={selectedFloorId}
              onSelect={setSelectedFloorId}
              isLoading={floorsLoading}
            />
          </div>

          <ConnectionStatusBadge isConnected={isConnected} variant="dark" />
        </div>

        <div className="flex-1 relative overflow-hidden bg-slate-900">
          {selectedFloor ? (
            <FloorplanCanvas floor={selectedFloor}>
              {floorCameras.map((camera) => (
                <CameraMarker
                  key={camera.id}
                  camera={camera}
                  hasAlert={alertMap.has(camera.id)}
                  onClick={setSelectedCamera}
                />
              ))}

              {floorCameras.length === 0 && (
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <div className="text-center bg-slate-900/60 backdrop-blur-sm rounded-xl p-6 border border-slate-700/30">
                    <Shield className="w-8 h-8 text-slate-600 mx-auto mb-2" />
                    <p className="text-slate-400 text-sm">
                      No cameras on this floor
                    </p>
                    <p className="text-slate-600 text-xs mt-1">
                      Go to Camera Placement to assign cameras
                    </p>
                  </div>
                </div>
              )}
            </FloorplanCanvas>
          ) : (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center">
                <LayoutDashboard className="w-12 h-12 text-slate-700 mx-auto mb-3" />
                <p className="text-slate-500">
                  {floorsLoading
                    ? 'Loading floors...'
                    : 'Select a floor to view its plan'}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="w-80 shrink-0 flex flex-col border-l border-slate-700/50">
        <div
          className={cn(
            'flex flex-col transition-all duration-300',
            selectedCamera ? 'flex-none max-h-[220px]' : 'flex-1',
          )}
        >
          <div className="flex items-center justify-between px-3 py-2.5 border-b border-slate-700/50 bg-slate-900/80 backdrop-blur-sm shrink-0">
            <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Attention Queue
            </h3>
            <span
              className={cn(
                'text-xs px-1.5 py-0.5 rounded-full font-medium',
                attentionQueue.length > 0
                  ? 'bg-rose-500/20 text-rose-400'
                  : 'bg-slate-800 text-slate-500',
              )}
            >
              {attentionQueue.length}
            </span>
          </div>
          <div className="flex-1 overflow-y-auto p-2">
            <AttentionQueue
              events={attentionQueue}
              onSelect={handleSelectAlert}
              onDismiss={dismissAlert}
            />
          </div>
        </div>

        {selectedCamera && (
          <div className="flex-1 overflow-hidden border-t border-slate-700/50">
            <CameraDetailPanel
              camera={selectedCamera}
              alertEvent={alertMap.get(selectedCamera.id) ?? null}
              onClose={() => setSelectedCamera(null)}
            />
          </div>
        )}
      </div>
    </div>
  );
}
