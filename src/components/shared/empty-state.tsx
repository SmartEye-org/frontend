'use client';

import type { ComponentType, ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface EmptyStateProps {
  icon: ComponentType<{ className?: string }>;
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center py-12 px-4 text-center text-muted-foreground',
        className,
      )}
    >
      <Icon className="w-10 h-10 mb-3 opacity-30" />
      <p className="text-base font-medium">{title}</p>
      {description && <p className="text-sm mt-1 opacity-70">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
