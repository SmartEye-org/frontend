'use client';

import { useState } from 'react';
import { format, formatDistanceToNow } from 'date-fns';
import {
  AlertTriangle,
  Camera as CameraIcon,
  Clock,
  X,
} from 'lucide-react';
import type { Camera } from '@/features/cameras';
import {
  formatViolationTypeName,
  getSeverityMeta,
  useAcknowledgeViolation,
  useResolveViolation,
  useViolations,
  type ViolationEvent,
} from '@/features/violations';
import { cn, formatConfidence } from '@/lib/utils';

interface CameraDetailPanelProps {
  camera: Camera;
  alertEvent: ViolationEvent | null;
  onClose: () => void;
}

export function CameraDetailPanel({
  camera,
  alertEvent,
  onClose,
}: CameraDetailPanelProps) {
  const [activeTab, setActiveTab] = useState<'live' | 'violations'>('live');
  const acknowledge = useAcknowledgeViolation();
  const resolve = useResolveViolation();

  const { data: violationsResponse } = useViolations({
    camera_id: camera.id,
    limit: 10,
  });
  const violations = violationsResponse?.data ?? [];

  return (
    <div
      id="camera-detail-panel"
      className="flex flex-col h-full bg-slate-900 border-l border-slate-700/50 text-slate-100"
    >
      <div className="flex items-start justify-between p-4 border-b border-slate-700/50 shrink-0">
        <div>
          <div className="flex items-center gap-2 mb-0.5">
            <CameraIcon className="w-4 h-4 text-slate-400" />
            <h3 className="font-semibold text-sm text-slate-100">
              {camera.name}
            </h3>
          </div>
          <p className="text-xs text-slate-500">{camera.location}</p>
          {alertEvent && (
            <div
              className={cn(
                'mt-1.5 flex items-center gap-1.5 text-xs font-medium',
                getSeverityMeta(alertEvent.severity).darkTextClass,
              )}
            >
              <AlertTriangle className="w-3 h-3" />
              {formatViolationTypeName(alertEvent.violation_type)} detected
            </div>
          )}
        </div>
        <button
          type="button"
          aria-label="Close detail panel"
          onClick={onClose}
          className="text-slate-500 hover:text-slate-300 hover:bg-slate-800 p-1.5 rounded transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {alertEvent?.evidence.snapshot_url && (
        <div className="shrink-0 border-b border-slate-700/50">
          <img
            src={alertEvent.evidence.snapshot_url}
            alt="Violation snapshot"
            className="w-full h-36 object-cover"
            onError={(e) => {
              (e.target as HTMLImageElement).style.display = 'none';
            }}
          />
        </div>
      )}

      <div className="flex border-b border-slate-700/50 shrink-0">
        {(['live', 'violations'] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            id={`panel-tab-${tab}`}
            onClick={() => setActiveTab(tab)}
            className={cn(
              'flex-1 py-2.5 text-xs font-medium transition-colors',
              activeTab === tab
                ? 'text-sky-400 border-b-2 border-sky-400'
                : 'text-slate-500 hover:text-slate-300',
            )}
          >
            {tab === 'live' ? 'Live Info' : 'Recent Violations'}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        {activeTab === 'live' && (
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-2">
              <div className="bg-slate-800/60 rounded-lg p-2.5">
                <p className="text-[10px] text-slate-500 mb-1">Status</p>
                <p className="text-sm font-medium capitalize">
                  {camera.status}
                </p>
              </div>
              <div className="bg-slate-800/60 rounded-lg p-2.5">
                <p className="text-[10px] text-slate-500 mb-1">Streaming</p>
                <p
                  className={cn(
                    'text-sm font-medium',
                    camera.is_streaming ? 'text-sky-400' : 'text-slate-400',
                  )}
                >
                  {camera.is_streaming ? 'Active' : 'Inactive'}
                </p>
              </div>
              <div className="bg-slate-800/60 rounded-lg p-2.5">
                <p className="text-[10px] text-slate-500 mb-1">FPS</p>
                <p className="text-sm font-medium">
                  {camera.stream_config?.fps ?? '—'}
                </p>
              </div>
              <div className="bg-slate-800/60 rounded-lg p-2.5">
                <p className="text-[10px] text-slate-500 mb-1">Frames</p>
                <p className="text-sm font-medium">
                  {camera.frame_count.toLocaleString()}
                </p>
              </div>
            </div>

            {alertEvent && (
              <div className="bg-rose-950/30 border border-rose-800/40 rounded-lg p-3">
                <p className="text-xs font-semibold text-rose-300 mb-2 flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  Active Alert
                </p>
                <div className="space-y-1.5 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Type</span>
                    <span className="text-rose-300 capitalize font-medium">
                      {formatViolationTypeName(alertEvent.violation_type)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Confidence</span>
                    <span className="text-slate-200">
                      {formatConfidence(alertEvent.ai.confidence)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Time</span>
                    <span className="text-slate-200">
                      {formatDistanceToNow(new Date(alertEvent.timestamp), {
                        addSuffix: true,
                      })}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'violations' && (
          <div className="space-y-2">
            {violations.length === 0 ? (
              <div className="text-center py-6 text-slate-500 text-sm">
                No recent violations
              </div>
            ) : (
              violations.map((v) => (
                <div
                  key={v.id}
                  className="bg-slate-800/50 rounded-lg p-3 border border-slate-700/30"
                >
                  <div className="flex items-start justify-between mb-1.5">
                    <span className="text-xs font-medium capitalize text-slate-200">
                      {formatViolationTypeName(v.violation_type || v.type)}
                    </span>
                    <div className="flex gap-1">
                      {!v.acknowledged && (
                        <button
                          type="button"
                          id={`acknowledge-${v.id}`}
                          onClick={() => acknowledge.mutate({ id: v.id })}
                          className="text-[10px] px-2 py-0.5 bg-sky-600/20 text-sky-400 border border-sky-600/30 rounded hover:bg-sky-600/30 transition-colors"
                        >
                          ACK
                        </button>
                      )}
                      {!v.resolved && (
                        <button
                          type="button"
                          id={`resolve-${v.id}`}
                          onClick={() => resolve.mutate({ id: v.id })}
                          className="text-[10px] px-2 py-0.5 bg-emerald-600/20 text-emerald-400 border border-emerald-600/30 rounded hover:bg-emerald-600/30 transition-colors"
                        >
                          RESOLVE
                        </button>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 text-[10px] text-slate-500">
                    <Clock className="w-3 h-3" />
                    {format(new Date(v.timestamp), 'HH:mm:ss dd/MM')}
                    {v.resolved && (
                      <span className="ml-2 text-emerald-500">✓ Resolved</span>
                    )}
                    {v.acknowledged && !v.resolved && (
                      <span className="ml-2 text-sky-500">✓ Acknowledged</span>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
