'use client';

import { Activity, AlertTriangle } from 'lucide-react';
import { EmptyState } from '@/components/shared/empty-state';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import {
  getSeverityMeta,
  getViolationLabel,
  type Violation,
} from '@/features/violations';
import { cn, formatTime } from '@/lib/utils';

interface RecentViolationsCardProps {
  violations: Violation[];
  totalUnresolved: number;
  isLoading: boolean;
}

export function RecentViolationsCard({
  violations,
  totalUnresolved,
  isLoading,
}: RecentViolationsCardProps) {
  return (
    <Card className="p-4 h-full">
      <h3 className="text-sm font-semibold mb-3 flex items-center justify-between">
        <span className="flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-red-500" />
          Vi phạm gần đây chưa xử lý
        </span>
        {totalUnresolved > 0 && (
          <Badge variant="destructive" className="text-[10px]">
            {totalUnresolved} chưa xử lý
          </Badge>
        )}
      </h3>

      {isLoading ? (
        <div className="space-y-2">
          {[...Array(3)].map((_, i) => (
            <Skeleton key={i} className="h-12 w-full rounded" />
          ))}
        </div>
      ) : violations.length === 0 ? (
        <EmptyState
          icon={Activity}
          title="Không có vi phạm chưa xử lý 🎉"
          className="py-12"
        />
      ) : (
        <div className="space-y-2">
          {violations.slice(0, 5).map((v) => {
            const meta = getSeverityMeta(v.severity);
            return (
              <div
                key={v.id}
                className={cn(
                  'flex items-center gap-3 px-3 py-2 rounded-lg border text-sm',
                  v.severity === 'critical'
                    ? 'bg-red-50 border-red-200 dark:bg-red-950/20'
                    : 'bg-muted/30',
                )}
              >
                <div
                  className={cn(
                    'w-2 h-2 rounded-full flex-shrink-0',
                    meta.dot,
                  )}
                />
                <div className="flex-1 min-w-0">
                  <span className="font-medium truncate">
                    {getViolationLabel(v.violation_type || v.type)}
                  </span>
                  <span className="text-muted-foreground ml-2 text-xs">
                    📷 {v.camera_id}
                  </span>
                </div>
                <span className="text-[11px] text-muted-foreground flex-shrink-0">
                  {formatTime(v.timestamp)}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </Card>
  );
}
