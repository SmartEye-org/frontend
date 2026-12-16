'use client';

import { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Filter,
  RefreshCw,
  XCircle,
} from 'lucide-react';
import { ConnectionStatusBadge } from '@/components/shared/connection-status-badge';
import { EmptyState } from '@/components/shared/empty-state';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useSocket } from '@/hooks/use-socket';
import { cn } from '@/lib/utils';
import {
  useAcknowledgeViolation,
  useResolveViolation,
  useViolations,
} from '../hooks/use-violations';
import { getSeverityMeta } from '../lib/violation-meta';
import { SummaryChip } from './summary-chip';
import { ViolationCard } from './violation-card';

const SEVERITY_FILTERS = ['all', 'critical', 'high', 'medium', 'low'] as const;

export function ViolationsView() {
  const [severityFilter, setSeverityFilter] =
    useState<(typeof SEVERITY_FILTERS)[number]>('all');
  const [showResolved, setShowResolved] = useState(false);

  const { data, isLoading, refetch } = useViolations({
    severity: severityFilter !== 'all' ? severityFilter : undefined,
    resolved: showResolved ? undefined : false,
    limit: 100,
  });
  const { isConnected, violations: liveViolations } = useSocket({
    maxEvents: 20,
  });
  const { mutate: acknowledge } = useAcknowledgeViolation();
  const { mutate: resolve } = useResolveViolation();

  const violations = data?.data ?? [];
  const total = data?.total ?? 0;
  const unresolved = violations.filter((v) => !v.resolved).length;
  const critical = violations.filter(
    (v) => v.severity === 'critical' && !v.resolved,
  ).length;

  return (
    <div className="space-y-4 pb-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-orange-500" />
            Quản lý vi phạm
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Theo dõi và xử lý các vi phạm được phát hiện tự động
          </p>
        </div>

        <div className="flex items-center gap-2">
          <ConnectionStatusBadge
            isConnected={isConnected}
            badgeCount={liveViolations.length}
          />
          <Button
            variant="outline"
            size="sm"
            onClick={() => void refetch()}
            className="gap-1.5"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Làm mới
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        <SummaryChip label="Tổng vi phạm" value={total} icon={AlertTriangle} />
        <SummaryChip
          label="Chưa xử lý"
          value={unresolved}
          icon={XCircle}
          variant="warning"
        />
        <SummaryChip
          label="Nghiêm trọng"
          value={critical}
          icon={AlertTriangle}
          variant="danger"
        />
        <SummaryChip
          label="Đã xử lý"
          value={Math.max(0, total - unresolved)}
          icon={CheckCircle2}
          variant="success"
        />
      </div>

      <div className="flex items-center gap-3 flex-wrap">
        <div className="flex items-center gap-1 bg-muted/50 rounded-lg p-1">
          <Filter className="w-3.5 h-3.5 ml-1 text-muted-foreground" />
          {SEVERITY_FILTERS.map((filterValue) => (
            <button
              key={filterValue}
              type="button"
              onClick={() => setSeverityFilter(filterValue)}
              className={cn(
                'text-xs px-2.5 py-1 rounded-md transition-all',
                severityFilter === filterValue
                  ? 'bg-background shadow text-foreground font-medium'
                  : 'text-muted-foreground hover:text-foreground',
              )}
            >
              {filterValue === 'all'
                ? 'Tất cả'
                : getSeverityMeta(filterValue).label}
            </button>
          ))}
        </div>

        <label className="flex items-center gap-1.5 text-sm cursor-pointer select-none">
          <input
            type="checkbox"
            checked={showResolved}
            onChange={(e) => setShowResolved(e.target.checked)}
            className="rounded"
          />
          <span className="text-muted-foreground">Hiển thị đã xử lý</span>
        </label>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => (
            <Skeleton key={i} className="h-24 w-full rounded-lg" />
          ))}
        </div>
      ) : violations.length === 0 ? (
        <EmptyState
          icon={CheckCircle2}
          title="Không có vi phạm"
          description={
            showResolved
              ? 'Không tìm thấy vi phạm nào'
              : 'Tất cả vi phạm đã được xử lý 🎉'
          }
          className="py-16"
        />
      ) : (
        <div className="space-y-2">
          {violations.map((v) => (
            <ViolationCard
              key={v.id}
              violation={v}
              onAcknowledge={(id) => acknowledge({ id })}
              onResolve={(id) => resolve({ id })}
            />
          ))}
        </div>
      )}
    </div>
  );
}
