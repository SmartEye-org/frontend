'use client';

import { TrendingUp } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import {
  getSeverityMeta,
  getViolationLabel,
  type DashboardStats,
} from '@/features/violations';
import { cn } from '@/lib/utils';

interface ViolationsBreakdownProps {
  stats?: DashboardStats;
}

export function ViolationsBreakdown({ stats }: ViolationsBreakdownProps) {
  const bySeverity = stats?.by_severity ?? stats?.violations_by_severity;
  const byType = stats?.by_type ?? stats?.violations_by_type;
  const severityEntries = bySeverity ? Object.entries(bySeverity) : [];
  const typeEntries = byType ? Object.entries(byType).slice(0, 5) : [];
  const totalBySeverity = severityEntries.reduce((sum, [, n]) => sum + n, 0);

  return (
    <div className="space-y-3">
      <Card className="p-4">
        <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-orange-500" />
          Vi phạm theo mức độ
        </h3>
        {!stats ? (
          <p className="text-xs text-muted-foreground text-center py-4">
            Đang tải...
          </p>
        ) : severityEntries.length === 0 ? (
          <p className="text-xs text-muted-foreground text-center py-4">
            Chưa có dữ liệu
          </p>
        ) : (
          <div className="space-y-2">
            {severityEntries.map(([sev, count]) => {
              const meta = getSeverityMeta(sev);
              const pct =
                totalBySeverity > 0
                  ? Math.round((count / totalBySeverity) * 100)
                  : 0;
              return (
                <div key={sev}>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="text-muted-foreground">{meta.label}</span>
                    <span className="font-medium">{count}</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-muted overflow-hidden">
                    <div
                      className={cn('h-full rounded-full', meta.bar)}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>

      <Card className="p-4">
        <h3 className="text-sm font-semibold mb-3">Loại vi phạm</h3>
        {typeEntries.length === 0 ? (
          <p className="text-xs text-muted-foreground text-center py-3">
            Chưa có dữ liệu
          </p>
        ) : (
          <div className="space-y-1.5">
            {typeEntries.map(([type, count]) => (
              <div
                key={type}
                className="flex items-center justify-between text-xs"
              >
                <span className="text-muted-foreground">
                  {getViolationLabel(type)}
                </span>
                <Badge variant="secondary" className="text-[10px] h-4">
                  {count}
                </Badge>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
