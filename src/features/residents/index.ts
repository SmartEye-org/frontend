export {
  residentsService,
  type CreateResidentDto,
  type FaceEnrollmentDto,
  type ResidentListResponse,
} from './api/residents-service';
export {
  CreateResidentDialog,
  type CreateResidentFormValues,
} from './components/create-resident-dialog';
export { ResidentCard } from './components/resident-card';
export { ResidentsView } from './components/residents-view';
export {
  RESIDENTS_KEY,
  useCreateResident,
  useDeleteResident,
  useEnrollFace,
  useResident,
  useResidents,
  useUpdateResident,
} from './hooks/use-residents';
export type { Resident } from './types/resident';
