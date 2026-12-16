'use client';

import { formatDistanceToNow } from 'date-fns';
import { AlertTriangle, Camera, Clock, X } from 'lucide-react';
import {
  SeverityBadge,
  formatViolationTypeName,
  getSeverityMeta,
  type ViolationEvent,
} from '@/features/violations';
import { cn, formatConfidence } from '@/lib/utils';

interface AttentionQueueProps {
  events: ViolationEvent[];
  onSelect: (event: ViolationEvent) => void;
  onDismiss: (eventId: string) => void;
}

export function AttentionQueue({
  events,
  onSelect,
  onDismiss,
}: AttentionQueueProps) {
  if (events.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-8 px-4 text-center">
        <div className="w-10 h-10 rounded-full bg-emerald-500/10 flex items-center justify-center mb-3">
          <AlertTriangle className="w-5 h-5 text-emerald-500" />
        </div>
        <p className="text-slate-400 text-sm">No active alerts</p>
        <p className="text-slate-600 text-xs mt-1">System is monitoring...</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-1.5 overflow-y-auto max-h-full pr-0.5">
      {events.map((event) => {
        const meta = getSeverityMeta(event.severity);
        return (
          <div
            key={event.event_id}
            id={`alert-item-${event.event_id}`}
            className={cn(
              'relative w-full rounded-lg border border-l-4 border-slate-700/50',
              'transition-all duration-200 hover:brightness-110',
              meta.darkCardClass,
            )}
          >
            <button
              type="button"
              onClick={() => onSelect(event)}
              className="w-full text-left p-3 pr-8"
            >
              <div className="flex items-center gap-2 mb-1.5">
                <SeverityBadge severity={event.severity} variant="dark" />
                <span className="text-xs font-medium text-slate-200 capitalize">
                  {formatViolationTypeName(event.violation_type)}
                </span>
              </div>

              <div className="flex items-center gap-1 text-slate-400 text-xs mb-1">
                <Camera className="w-3 h-3 shrink-0" />
                <span className="truncate">{event.camera_id}</span>
              </div>

              <div className="flex items-center gap-1 text-slate-500 text-[10px]">
                <Clock className="w-3 h-3 shrink-0" />
                <span>
                  {formatDistanceToNow(new Date(event.timestamp), {
                    addSuffix: true,
                  })}
                </span>
              </div>

              {event.ai.confidence != null && (
                <div className="mt-1.5 flex items-center gap-1">
                  <div className="flex-1 h-0.5 bg-slate-700 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-amber-500 to-rose-500 rounded-full"
                      style={{
                        width: `${Math.round(event.ai.confidence * 100)}%`,
                      }}
                    />
                  </div>
                  <span className="text-[10px] text-slate-500">
                    {formatConfidence(event.ai.confidence)}
                  </span>
                </div>
              )}
            </button>

            <button
              type="button"
              aria-label="Dismiss alert"
              onClick={() => onDismiss(event.event_id)}
              className="absolute top-2 right-2 w-5 h-5 rounded flex items-center justify-center text-slate-500 hover:text-slate-200 hover:bg-slate-700/50 transition-colors"
            >
              <X className="w-3 h-3" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
