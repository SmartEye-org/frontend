'use client';

import { CheckCircle2, Clock, Eye, Shield } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { cn, formatDate } from '@/lib/utils';
import { getSeverityMeta, getViolationLabel } from '../lib/violation-meta';
import type { Violation } from '../types/violation';
import { SeverityBadge } from './severity-badge';

interface ViolationCardProps {
  violation: Violation;
  onAcknowledge: (id: string) => void;
  onResolve: (id: string) => void;
}

export function ViolationCard({
  violation,
  onAcknowledge,
  onResolve,
}: ViolationCardProps) {
  const severityMeta = getSeverityMeta(violation.severity);
  const typeLabel = getViolationLabel(
    violation.violation_type || violation.type,
  );

  return (
    <Card
      className={cn(
        'p-4 border-l-4 transition-all',
        violation.resolved
          ? 'opacity-60 border-l-gray-300'
          : severityMeta.borderLeftClass,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-1">
            <span className="font-semibold text-sm">{typeLabel}</span>
            <SeverityBadge severity={violation.severity} />
            {violation.resolved && (
              <Badge
                variant="outline"
                className="text-[10px] text-green-600 border-green-300"
              >
                ✓ Đã giải quyết
              </Badge>
            )}
            {violation.acknowledged && !violation.resolved && (
              <Badge
                variant="outline"
                className="text-[10px] text-blue-600 border-blue-300"
              >
                👁 Đã xem
              </Badge>
            )}
          </div>

          <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs text-muted-foreground mt-2">
            <div className="flex items-center gap-1">
              <Shield className="w-3 h-3" />
              <span className="truncate">Camera: {violation.camera_id}</span>
            </div>
            {violation.location && (
              <div className="flex items-center gap-1">
                <span>📍</span>
                <span className="truncate">{violation.location}</span>
              </div>
            )}
            <div className="flex items-center gap-1 col-span-2">
              <Clock className="w-3 h-3" />
              <span>{formatDate(violation.timestamp)}</span>
            </div>
            {violation.description && (
              <div className="col-span-2 mt-1 text-xs text-muted-foreground italic">
                {violation.description}
              </div>
            )}
          </div>
        </div>

        {!violation.resolved && (
          <div className="flex flex-col gap-1.5 flex-shrink-0">
            {!violation.acknowledged && (
              <Button
                size="sm"
                variant="outline"
                className="h-7 text-xs gap-1"
                onClick={() => onAcknowledge(violation.id)}
              >
                <Eye className="w-3 h-3" />
                Xem
              </Button>
            )}
            <Button
              size="sm"
              className="h-7 text-xs gap-1 bg-green-600 hover:bg-green-700 text-white"
              onClick={() => onResolve(violation.id)}
            >
              <CheckCircle2 className="w-3 h-3" />
              Giải quyết
            </Button>
          </div>
        )}
      </div>
    </Card>
  );
}
