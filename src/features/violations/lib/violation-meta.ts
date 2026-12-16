import type { ViolationSeverity } from '../types/violation';

export interface SeverityMeta {
  label: string;
  shortLabel: string;
  dot: string;
  bar: string;
  badgeClass: string;
  darkBadgeClass: string;
  borderLeftClass: string;
  darkCardClass: string;
  darkTextClass: string;
}

export const VIOLATION_SEVERITY_META: Record<ViolationSeverity, SeverityMeta> = {
  low: {
    label: 'Thấp',
    shortLabel: 'Thấp',
    dot: 'bg-blue-500',
    bar: 'bg-blue-500',
    badgeClass:
      'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/40 dark:text-blue-300',
    darkBadgeClass: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
    borderLeftClass: 'border-l-blue-500',
    darkCardClass: 'border-l-blue-500 bg-blue-950/30',
    darkTextClass: 'text-blue-400',
  },
  medium: {
    label: 'Trung bình',
    shortLabel: 'TB',
    dot: 'bg-yellow-500',
    bar: 'bg-yellow-500',
    badgeClass:
      'bg-yellow-50 text-yellow-700 border-yellow-200 dark:bg-yellow-950/40 dark:text-yellow-300',
    darkBadgeClass: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
    borderLeftClass: 'border-l-yellow-500',
    darkCardClass: 'border-l-amber-500 bg-amber-950/30',
    darkTextClass: 'text-amber-400',
  },
  high: {
    label: 'Cao',
    shortLabel: 'Cao',
    dot: 'bg-orange-500',
    bar: 'bg-orange-500',
    badgeClass:
      'bg-orange-50 text-orange-700 border-orange-200 dark:bg-orange-950/40 dark:text-orange-300',
    darkBadgeClass: 'bg-orange-500/20 text-orange-400 border-orange-500/30',
    borderLeftClass: 'border-l-orange-500',
    darkCardClass: 'border-l-orange-500 bg-orange-950/40',
    darkTextClass: 'text-orange-400',
  },
  critical: {
    label: 'Nguy hiểm',
    shortLabel: 'Nguy hiểm',
    dot: 'bg-red-500',
    bar: 'bg-red-500',
    badgeClass:
      'bg-red-50 text-red-700 border-red-200 dark:bg-red-950/40 dark:text-red-300',
    darkBadgeClass: 'bg-rose-500/20 text-rose-400 border-rose-500/30',
    borderLeftClass: 'border-l-red-500',
    darkCardClass: 'border-l-rose-500 bg-rose-950/40',
    darkTextClass: 'text-rose-400',
  },
};

export const VIOLATION_TYPE_LABELS: Record<string, string> = {
  lying: '🛌 Nằm xuống',
  running: '🏃 Chạy',
  loitering: '⏳ Lảng vảng',
  unauthorized_access: '🚫 Truy cập trái phép',
  suspicious_behavior: '👀 Hành vi đáng ngờ',
  restricted_area: '⛔ Khu vực cấm',
  fighting: '🥊 Đánh nhau',
  crowding: '👥 Tụ tập đông người',
};

export function getSeverityMeta(severity: string): SeverityMeta {
  return (
    VIOLATION_SEVERITY_META[severity as ViolationSeverity] ??
    VIOLATION_SEVERITY_META.medium
  );
}

export function getViolationLabel(type: string): string {
  return VIOLATION_TYPE_LABELS[type] ?? formatViolationTypeName(type);
}

export function formatViolationTypeName(type: string): string {
  return type.replace(/_/g, ' ');
}
