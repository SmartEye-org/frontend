'use client';

import type { ReactNode } from 'react';
import { AlertTriangle, Video, VideoOff, Wifi } from 'lucide-react';
import { cn } from '@/lib/utils';
import { CameraStatus, type Camera } from '@/features/cameras';

interface CameraMarkerProps {
  camera: Camera;
  hasAlert: boolean;
  onClick: (camera: Camera) => void;
}

const STATUS_STYLES: Record<CameraStatus, string> = {
  [CameraStatus.ONLINE]: 'bg-emerald-500 border-emerald-400 shadow-emerald-500/50',
  [CameraStatus.OFFLINE]: 'bg-slate-500 border-slate-400 shadow-slate-500/30',
  [CameraStatus.MAINTENANCE]: 'bg-amber-500 border-amber-400 shadow-amber-500/50',
  [CameraStatus.ERROR]: 'bg-rose-500 border-rose-400 shadow-rose-500/50',
};

const STATUS_ICON: Record<CameraStatus, ReactNode> = {
  [CameraStatus.ONLINE]: <Wifi className="w-3 h-3" />,
  [CameraStatus.OFFLINE]: <VideoOff className="w-3 h-3" />,
  [CameraStatus.MAINTENANCE]: <Video className="w-3 h-3" />,
  [CameraStatus.ERROR]: <AlertTriangle className="w-3 h-3" />,
};

export function CameraMarker({ camera, hasAlert, onClick }: CameraMarkerProps) {
  const x = camera.map_x ?? 50;
  const y = camera.map_y ?? 50;

  return (
    <button
      type="button"
      id={`camera-marker-${camera.id}`}
      onClick={() => onClick(camera)}
      className={cn(
        'group absolute -translate-x-1/2 -translate-y-1/2 z-10',
        'flex items-center justify-center',
        'w-8 h-8 rounded-full border-2 shadow-lg cursor-pointer',
        'transition-all duration-200 hover:scale-110 active:scale-95',
        'text-white',
        hasAlert
          ? 'bg-rose-600 border-rose-400 shadow-rose-600/70 animate-pulse ring-2 ring-rose-400 ring-offset-1 ring-offset-slate-900'
          : STATUS_STYLES[camera.status],
      )}
      style={{ left: `${x}%`, top: `${y}%` }}
      title={`${camera.name} — ${camera.status}${hasAlert ? ' ⚠ ALERT' : ''}`}
    >
      {hasAlert ? (
        <AlertTriangle className="w-4 h-4" />
      ) : (
        STATUS_ICON[camera.status]
      )}

      {camera.is_streaming && !hasAlert && (
        <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-sky-400 rounded-full border border-slate-900 animate-pulse" />
      )}

      <span className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 whitespace-nowrap bg-slate-900/90 text-white text-[10px] font-medium px-2 py-0.5 rounded-md opacity-0 group-hover:opacity-100 pointer-events-none border border-slate-700/50 backdrop-blur-sm">
        {camera.name}
      </span>
    </button>
  );
}
