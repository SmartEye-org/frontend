'use client';

import { cn } from '@/lib/utils';
import { getSeverityMeta } from '../lib/violation-meta';

interface SeverityBadgeProps {
  severity: string;
  variant?: 'default' | 'compact' | 'dark';
  showDot?: boolean;
  className?: string;
}

export function SeverityBadge({
  severity,
  variant = 'default',
  showDot = true,
  className,
}: SeverityBadgeProps) {
  const meta = getSeverityMeta(severity);

  if (variant === 'dark') {
    return (
      <span
        className={cn(
          'text-[10px] font-semibold uppercase px-1.5 py-0.5 rounded border tracking-wide',
          meta.darkBadgeClass,
          className,
        )}
      >
        {severity}
      </span>
    );
  }

  if (variant === 'compact') {
    return (
      <span
        className={cn(
          'inline-flex items-center px-1.5 py-0 h-4 rounded border text-[10px] font-medium',
          meta.badgeClass,
          className,
        )}
      >
        {meta.shortLabel}
      </span>
    );
  }

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-xs font-medium border',
        meta.badgeClass,
        className,
      )}
    >
      {showDot && <span className={cn('w-1.5 h-1.5 rounded-full', meta.dot)} />}
      {meta.label}
    </span>
  );
}
