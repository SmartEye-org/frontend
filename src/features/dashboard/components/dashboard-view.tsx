'use client';

import { Activity, AlertTriangle, Camera, Users } from 'lucide-react';
import { ConnectionStatusBadge } from '@/components/shared/connection-status-badge';
import { useCameras } from '@/features/cameras';
import { useResidents } from '@/features/residents';
import {
  EventsTable,
  useViolationStats,
  useViolations,
} from '@/features/violations';
import { useSocket } from '@/hooks/use-socket';
import { RecentViolationsCard } from './recent-violations-card';
import { StatsCard } from './stat-card';
import { ViolationsBreakdown } from './violations-breakdown';

export function DashboardView() {
  const { data: cameras, isLoading: camsLoading } = useCameras();
  const { data: violations, isLoading: viosLoading } = useViolations({
    limit: 5,
    resolved: false,
  });
  const { data: stats } = useViolationStats();
  const { data: residents, isLoading: residentsLoading } = useResidents();
  const { isConnected, events } = useSocket({ maxEvents: 10 });

  const activeCams = cameras?.filter((c) => c.is_streaming).length ?? 0;
  const totalCams = cameras?.length ?? 0;
  const totalResidents = residents?.total ?? 0;
  const unresolvedViolations = violations?.total ?? 0;
  const severityCounts = stats?.by_severity ?? stats?.violations_by_severity;
  const criticalCount = severityCounts?.critical ?? 0;

  return (
    <div className="space-y-5 pb-8">
      <div className="flex items-center gap-2 text-xs text-muted-foreground">
        <ConnectionStatusBadge
          isConnected={isConnected}
          variant="pill"
          liveLabel="Kết nối thời gian thực"
          offlineLabel="Chưa kết nối"
        />
        {events.length > 0 && <span>{events.length} sự kiện mới nhất</span>}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatsCard
          title="Camera hoạt động"
          icon={Camera}
          value={`${activeCams}/${totalCams}`}
          isLoading={camsLoading}
          trend={
            totalCams > 0
              ? {
                  value: Math.round((activeCams / totalCams) * 100),
                  isPositive: true,
                }
              : undefined
          }
        />
        <StatsCard
          title="Cư dân đã đăng ký"
          icon={Users}
          value={totalResidents.toString()}
          isLoading={residentsLoading}
        />
        <StatsCard
          title="Vi phạm chưa xử lý"
          icon={AlertTriangle}
          value={unresolvedViolations.toString()}
          isLoading={viosLoading}
          trend={
            criticalCount > 0
              ? { value: criticalCount, isPositive: false }
              : undefined
          }
        />
        <StatsCard
          title="Sự kiện hôm nay"
          icon={Activity}
          value={events.length.toString()}
          isLoading={false}
          trend={
            events.length > 0
              ? { value: events.length, isPositive: true }
              : undefined
          }
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <ViolationsBreakdown stats={stats} />
        <div className="lg:col-span-2">
          <RecentViolationsCard
            violations={violations?.data ?? []}
            totalUnresolved={unresolvedViolations}
            isLoading={viosLoading}
          />
        </div>
      </div>

      <EventsTable />
    </div>
  );
}
