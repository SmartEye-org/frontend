'use client';

import { usePathname } from 'next/navigation';
import { SidebarTrigger } from '@/components/ui/sidebar';
import { ROUTES } from '@/lib/constants';

const ROUTE_TITLES: Array<{ path: string; title: string }> = [
  { path: ROUTES.FLOORPLAN, title: 'Floorplan Center' },
  { path: ROUTES.CAMERA_PLACEMENT, title: 'Camera Placement' },
  { path: ROUTES.MONITORING_CENTER, title: 'Monitoring Center' },
  { path: ROUTES.LIVE_MONITORING, title: 'Live Monitoring' },
  { path: ROUTES.USER_MANAGEMENT, title: 'User Management' },
  { path: ROUTES.NOTIFICATION, title: 'Notification' },
  { path: ROUTES.DASHBOARD, title: 'Dashboard' },
];

export default function PageHeader() {
  const pathname = usePathname();

  const matched = ROUTE_TITLES.find(
    ({ path }) => pathname === path || pathname.startsWith(`${path}/`),
  );
  const title = matched?.title ?? 'Dashboard';

  return (
    <div className="flex items-center gap-3 rounded-lg border bg-white px-4 py-3 text-sm">
      <SidebarTrigger />
      <span className="font-semibold text-[#1B3C74]">{title}</span>
    </div>
  );
}
