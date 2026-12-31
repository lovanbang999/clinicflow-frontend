import { publicData, type PublicClinic } from '@/lib/api/public-data';
import type { WeekdayCode } from '@/lib/weekdays';
import type { Service } from '@/types/service';
import type { StaffRole } from '@/lib/auth/permissions';

export interface WorkingDay {
  dayOfWeek: WeekdayCode;
  startTime: string;
  endTime: string;
}

export interface Practitioner {
  id: string;
  fullName: string;
  licenseNumber: string | null;
  workingHours: WorkingDay[];
  roles: StaffRole[];
  specialties: string[];
}

export interface BookingDoctor {
  id: string;
  fullName: string;
  avatar: string | null;
  specialties: string[];
  fee: number;
  days: { date: string; isOpen: boolean }[];
  /** The earliest time in the next days, if there is one. */
  nextFree: { date: string; startTime: string } | null;
}

export interface PublicDoctor extends BookingDoctor {
  licenseNumber: string | null;
  workingHours: WorkingDay[];
  services: { id: string; name: string }[];
}

export type PublicService = Service & { bookableOnline: boolean; needsSample: boolean };

interface DoctorAnswer {
  users: {
    id: string;
    licenseNumber: string | null;
    workingHours: WorkingDay[];
    doctorProfile: { services: { service: { id: string; name: string } }[] } | null;
  }[];
}

export const loadClinic = (locale: string) => publicData<PublicClinic>('/public/clinic', locale);

export const loadPractitioners = (locale: string) => publicData<Practitioner[]>('/public/practitioners', locale);

/** Without consultations: what one costs depends on the doctor. */
export async function loadServices(locale: string): Promise<PublicService[] | null> {
  const services = await publicData<PublicService[]>('/services', locale);
  return services?.filter((service) => groupOf(service) !== 'consultation') ?? null;
}

/** Everyone who can be booked. The free times are at most a minute old. */
export async function loadDoctors(locale: string): Promise<PublicDoctor[] | null> {
  const [booking, answer] = await Promise.all([
    publicData<{ doctors: BookingDoctor[] }>('/public/booking-options', locale, 60),
    publicData<DoctorAnswer>('/users/public/doctors?limit=100', locale),
  ]);
  if (!booking || !answer) return null;
  return booking.doctors.map((doctor) => {
    const user = answer.users.find(({ id }) => id === doctor.id);
    return {
      ...doctor,
      licenseNumber: user?.licenseNumber ?? null,
      workingHours: user?.workingHours ?? [],
      services: user?.doctorProfile?.services.map(({ service }) => service) ?? [],
    };
  });
}

export type ServiceGroup = 'consultation' | 'lab' | 'imaging' | 'procedure';

export function groupOf({ isProcedure, category }: Pick<Service, 'isProcedure' | 'category'>): ServiceGroup {
  if (isProcedure) return 'procedure';
  if (category?.type === 'LAB') return 'lab';
  return category?.type === 'IMAGING' ? 'imaging' : 'consultation';
}
