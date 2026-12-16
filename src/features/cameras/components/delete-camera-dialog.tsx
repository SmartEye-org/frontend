'use client';

import { Loader2 } from 'lucide-react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { useDeleteCamera } from '../hooks/use-camera-queries';
import type { Camera } from '../types/camera';

interface DeleteCameraDialogProps {
  camera: Camera;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function DeleteCameraDialog({
  camera,
  open,
  onOpenChange,
}: DeleteCameraDialogProps) {
  const deleteCamera = useDeleteCamera();

  const handleDelete = async () => {
    await deleteCamera.mutateAsync(camera.id);
    onOpenChange(false);
  };

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete Camera</AlertDialogTitle>
          <AlertDialogDescription>
            Are you sure you want to delete <strong>{camera.name}</strong> (
            {camera.id})? This action cannot be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction
            onClick={() => void handleDelete()}
            disabled={deleteCamera.isPending}
            className="bg-red-600 hover:bg-red-700"
          >
            {deleteCamera.isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Deleting...
              </>
            ) : (
              'Delete'
            )}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
