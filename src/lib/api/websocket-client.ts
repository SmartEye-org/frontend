import { io, Socket } from 'socket.io-client';
import { WS_URL } from '../constants';
import type { FrameUpdate, StreamStatus } from '@/features/cameras';
import type { Detection, Violation, ViolationEvent } from '@/features/violations';
import type { Statistics } from '@/types';

export type WebSocketEvent =
  | 'detection'
  | 'violation'
  | 'camera_status'
  | 'stats_update'
  | 'frame_update'
  | 'stream_status';

export interface WebSocketEventData {
  detection: Detection;
  violation: Violation | ViolationEvent;
  camera_status: {
    camera_id: string;
    status: 'online' | 'offline' | 'error';
    timestamp: string;
  };
  stats_update: Statistics;
  frame_update: FrameUpdate;
  stream_status: StreamStatus;
}

export type WebSocketCallback<T extends WebSocketEvent> = (
  data: WebSocketEventData[T],
) => void;

type ConnectionListener = (connected: boolean) => void;
type ErrorListener = (message: string) => void;

type AnyWebSocketCallback =
  | WebSocketCallback<'detection'>
  | WebSocketCallback<'violation'>
  | WebSocketCallback<'camera_status'>
  | WebSocketCallback<'stats_update'>
  | WebSocketCallback<'frame_update'>
  | WebSocketCallback<'stream_status'>;

class WebSocketClient {
  private socket: Socket | null = null;
  private handlers: Map<WebSocketEvent, Set<AnyWebSocketCallback>> = new Map();
  private connectionListeners: Set<ConnectionListener> = new Set();
  private errorListeners: Set<ErrorListener> = new Set();

  connect(): void {
    if (this.socket) {
      if (!this.socket.connected) {
        this.socket.connect();
      }
      return;
    }

    this.socket = io(WS_URL, {
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionAttempts: 5,
    });

    this.socket.on('connect', () => {
      this.notifyConnection(true);
    });

    this.socket.on('disconnect', () => {
      this.notifyConnection(false);
    });

    this.socket.on('connect_error', (err: Error) => {
      this.notifyConnection(false);
      this.errorListeners.forEach((cb) => cb(err.message));
    });

    this.setupEventHandlers();
  }

  disconnect(): void {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
      this.handlers.clear();
      this.notifyConnection(false);
    }
  }

  on<T extends WebSocketEvent>(
    event: T,
    callback: WebSocketCallback<T>,
  ): void {
    if (!this.handlers.has(event)) {
      this.handlers.set(event, new Set());
    }
    this.handlers.get(event)!.add(callback as AnyWebSocketCallback);
  }

  off<T extends WebSocketEvent>(
    event: T,
    callback: WebSocketCallback<T>,
  ): void {
    this.handlers.get(event)?.delete(callback as AnyWebSocketCallback);
  }

  onConnectionChange(listener: ConnectionListener): () => void {
    this.connectionListeners.add(listener);
    listener(this.isConnected());
    return () => {
      this.connectionListeners.delete(listener);
    };
  }

  onConnectError(listener: ErrorListener): () => void {
    this.errorListeners.add(listener);
    return () => {
      this.errorListeners.delete(listener);
    };
  }

  emit<T = unknown>(event: string, data?: T): void {
    if (this.socket?.connected) {
      this.socket.emit(event, data);
    }
  }

  isConnected(): boolean {
    return this.socket?.connected ?? false;
  }

  private notifyConnection(connected: boolean): void {
    this.connectionListeners.forEach((listener) => listener(connected));
  }

  private setupEventHandlers(): void {
    if (!this.socket) return;

    const events: WebSocketEvent[] = [
      'detection',
      'violation',
      'camera_status',
      'stats_update',
      'frame_update',
      'stream_status',
    ];

    events.forEach((event) => {
      this.socket?.on(event, (data: WebSocketEventData[typeof event]) => {
        this.notifyHandlers(event, data);
      });
    });
  }

  private notifyHandlers<T extends WebSocketEvent>(
    event: T,
    data: WebSocketEventData[T],
  ): void {
    this.handlers.get(event)?.forEach((callback) => {
      (callback as WebSocketCallback<T>)(data);
    });
  }
}

export const wsClient = new WebSocketClient();
