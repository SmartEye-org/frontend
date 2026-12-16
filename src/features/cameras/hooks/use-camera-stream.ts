'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { wsClient } from '@/lib/api/websocket-client';
import type { FrameUpdate, StreamStatus } from '../types/camera';

interface UseCameraStreamOptions {
  cameraId: string;
  enabled?: boolean;
  onFrame?: (data: FrameUpdate) => void;
  onStatusChange?: (data: StreamStatus) => void;
}

export function useCameraStream({
  cameraId,
  enabled = true,
  onFrame,
  onStatusChange,
}: UseCameraStreamOptions) {
  const [socketConnected, setSocketConnected] = useState(false);
  const [latestFrame, setLatestFrame] = useState<FrameUpdate | null>(null);
  const [error, setError] = useState<string | null>(null);

  const onFrameRef = useRef(onFrame);
  const onStatusChangeRef = useRef(onStatusChange);

  useEffect(() => {
    onFrameRef.current = onFrame;
    onStatusChangeRef.current = onStatusChange;
  }, [onFrame, onStatusChange]);

  const reconnect = useCallback(() => {
    if (!enabled) return;
    wsClient.connect();
    if (wsClient.isConnected()) {
      wsClient.emit('subscribe_camera', { camera_id: cameraId });
    }
  }, [cameraId, enabled]);

  useEffect(() => {
    if (!enabled) return;

    wsClient.connect();

    const unsubscribeConn = wsClient.onConnectionChange((connected) => {
      setSocketConnected(connected);
      if (connected) {
        setError(null);
        wsClient.emit('subscribe_camera', { camera_id: cameraId });
      }
    });

    const unsubscribeError = wsClient.onConnectError((message) => {
      setError(message);
    });

    const handleFrameUpdate = (data: FrameUpdate) => {
      if (data.camera_id === cameraId) {
        setLatestFrame(data);
        onFrameRef.current?.(data);
      }
    };

    const handleStreamStatus = (data: StreamStatus) => {
      if (data.camera_id === cameraId) {
        onStatusChangeRef.current?.(data);
      }
    };

    wsClient.on('frame_update', handleFrameUpdate);
    wsClient.on('stream_status', handleStreamStatus);

    return () => {
      wsClient.emit('unsubscribe_camera', { camera_id: cameraId });
      wsClient.off('frame_update', handleFrameUpdate);
      wsClient.off('stream_status', handleStreamStatus);
      unsubscribeConn();
      unsubscribeError();
    };
  }, [cameraId, enabled]);

  return {
    isConnected: enabled && socketConnected,
    latestFrame,
    error,
    reconnect,
  };
}
