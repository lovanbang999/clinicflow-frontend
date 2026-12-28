export interface LabTestValue {
  name: string;
  value: string;
  unit: string;
  reference: string;
  evaluation?: 'normal' | 'high' | 'low';
}

export interface LabFindings {
  device?: string;
  results: LabTestValue[];
  generalComment?: string;
  isAbnormal: boolean;
  abnormalNote?: string;
}

export interface ImagingFinding {
  technique?: string;
  quality?: string;
  kvp?: number;
  mas?: number;
  readings: {
    label: string;
    finding: string;
    description?: string;
  }[];
  conclusion: string;
  recommendation?: string;
  abnormalNote?: string;
}

export interface EndoscopyFinding {
  scopeRange: string;
  preparation: string;
  esophagus: string;
  stomach: string;
  duodenum: string;
  cloTest: 'NOT_DONE' | 'NEGATIVE' | 'POSITIVE';
  biopsy: 'NONE' | 'DONE';
  lesionPosition?: string;
  lesionSize?: string;
  description: string;
  conclusion: string;
  followUpMonths?: string;
  abnormalNote?: string;
}

export interface EchoFinding {
  device?: string;
  probe?: string;
  organs: {
    label: string;
    finding: string;
    description?: string;
    measurements?: string;
  }[];
  description: string;
  conclusion: string;
  abnormalNote?: string;
}

export interface EcgFinding {
  heartRate?: number;
  prInterval?: number;
  qrsDuration?: number;
  qtcInterval?: number;
  axis?: string;
  rhythm?: string;
  stSegment?: string;
  pWave?: string;
  qWave?: string;
  description: string;
  conclusion: string;
  abnormalNote?: string;
}

export interface SpirometryFinding {
  device?: string;
  preBronchodilator: boolean;
  quality?: string;
  fvc: { value: number; percent: number };
  fev1: { value: number; percent: number };
  prefix?: string;
  fev1FvcRatio: number;
  pef?: number;
  fef2575?: number;
  mvv?: number;
  goldStage?: string;
  sabaTest?: string;
  description: string;
  conclusion: string;
  abnormalNote?: string;
}

export type FunctionalFinding = EcgFinding | SpirometryFinding;

export interface GeneralFindings {
  status?: string;
  conclusion?: string;
}

export interface EyeFindings {
  vaRightNone?: string;
  vaLeftNone?: string;
  vaRightGlass?: string;
  vaLeftGlass?: string;
  iopRight?: string;
  iopLeft?: string;
  iopMethod?: 'non-contact' | 'goldmann' | string;
  fundusResult?: 'normal' | 'dr' | 'amd' | 'hemorrhage' | string;
  lens?: 'clear' | 'cataract1' | 'cataract3' | string;
  clinicalNote?: string;
  status?: string;
  conclusion?: string;
}

export interface DentalFindings {
  problemTeeth?: number[];
  clinicalNote?: string;
  gumStatus?: 'normal' | 'gingivitis1' | 'gingivitis2' | 'periodontitis' | string;
  hygiene?: 'good' | 'average' | 'poor' | string;
  status?: string;
  conclusion?: string;
}

export interface EntFindings {
  earRight_drum?: 'normal' | 'perforated' | 'opaque' | string;
  earRight_hearing?: 'normal' | 'mild' | 'severe' | string;
  nose_septum?: 'normal' | 'deviated' | string;
  nose_discharge?: 'none' | 'clear' | 'mucous' | 'bloody' | string;
  status?: string;
  conclusion?: string;
}

export interface CardiologyFindings {
  heartSounds?: 'normal' | 'murmur_systolic' | 'murmur_diastolic' | 'arrhythmic' | string;
  hr?: string;
  pulses?: 'normal' | 'weak' | string;
  edema?: 'none' | 'mild' | 'pitting' | string;
  ecgRhythm?: string;
  status?: string;
  conclusion?: string;
}

export interface DermatologyFindings {
  distribution?: string;
  lesionType?: 'macule' | 'papule' | 'plaque' | 'vesicle' | string;
  color?: string;
  status?: string;
  conclusion?: string;
}

export interface GynecologyFindings {
  cycle?: string;
  para?: string;
  vagina?: string;
  status?: string;
  conclusion?: string;
}

export interface OrthopedicsFindings {
  location?: string;
  vas?: number | string;
  rom?: string;
  status?: string;
  conclusion?: string;
}

export interface NeurologyFindings {
  gcs?: string;
  motor?: string;
  status?: string;
  conclusion?: string;
}

export interface GastroFindings {
  wall?: string;
  liver?: string;
  spleen?: string;
  endo?: string;
  status?: string;
  conclusion?: string;
}

export interface EndoFindings {
  hba1c?: string;
  glucose?: string;
  status?: string;
  conclusion?: string;
}

export interface UrologyFindings {
  voiding?: string;
  status?: string;
  conclusion?: string;
}

export interface RespFindings {
  rr?: string;
  lungs?: string;
  status?: string;
  conclusion?: string;
}

export type SpecialistFindings =
  | GeneralFindings
  | EyeFindings
  | DentalFindings
  | EntFindings
  | CardiologyFindings
  | DermatologyFindings
  | GynecologyFindings
  | OrthopedicsFindings
  | NeurologyFindings
  | GastroFindings
  | EndoFindings
  | UrologyFindings
  | RespFindings
  | LabFindings
  | ImagingFinding
  | EndoscopyFinding
  | FunctionalFinding;
