'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { wsClient } from '@/lib/api/websocket-client';
import type { Detection, Violation, ViolationEvent } from '@/features/violations';

export interface RealtimeEvent {
  id: string;
  type: 'detection' | 'violation';
  camera_id: string;
  camera_name?: string;
  timestamp: string;
  data: Detection | Violation;
}

interface UseSocketOptions {
  maxEvents?: number;
  autoConnect?: boolean;
}

function normalizeViolation(payload: Violation | ViolationEvent): Violation {
  if ('event_id' in payload) {
    return {
      id: payload.event_id,
      track_id: payload.ai.track_id ?? '',
      type: payload.violation_type,
      violation_type: payload.violation_type,
      severity: payload.severity,
      camera_id: payload.camera_id,
      location: '',
      timestamp: payload.timestamp,
      description: '',
      snapshot_url: payload.evidence.snapshot_url ?? undefined,
      video_url: payload.evidence.video_url ?? undefined,
      resolved: false,
      floor_id: payload.floor_id,
      map_x: payload.map_anchor.x,
      map_y: payload.map_anchor.y,
    };
  }
  return payload;
}

export function useSocket(options: UseSocketOptions = {}) {
  const { maxEvents = 100, autoConnect = true } = options;

  const [isConnected, setIsConnected] = useState(false);
  const [events, setEvents] = useState<RealtimeEvent[]>([]);
  const [violations, setViolations] = useState<Violation[]>([]);
  const [detections, setDetections] = useState<Detection[]>([]);
  const counterRef = useRef(0);

  const addEvent = useCallback(
    (event: RealtimeEvent) => {
      setEvents((prev) => [event, ...prev].slice(0, maxEvents));
    },
    [maxEvents],
  );

  useEffect(() => {
    if (!autoConnect) return;

    wsClient.connect();
    const unsubscribeConn = wsClient.onConnectionChange(setIsConnected);

    const onDetection = (data: Detection) => {
      setDetections((prev) => [data, ...prev].slice(0, maxEvents));
      addEvent({
        id: `det-${Date.now()}-${counterRef.current++}`,
        type: 'detection',
        camera_id: data.id || 'unknown',
        timestamp: data.timestamp,
        data,
      });
    };

    const onViolation = (raw: Violation | ViolationEvent) => {
      const data = normalizeViolation(raw);
      setViolations((prev) => [data, ...prev].slice(0, 50));
      addEvent({
        id: `vio-${Date.now()}-${counterRef.current++}`,
        type: 'violation',
        camera_id: data.camera_id,
        timestamp: data.timestamp,
        data,
      });
    };

    wsClient.on('detection', onDetection);
    wsClient.on('violation', onViolation);

    return () => {
      unsubscribeConn();
      wsClient.off('detection', onDetection);
      wsClient.off('violation', onViolation);
    };
  }, [autoConnect, maxEvents, addEvent]);

  const clearEvents = useCallback(() => {
    setEvents([]);
    setViolations([]);
    setDetections([]);
  }, []);

  return {
    isConnected,
    events,
    violations,
    detections,
    clearEvents,
  };
}
