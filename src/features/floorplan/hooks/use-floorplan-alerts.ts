'use client';

import { useCallback, useEffect, useState } from 'react';
import { wsClient } from '@/lib/api/websocket-client';
import type { Violation, ViolationEvent } from '@/features/violations';

function isViolationEvent(
  payload: Violation | ViolationEvent,
): payload is ViolationEvent {
  return 'event_id' in payload && typeof payload.event_id === 'string';
}

export function useFloorplanAlerts(maxQueueSize = 50) {
  const [alertMap, setAlertMap] = useState<Map<string, ViolationEvent>>(
    () => new Map(),
  );
  const [attentionQueue, setAttentionQueue] = useState<ViolationEvent[]>([]);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    wsClient.connect();
    const unsubscribeConn = wsClient.onConnectionChange(setIsConnected);

    const onViolation = (payload: Violation | ViolationEvent) => {
      if (!isViolationEvent(payload)) return;

      setAlertMap((prev) => {
        const next = new Map(prev);
        next.set(payload.camera_id, payload);
        return next;
      });

      setAttentionQueue((prev) => {
        if (prev.some((e) => e.event_id === payload.event_id)) return prev;
        return [payload, ...prev].slice(0, maxQueueSize);
      });
    };

    wsClient.on('violation', onViolation);
    return () => {
      unsubscribeConn();
      wsClient.off('violation', onViolation);
    };
  }, [maxQueueSize]);

  const dismissAlert = useCallback((eventId: string) => {
    setAttentionQueue((prev) => prev.filter((e) => e.event_id !== eventId));
    setAlertMap((prev) => {
      const next = new Map(prev);
      for (const [cameraId, evt] of next.entries()) {
        if (evt.event_id === eventId) next.delete(cameraId);
      }
      return next;
    });
  }, []);

  return {
    isConnected,
    alertMap,
    attentionQueue,
    dismissAlert,
  };
}
