import { LabOrder } from '@/features/lab/api/lab-orders';
import type { SpecialistFindings } from '@/features/lab/types/specialist-findings.types';

export type {
  LabTestValue,
  LabFindings,
  ImagingFinding,
  EndoscopyFinding,
  EchoFinding,
  EcgFinding,
  SpirometryFinding,
  FunctionalFinding,
} from '@/features/lab/types/specialist-findings.types';

export interface BaseFormProps {
  orderId: string;
  order: LabOrder;
  isCompleted: boolean;
  initialResultText: string;
  initialFileUrl: string;
  initialIsAbnormal: boolean;
  initialAbnormalNote: string;
  onSave: (data: { resultText?: string; findings?: SpecialistFindings; fileUrl?: string; isAbnormal: boolean; abnormalNote?: string }) => Promise<void>;
  isSubmitting: boolean;
}
