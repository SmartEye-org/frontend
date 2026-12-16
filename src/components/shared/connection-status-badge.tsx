'use client';

import { Wifi, WifiOff } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

interface ConnectionStatusBadgeProps {
  isConnected: boolean;
  variant?: 'pill' | 'compact' | 'dark';
  liveLabel?: string;
  offlineLabel?: string;
  badgeCount?: number;
  className?: string;
}

export function ConnectionStatusBadge({
  isConnected,
  variant = 'compact',
  liveLabel = 'Live',
  offlineLabel = 'Offline',
  badgeCount,
  className,
}: ConnectionStatusBadgeProps) {
  if (variant === 'dark') {
    return (
      <div
        className={cn(
          'flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full border',
          isConnected
            ? 'text-emerald-400 border-emerald-800/50 bg-emerald-950/30'
            : 'text-rose-400 border-rose-800/50 bg-rose-950/30',
          className,
        )}
      >
        {isConnected ? (
          <Wifi className="w-3 h-3" />
        ) : (
          <WifiOff className="w-3 h-3" />
        )}
        <span>{isConnected ? liveLabel : offlineLabel}</span>
      </div>
    );
  }

  if (variant === 'pill') {
    return (
      <div
        className={cn(
          'flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs',
          isConnected
            ? 'bg-green-50 border-green-200 text-green-700 dark:bg-green-950/30 dark:text-green-400'
            : 'bg-gray-50 border-gray-200 text-gray-500 dark:bg-gray-900 dark:border-gray-800',
          className,
        )}
      >
        {isConnected ? (
          <>
            <Wifi className="w-3 h-3" />
            <span>{liveLabel}</span>
            <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse ml-0.5" />
          </>
        ) : (
          <>
            <WifiOff className="w-3 h-3" />
            <span>{offlineLabel}</span>
          </>
        )}
      </div>
    );
  }

  return (
    <div className={cn('flex items-center gap-1.5 text-xs', className)}>
      {isConnected ? (
        <>
          <Wifi className="w-3.5 h-3.5 text-green-500" />
          <span className="text-green-600 dark:text-green-400">{liveLabel}</span>
          {badgeCount != null && badgeCount > 0 && (
            <Badge variant="destructive" className="text-[10px] h-4 px-1">
              +{badgeCount}
            </Badge>
          )}
        </>
      ) : (
        <>
          <WifiOff className="w-3.5 h-3.5 text-muted-foreground" />
          <span className="text-muted-foreground">{offlineLabel}</span>
        </>
      )}
    </div>
  );
}
