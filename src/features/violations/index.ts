export {
  violationsService,
  type DashboardStats,
  type ViolationsFilter,
  type ViolationsListResponse,
} from './api/violations-service';
export { default as DetectionImageWithBoxes } from './components/detection-image-with-boxes';
export { default as EventsTable } from './components/events-table';
export { FilterDrawer, type Filters } from './components/filter-drawer';
export { RealtimeEventsPanel } from './components/realtime-events-panel';
export { SeverityBadge } from './components/severity-badge';
export { SummaryChip } from './components/summary-chip';
export { default as ViewDetailDialog } from './components/view-detail-dialog';
export { ViolationCard } from './components/violation-card';
export { ViolationsView } from './components/violations-view';
export {
  VIOLATIONS_KEY,
  VIOLATIONS_STATS_KEY,
  useAcknowledgeViolation,
  useResolveViolation,
  useViolationStats,
  useViolations,
} from './hooks/use-violations';
export {
  VIOLATION_SEVERITY_META,
  VIOLATION_TYPE_LABELS,
  formatViolationTypeName,
  getSeverityMeta,
  getViolationLabel,
  type SeverityMeta,
} from './lib/violation-meta';
export type {
  Detection,
  TrackingRoute,
  Violation,
  ViolationEvent,
  ViolationSeverity,
} from './types/violation';
