import {
  Stethoscope,
  Heart,
  Droplet,
  Smile,
  Eye,
  FlaskConical,
  Waves,
  Activity,
  Ear,
  Baby,
  type LucideIcon,
} from 'lucide-react';

export const SERVICE_ICON_MAP: Record<string, LucideIcon> = {
  'Khám tổng quát': Stethoscope,
  'Khám tim mạch': Heart,
  'Khám da liễu': Droplet,
  'Khám răng hàm mặt': Smile,
  'Khám mắt': Eye,
  'Xét nghiệm': FlaskConical,
  'Siêu âm tổng quát': Waves,
  'Nội soi': Activity,
  'Khám tai mũi họng': Ear,
  'Khám sản phụ khoa': Baby,
};

export const SERVICE_COLOR_MAP: Record<string, string> = {
  'Khám tổng quát': 'bg-blue-700',
  'Khám tim mạch': 'bg-red-700',
  'Khám da liễu': 'bg-teal-700',
  'Khám răng hàm mặt': 'bg-indigo-700',
  'Khám mắt': 'bg-amber-700',
  'Xét nghiệm': 'bg-rose-700',
  'Siêu âm tổng quát': 'bg-sky-700',
  'Nội soi': 'bg-violet-700',
  'Khám tai mũi họng': 'bg-green-700',
  'Khám sản phụ khoa': 'bg-pink-700',
};

export function getServiceIcon(serviceName: string): LucideIcon {
  return SERVICE_ICON_MAP[serviceName] || Stethoscope;
}

export function getServiceColor(serviceName: string): string {
  return SERVICE_COLOR_MAP[serviceName] || 'bg-slate-700';
}
