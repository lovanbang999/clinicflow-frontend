'use client';

import { Link } from '@/i18n/navigation';
import { useTranslations } from 'next-intl';
import Image from 'next/image';
import { StarIcon } from '@phosphor-icons/react';
import { useDoctors } from '@/features/doctors/hooks/useDoctors';
import { useSpecialtyName } from '@/hooks/useSpecialtyName';
import { useDoctorName } from '@/hooks/useDoctorName';

export function Specialists() {
  const doctorName = useDoctorName();
  const specialtyName = useSpecialtyName();
  const t = useTranslations('landing');
  const tDoctors = useTranslations('doctors');

  // Fetch only active doctors, limiting to 4 for the homepage layout
  const { doctors, isLoading } = useDoctors({ limit: 4 });

  // 1. Loading Skeleton State
  if (isLoading) {
    return (
      <section className="py-24 bg-card">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <div className="h-9 bg-muted rounded-lg w-1/3 mx-auto mb-4 animate-pulse" />
            <div className="h-5 bg-muted rounded-lg w-1/2 mx-auto animate-pulse" />
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {[...Array(4)].map((_, index) => (
              <div
                key={index}
                className="bg-card border border-border rounded-3xl overflow-hidden shadow-sm animate-pulse flex flex-col h-full"
              >
                <div className="w-full h-64 bg-muted" />
                <div className="p-6 flex flex-col flex-grow">
                  <div className="h-6 bg-muted rounded-lg w-3/4 mb-2" />
                  <div className="h-4 bg-muted rounded-lg w-1/2 mb-4" />
                  <div className="h-4 bg-muted rounded-lg w-1/3 mb-6" />
                  <div className="h-10 bg-muted rounded-xl w-full mt-auto" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  // 2. Empty/No Doctors Fallback State
  if (!doctors || doctors.length === 0) {
    return (
      <section className="py-24 bg-card">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              {t('specialists.title')}
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto text-lg">
              {t('specialists.subtitle')}
            </p>
          </div>
          <div className="flex flex-col items-center justify-center py-12 px-6 rounded-3xl border border-dashed border-border max-w-2xl mx-auto">
            <p className="text-muted-foreground text-base font-semibold mb-4 text-center">
              {tDoctors('page.empty')}
            </p>
            <Link href="/doctors">
              <button className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold px-6 py-3 rounded-xl transition-colors text-sm cursor-pointer">
                {tDoctors('page.clearFilters')}
              </button>
            </Link>
          </div>
        </div>
      </section>
    );
  }

  // 3. Main Dynamic Specialists Grid
  return (
    <section className="py-24 bg-card">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
            {t('specialists.title')}
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto text-lg">
            {t('specialists.subtitle')}
          </p>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {doctors.map((doctor) => {
            const ratingVal = Number(doctor.rating);
            const displayRating = ratingVal > 0 ? ratingVal.toFixed(1) : '5.0';
            const displayReviews = doctor.reviewCount > 0 
              ? tDoctors('card.reviews', { count: doctor.reviewCount })
              : t('specialists.new');

            return (
              <div
                key={doctor.id}
                className="bg-card border border-border rounded-3xl overflow-hidden shadow-sm hover:shadow-md transition-all duration-300 flex flex-col h-full group"
              >
                <div className="relative w-full h-64 bg-surface overflow-hidden">
                  <Image
                    alt={doctor.fullName}
                    className="w-full h-full object-cover  transition-transform duration-500"
                    src={doctor.avatar || '/images/avatar-seed/admin-quan-tri-vien-he-thong.webp'}
                    width={400}
                    height={400}
                    priority={false}
                  />
                </div>
                <div className="p-6 flex flex-col flex-grow">
                  <h4 className="text-lg font-bold text-foreground mb-1 leading-snug line-clamp-1">
                    {doctorName(doctor.fullName)}
                  </h4>
                  <p className="text-primary text-sm font-semibold mb-2 line-clamp-1">
                    {doctor.specialties.map(specialtyName).join(', ')}
                  </p>
                  <p className="text-xs text-muted-foreground mb-4 font-semibold">
                    {tDoctors('card.yearsExperience', { years: doctor.yearsOfExperience })}
                  </p>
                  <div className="flex items-center gap-1 mb-6 mt-auto">
                    <StarIcon weight="fill" className="text-warn text-sm" />
                    <span className="text-xs font-bold text-muted-ink">
                      {displayRating} ({displayReviews})
                    </span>
                  </div>
                  <Link href={`/doctors?doctorId=${doctor.id}`} className="block w-full">
                    <button className="w-full bg-surface hover:bg-primary hover:text-white text-primary font-bold py-3 rounded-xl transition-all duration-200 text-sm cursor-pointer border border-transparent hover:border-primary">
                      {t('specialists.bookAppointment')}
                    </button>
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

