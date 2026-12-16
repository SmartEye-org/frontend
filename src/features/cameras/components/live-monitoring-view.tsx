'use client';

import { useState } from 'react';
import { Maximize2, Minimize2 } from 'lucide-react';
import { ConnectionStatusBadge } from '@/components/shared/connection-status-badge';
import { EmptyState } from '@/components/shared/empty-state';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { RealtimeEventsPanel } from '@/features/violations';
import { useSocket } from '@/hooks/use-socket';
import { useCameras } from '../hooks/use-camera-queries';
import type { CameraLayout } from '../types/camera';
import { CameraGrid } from './camera-grid';
import { ControlPanel } from './control-panel';

export function LiveMonitoringView() {
  const [selectedCameras, setSelectedCameras] = useState<string[]>([]);
  const [layout, setLayout] = useState<CameraLayout>('2x2');
  const [showBoundingBoxes, setShowBoundingBoxes] = useState(true);
  const [showConfidence, setShowConfidence] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const { data: cameras, isLoading } = useCameras();
  const { isConnected, events, clearEvents } = useSocket({ maxEvents: 200 });

  const selectedCameraObjects =
    cameras?.filter((c) => selectedCameras.includes(c.id)) || [];

  return (
    <div className="flex flex-col h-[calc(100vh-96px)]">
      <div className="flex-1 flex overflow-hidden">
        <div className="flex-1 overflow-auto bg-gray-50 dark:bg-gray-900 p-3">
          {isLoading ? (
            <div className="grid grid-cols-2 gap-3">
              {[...Array(4)].map((_, i) => (
                <Card key={i} className="overflow-hidden">
                  <Skeleton className="h-8 w-full" />
                  <Skeleton className="aspect-video" />
                  <Skeleton className="h-12 w-full" />
                </Card>
              ))}
            </div>
          ) : selectedCameras.length > 0 ? (
            <CameraGrid
              cameras={selectedCameraObjects}
              layout={layout}
              showBoundingBoxes={showBoundingBoxes}
              showConfidence={showConfidence}
            />
          ) : (
            <div className="h-full flex items-center justify-center">
              <EmptyState
                icon={Maximize2}
                title="Chưa chọn camera"
                description="Chọn camera từ bảng điều khiển bên phải để bắt đầu theo dõi"
              />
            </div>
          )}
        </div>

        {!isFullscreen && (
          <div className="w-72 border-l bg-white dark:bg-gray-950 overflow-auto flex-shrink-0">
            <ControlPanel
              selectedCameras={selectedCameras}
              onCameraSelect={setSelectedCameras}
              layout={layout}
              onLayoutChange={setLayout}
              showBoundingBoxes={showBoundingBoxes}
              onShowBoundingBoxesChange={setShowBoundingBoxes}
              showConfidence={showConfidence}
              onShowConfidenceChange={setShowConfidence}
            />
          </div>
        )}
      </div>

      {!isFullscreen && (
        <RealtimeEventsPanel
          events={events}
          isConnected={isConnected}
          onClear={clearEvents}
        />
      )}

      <div className="fixed top-20 right-4 z-10">
        <Button
          variant="outline"
          size="sm"
          onClick={() => setIsFullscreen(!isFullscreen)}
          className="shadow-lg"
        >
          {isFullscreen ? (
            <>
              <Minimize2 className="w-4 h-4 mr-2" />
              Thu nhỏ
            </>
          ) : (
            <>
              <Maximize2 className="w-4 h-4 mr-2" />
              Toàn màn hình
            </>
          )}
        </Button>
      </div>

      {selectedCameras.length > 0 && (
        <div className="fixed bottom-72 left-4 z-10">
          <Card className="p-2.5 bg-white/90 dark:bg-gray-950/90 backdrop-blur-sm shadow-lg">
            <div className="flex items-center gap-3 text-sm">
              <div>
                <span className="text-gray-500">Camera: </span>
                <span className="font-semibold">
                  {selectedCameraObjects.filter((c) => c.is_streaming).length}/
                  {selectedCameras.length}
                </span>
              </div>
              <div className="h-4 w-px bg-gray-300" />
              <div>
                <span className="text-gray-500">Layout: </span>
                <span className="font-semibold">{layout}</span>
              </div>
              <div className="h-4 w-px bg-gray-300" />
              <ConnectionStatusBadge isConnected={isConnected} />
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
