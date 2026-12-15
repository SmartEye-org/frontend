'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useCameras } from '@/hooks/use-camera-queries';
import { useFloors } from '@/hooks/use-floors';
import { wsClient } from '@/lib/api/websocket-client';
import type { Camera, Floor, ViolationEvent } from '@/types';
import { CameraMarker } from '@/components/floorplan/CameraMarker';
import { FloorSelector } from '@/components/floorplan/FloorSelector';
import { AttentionQueue } from '@/components/floorplan/AttentionQueue';
import { CameraDetailPanel } from '@/components/floorplan/CameraDetailPanel';
import { useAuthStore } from '@/store/auth-store';
import { Shield, Wifi, WifiOff, LayoutDashboard } from 'lucide-react';
import { cn } from '@/lib/utils';

/** Map of camera_id → list of unacknowledged ViolationEvents */
type AlertMap = Map<string, ViolationEvent>;

export default function FloorplanPage() {
  const { data: cameras = [] } = useCameras();
  const user = useAuthStore((s) => s.user);
  const buildingId = user?.building?.id;

  const { data: floors = [], isLoading: floorsLoading } = useFloors(buildingId ?? undefined);

  const [selectedFloorId, setSelectedFloorId] = useState<string | null>(null);
  const [selectedCamera, setSelectedCamera] = useState<Camera | null>(null);
  const [alertMap, setAlertMap] = useState<AlertMap>(new Map());
  const [attentionQueue, setAttentionQueue] = useState<ViolationEvent[]>([]);
  const [isConnected, setIsConnected] = useState(false);

  // Auto-select first floor
  useEffect(() => {
    if (!selectedFloorId && floors.length > 0) {
      const ground = floors.find((f) => f.level === 1) ?? floors[0];
      setSelectedFloorId(ground.id);
    }
  }, [floors, selectedFloorId]);

  // WebSocket: violation events
  useEffect(() => {
    wsClient.connect();
    const pollInterval = setInterval(() => setIsConnected(wsClient.isConnected()), 1000);

    const onViolation = (data: any) => {
      const event = data as ViolationEvent;
      if (!event.event_id) return;

      // Update alert map for the camera marker
      setAlertMap((prev) => {
        const next = new Map(prev);
        next.set(event.camera_id, event);
        return next;
      });

      // Push to attention queue (deduplicate by event_id)
      setAttentionQueue((prev) => {
        const already = prev.find((e) => e.event_id === event.event_id);
        if (already) return prev;
        return [event, ...prev].slice(0, 50);
      });
    };

    wsClient.on('violation', onViolation as any);
    return () => {
      clearInterval(pollInterval);
      wsClient.off('violation', onViolation as any);
    };
  }, []);

  const selectedFloor = floors.find((f) => f.id === selectedFloorId) ?? null;
  const floorCameras = cameras.filter((c) => c.floor_id === selectedFloorId);

  const handleDismissAlert = useCallback((eventId: string) => {
    setAttentionQueue((prev) => prev.filter((e) => e.event_id !== eventId));
    // Remove from alertMap if this was the latest event for that camera
    setAlertMap((prev) => {
      const next = new Map(prev);
      for (const [cameraId, evt] of next.entries()) {
        if (evt.event_id === eventId) next.delete(cameraId);
      }
      return next;
    });
  }, []);

  const handleSelectAlert = useCallback((event: ViolationEvent) => {
    const camera = cameras.find((c) => c.id === event.camera_id);
    if (camera) setSelectedCamera(camera);
  }, [cameras]);

  return (
    <div className="flex h-full bg-slate-950 text-slate-100 overflow-hidden">
      {/* === LEFT: Floor Plan === */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Toolbar */}
        <div className="flex items-center justify-between px-4 py-2.5 bg-slate-900/80 border-b border-slate-700/50 backdrop-blur-sm shrink-0">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 text-slate-300">
              <LayoutDashboard className="w-4 h-4 text-sky-400" />
              <span className="font-semibold text-sm">Floorplan Command Center</span>
            </div>
            <div className="w-px h-4 bg-slate-700" />
            <FloorSelector
              floors={floors}
              selectedFloorId={selectedFloorId}
              onSelect={setSelectedFloorId}
              isLoading={floorsLoading}
            />
          </div>

          {/* WS status */}
          <div className={cn(
            'flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full border',
            isConnected
              ? 'text-emerald-400 border-emerald-800/50 bg-emerald-950/30'
              : 'text-rose-400 border-rose-800/50 bg-rose-950/30',
          )}>
            {isConnected ? <Wifi className="w-3 h-3" /> : <WifiOff className="w-3 h-3" />}
            {isConnected ? 'Live' : 'Offline'}
          </div>
        </div>

        {/* Map area */}
        <div className="flex-1 relative overflow-hidden bg-slate-900">
          {selectedFloor ? (
            <>
              {/* Floorplan image or placeholder */}
              <div className="absolute inset-0">
                {selectedFloor.map_image_url ? (
                  <img
                    src={selectedFloor.map_image_url}
                    alt={`${selectedFloor.name} floorplan`}
                    className="w-full h-full object-contain"
                    draggable={false}
                  />
                ) : (
                  <FloorplanPlaceholder floor={selectedFloor} />
                )}
              </div>

              {/* Camera markers */}
              {floorCameras.map((camera) => (
                <CameraMarker
                  key={camera.id}
                  camera={camera}
                  hasAlert={alertMap.has(camera.id)}
                  onClick={setSelectedCamera}
                />
              ))}

              {/* No cameras on floor */}
              {floorCameras.length === 0 && (
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <div className="text-center bg-slate-900/60 backdrop-blur-sm rounded-xl p-6 border border-slate-700/30">
                    <Shield className="w-8 h-8 text-slate-600 mx-auto mb-2" />
                    <p className="text-slate-400 text-sm">No cameras on this floor</p>
                    <p className="text-slate-600 text-xs mt-1">
                      Go to Admin → Camera Placement to assign cameras
                    </p>
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center">
                <LayoutDashboard className="w-12 h-12 text-slate-700 mx-auto mb-3" />
                <p className="text-slate-500">
                  {floorsLoading ? 'Loading floors...' : 'Select a floor to view its plan'}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* === RIGHT SIDEBAR: Attention Queue + Detail Panel === */}
      <div className="w-80 shrink-0 flex flex-col border-l border-slate-700/50">
        {/* Attention Queue */}
        <div
          className={cn(
            'flex flex-col transition-all duration-300',
            selectedCamera ? 'flex-none' : 'flex-1',
          )}
          style={{ maxHeight: selectedCamera ? '220px' : undefined }}
        >
          <div className="flex items-center justify-between px-3 py-2.5 border-b border-slate-700/50 bg-slate-900/80 backdrop-blur-sm shrink-0">
            <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Attention Queue
            </h3>
            <span className={cn(
              'text-xs px-1.5 py-0.5 rounded-full font-medium',
              attentionQueue.length > 0
                ? 'bg-rose-500/20 text-rose-400'
                : 'bg-slate-800 text-slate-500',
            )}>
              {attentionQueue.length}
            </span>
          </div>
          <div className="flex-1 overflow-y-auto p-2">
            <AttentionQueue
              events={attentionQueue}
              onSelect={handleSelectAlert}
              onDismiss={handleDismissAlert}
            />
          </div>
        </div>

        {/* Camera detail panel */}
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

/** Placeholder shown when floor has no map_image_url */
function FloorplanPlaceholder({ floor }: { floor: Floor }) {
  return (
    <div className="w-full h-full flex items-center justify-center">
      <div className="relative w-[85%] h-[85%] border-2 border-dashed border-slate-700/50 rounded-2xl bg-slate-800/20">
        {/* Grid pattern */}
        <div
          className="absolute inset-0 rounded-2xl opacity-20"
          style={{
            backgroundImage:
              'linear-gradient(to right, #334155 1px, transparent 1px), linear-gradient(to bottom, #334155 1px, transparent 1px)',
            backgroundSize: '40px 40px',
          }}
        />
        {/* Floor outline simulation */}
        <div className="absolute inset-8 border border-slate-600/40 rounded-lg">
          {/* Rooms simulation */}
          <div className="absolute top-0 left-0 w-1/3 h-1/2 border-r border-b border-slate-600/30" />
          <div className="absolute top-0 left-1/3 w-1/3 h-1/2 border-r border-b border-slate-600/30" />
          <div className="absolute top-1/2 left-0 w-1/2 h-1/2 border-r border-slate-600/30" />
        </div>
        <div className="absolute inset-0 flex items-end justify-end p-6">
          <div className="text-right">
            <p className="text-slate-500 text-xs font-mono">{floor.name}</p>
            <p className="text-slate-600 text-[10px]">No floorplan image uploaded</p>
          </div>
        </div>
      </div>
    </div>
  );
}
