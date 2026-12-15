'use client';

import React from 'react';
import type { ViolationEvent } from '@/types';
import { AlertTriangle, Clock, Camera, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatDistanceToNow } from 'date-fns';

interface AttentionQueueProps {
  events: ViolationEvent[];
  onSelect: (event: ViolationEvent) => void;
  onDismiss: (eventId: string) => void;
}

const SEVERITY_STYLES = {
  critical: 'border-l-rose-500 bg-rose-950/40',
  high: 'border-l-orange-500 bg-orange-950/40',
  medium: 'border-l-amber-500 bg-amber-950/30',
  low: 'border-l-blue-500 bg-blue-950/30',
};

const SEVERITY_BADGE = {
  critical: 'bg-rose-500/20 text-rose-400 border-rose-500/30',
  high: 'bg-orange-500/20 text-orange-400 border-orange-500/30',
  medium: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
  low: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
};

export function AttentionQueue({ events, onSelect, onDismiss }: AttentionQueueProps) {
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
      {events.map((event) => (
        <button
          key={event.event_id}
          id={`alert-item-${event.event_id}`}
          onClick={() => onSelect(event)}
          className={cn(
            'relative w-full text-left rounded-lg border border-l-4 border-slate-700/50 p-3',
            'transition-all duration-200 hover:brightness-110 active:scale-[0.99]',
            SEVERITY_STYLES[event.severity],
          )}
        >
          {/* Dismiss button */}
          <button
            onClick={(e) => { e.stopPropagation(); onDismiss(event.event_id); }}
            className="absolute top-2 right-2 w-5 h-5 rounded flex items-center justify-center text-slate-500 hover:text-slate-200 hover:bg-slate-700/50 transition-colors"
          >
            <X className="w-3 h-3" />
          </button>

          {/* Severity + type */}
          <div className="flex items-center gap-2 mb-1.5 pr-6">
            <span className={cn(
              'text-[10px] font-semibold uppercase px-1.5 py-0.5 rounded border tracking-wide',
              SEVERITY_BADGE[event.severity],
            )}>
              {event.severity}
            </span>
            <span className="text-xs font-medium text-slate-200 capitalize">
              {event.violation_type.replace(/_/g, ' ')}
            </span>
          </div>

          {/* Camera */}
          <div className="flex items-center gap-1 text-slate-400 text-xs mb-1">
            <Camera className="w-3 h-3 shrink-0" />
            <span className="truncate">{event.camera_id}</span>
          </div>

          {/* Time */}
          <div className="flex items-center gap-1 text-slate-500 text-[10px]">
            <Clock className="w-3 h-3 shrink-0" />
            <span>{formatDistanceToNow(new Date(event.timestamp), { addSuffix: true })}</span>
          </div>

          {/* Confidence */}
          {event.ai.confidence && (
            <div className="mt-1.5 flex items-center gap-1">
              <div className="flex-1 h-0.5 bg-slate-700 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-amber-500 to-rose-500 rounded-full"
                  style={{ width: `${(event.ai.confidence * 100).toFixed(0)}%` }}
                />
              </div>
              <span className="text-[10px] text-slate-500">
                {(event.ai.confidence * 100).toFixed(0)}%
              </span>
            </div>
          )}
        </button>
      ))}
    </div>
  );
}
