'use client';

import { useState } from 'react';
import { RefreshCw, Search, UserPlus, Users } from 'lucide-react';
import { toast } from 'sonner';
import { EmptyState } from '@/components/shared/empty-state';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { useCurrentBuildingId } from '@/features/auth';
import { cn } from '@/lib/utils';
import {
  useCreateResident,
  useDeleteResident,
  useResidents,
} from '../hooks/use-residents';
import {
  CreateResidentDialog,
  type CreateResidentFormValues,
} from './create-resident-dialog';
import { ResidentCard } from './resident-card';

export function ResidentsView() {
  const [search, setSearch] = useState('');
  const [showCreate, setShowCreate] = useState(false);

  const buildingId = useCurrentBuildingId();
  const { data, isLoading, refetch } = useResidents(buildingId);
  const { mutate: createResident, isPending: isCreating } = useCreateResident();
  const { mutate: deleteResident } = useDeleteResident();

  const residents = data?.data ?? [];
  const filtered = residents.filter(
    (r) =>
      r.name.toLowerCase().includes(search.toLowerCase()) ||
      r.apartment.toLowerCase().includes(search.toLowerCase()),
  );

  const enrolledCount = residents.filter(
    (r) => Array.isArray(r.face_encoding) && r.face_encoding.length > 0,
  ).length;

  const handleCreate = (values: CreateResidentFormValues) => {
    if (!buildingId) {
      toast.error('Không xác định được tòa nhà hiện tại');
      return;
    }

    createResident(
      { ...values, building_id: buildingId },
      { onSuccess: () => setShowCreate(false) },
    );
  };

  const stats = [
    { label: 'Tổng cư dân', value: residents.length, color: 'text-[#064E3B]' },
    {
      label: 'Đã đăng ký khuôn mặt',
      value: enrolledCount,
      color: 'text-green-600',
    },
    {
      label: 'Chưa đăng ký',
      value: residents.length - enrolledCount,
      color: 'text-yellow-600',
    },
  ];

  return (
    <div className="space-y-4 pb-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold flex items-center gap-2">
            <Users className="w-5 h-5 text-[#064E3B]" />
            Quản lý cư dân
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {residents.length} cư dân · {enrolledCount} đã đăng ký khuôn mặt
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => void refetch()}>
            <RefreshCw className="w-3.5 h-3.5 mr-1.5" />
            Làm mới
          </Button>
          <Button
            size="sm"
            className="gap-1.5 bg-[#064E3B] hover:bg-[#064E3B]/90 text-white"
            onClick={() => setShowCreate(true)}
          >
            <UserPlus className="w-4 h-4" />
            Thêm cư dân
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3">
        {stats.map((s) => (
          <Card key={s.label} className="p-3 text-center">
            <div className={cn('text-2xl font-bold', s.color)}>{s.value}</div>
            <div className="text-xs text-muted-foreground mt-0.5">
              {s.label}
            </div>
          </Card>
        ))}
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Tìm theo tên hoặc số phòng..."
          className="pl-9"
        />
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[...Array(6)].map((_, i) => (
            <Skeleton key={i} className="h-20 w-full rounded-lg" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Users}
          title={search ? 'Không tìm thấy cư dân nào' : 'Chưa có cư dân nào'}
          className="py-16"
          action={
            !search ? (
              <Button
                className="gap-1.5 bg-[#064E3B] hover:bg-[#064E3B]/90 text-white"
                onClick={() => setShowCreate(true)}
              >
                <UserPlus className="w-4 h-4" />
                Thêm cư dân đầu tiên
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div className="space-y-2">
          {filtered.map((resident) => (
            <ResidentCard
              key={resident.id}
              resident={resident}
              onDelete={(id) => deleteResident(id)}
            />
          ))}
        </div>
      )}

      <CreateResidentDialog
        open={showCreate}
        onOpenChange={setShowCreate}
        onSubmit={handleCreate}
        isPending={isCreating}
      />
    </div>
  );
}
