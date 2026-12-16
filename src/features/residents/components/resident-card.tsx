'use client';

import {
  Camera,
  CheckCircle2,
  Mail,
  Phone,
  Trash2,
  XCircle,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import type { Resident } from '../types/resident';

interface ResidentCardProps {
  resident: Resident;
  onDelete: (id: string) => void;
  onEnrollFace?: (resident: Resident) => void;
}

export function ResidentCard({
  resident,
  onDelete,
  onEnrollFace,
}: ResidentCardProps) {
  const hasFace =
    Array.isArray(resident.face_encoding) && resident.face_encoding.length > 0;

  return (
    <Card className="p-4 flex items-center gap-4 hover:shadow-md transition-shadow">
      <div className="w-12 h-12 rounded-full bg-[#064E3B] flex items-center justify-center text-white font-bold text-lg flex-shrink-0 select-none">
        {resident.name.charAt(0).toUpperCase()}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="font-semibold text-sm truncate">
            {resident.name}
          </span>
          <Badge
            variant="outline"
            className={cn(
              'text-[10px]',
              resident.status === 'active'
                ? 'text-green-600 border-green-300'
                : 'text-gray-400 border-gray-300',
            )}
          >
            {resident.status === 'active' ? '● Hoạt động' : '○ Không hoạt động'}
          </Badge>
        </div>

        <div className="mt-1 flex flex-wrap gap-3 text-xs text-muted-foreground">
          <span>🏠 {resident.apartment}</span>
          {resident.phone && (
            <span className="flex items-center gap-1">
              <Phone className="w-3 h-3" /> {resident.phone}
            </span>
          )}
          {resident.email && (
            <span className="flex items-center gap-1 truncate">
              <Mail className="w-3 h-3" />
              <span className="truncate max-w-[160px]">{resident.email}</span>
            </span>
          )}
        </div>

        <div className="mt-1.5 flex items-center gap-1.5 text-[11px]">
          {hasFace ? (
            <>
              <CheckCircle2 className="w-3 h-3 text-green-500" />
              <span className="text-green-600 dark:text-green-400">
                Khuôn mặt đã đăng ký
              </span>
            </>
          ) : (
            <>
              <XCircle className="w-3 h-3 text-yellow-500" />
              <span className="text-yellow-600 dark:text-yellow-400">
                Chưa đăng ký khuôn mặt
              </span>
            </>
          )}
        </div>
      </div>

      <div className="flex items-center gap-1 flex-shrink-0">
        {!hasFace && onEnrollFace && (
          <Button
            variant="outline"
            size="sm"
            className="h-8 text-xs gap-1"
            title="Đăng ký khuôn mặt"
            onClick={() => onEnrollFace(resident)}
          >
            <Camera className="w-3 h-3" />
            <span className="hidden sm:inline">Đăng ký</span>
          </Button>
        )}
        <Button
          variant="ghost"
          size="sm"
          aria-label={`Xóa cư dân ${resident.name}`}
          className="h-8 w-8 p-0 text-red-500 hover:text-red-600 hover:bg-red-50"
          onClick={() => onDelete(resident.id)}
        >
          <Trash2 className="w-3.5 h-3.5" />
        </Button>
      </div>
    </Card>
  );
}
