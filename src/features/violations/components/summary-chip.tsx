'use client';

import type { ComponentType } from 'react';
import { cn } from '@/lib/utils';

type SummaryChipVariant = 'default' | 'danger' | 'success' | 'warning';

const VARIANT_CLASSES: Record<SummaryChipVariant, string> = {
  default: 'bg-muted text-foreground',
  danger: 'bg-red-100 text-red-700 dark:bg-red-950/40 dark:text-red-300',
  success: 'bg-green-100 text-green-700 dark:bg-green-950/40 dark:text-green-300',
  warning:
    'bg-yellow-100 text-yellow-700 dark:bg-yellow-950/40 dark:text-yellow-300',
};

interface SummaryChipProps {
  label: string;
  value: number | string;
  icon: ComponentType<{ className?: string }>;
  variant?: SummaryChipVariant;
}

export function SummaryChip({
  label,
  value,
  icon: Icon,
  variant = 'default',
}: SummaryChipProps) {
  return (
    <div
      className={cn(
        'flex items-center gap-2 px-3 py-2 rounded-lg',
        VARIANT_CLASSES[variant],
      )}
    >
      <Icon className="w-4 h-4 opacity-70" />
      <div>
        <div className="text-lg font-bold leading-none">{value}</div>
        <div className="text-[11px] opacity-70 mt-0.5">{label}</div>
      </div>
    </div>
  );
}
