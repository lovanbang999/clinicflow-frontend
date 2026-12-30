import { useMemo } from 'react';
import { doctorsApi } from '@/features/doctors/api/doctors';
import { useApiData } from '@/hooks/useApiData';
import { useDoctorName } from '@/hooks/useDoctorName';
import { useSpecialtyName } from '@/hooks/useSpecialtyName';
import type { Doctor } from '@/types';

const NONE: Doctor[] = [];

/** The doctors who take patients, ready for a list to choose from. */
export function useDoctorOptions() {
  const { data } = useApiData<Doctor[]>(() => doctorsApi.getAll(), NONE, []);
  const name = useDoctorName();
  const specialty = useSpecialtyName();
  const options = useMemo(
    () =>
      data.map((doctor) => ({
        value: doctor.id,
        label: [name(doctor.fullName), doctor.specialties[0] && specialty(doctor.specialties[0])]
          .filter(Boolean)
          .join(', '),
      })),
    [data, name, specialty],
  );
  return { doctors: data, options };
}
