'use client';

import { useDoctorName } from '@/hooks/useDoctorName';
import { useParams } from 'next/navigation';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { useDoctor } from '@/features/doctors/hooks/useDoctor';
import { BriefcaseIcon, CalendarBlankIcon, CheckCircleIcon, EnvelopeSimpleIcon, FileTextIcon, GlobeIcon, GraduationCapIcon, MagnifyingGlassIcon, MapPinIcon, ShieldIcon, StarIcon, StethoscopeIcon, UserIcon } from '@phosphor-icons/react';
import { Link } from '@/i18n/navigation';
import { resolveAvatarUrl } from '@/lib/utils/avatar-url';
import { useSpecialtyName } from '@/hooks/useSpecialtyName';

export function DoctorProfilePageContent() {
  const specialtyName = useSpecialtyName();
  const params = useParams();
  const doctorId = params.id as string;
  const t = useTranslations('doctors.profile');
  const doctorName = useDoctorName();
  const { doctor, isLoading } = useDoctor(doctorId);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!doctor) {
    return (
      <div className="min-h-[80vh] flex flex-col items-center justify-center bg-surface p-6">
        <div className="bg-card rounded-3xl p-10 max-w-lg w-full shadow-float border border-border text-center relative z-10 flex flex-col items-center">
          <div className="relative mb-8">
            <div className="w-24 h-24 rounded-full bg-surface border-4 border-card shadow-sm flex items-center justify-center">
              <UserIcon size={48} aria-hidden className="text-muted-foreground" />
            </div>
            <div className="animate-bounce absolute -bottom-2 -right-2 bg-card rounded-full p-2 shadow-lg border border-border flex items-center justify-center w-10 h-10">
              <MagnifyingGlassIcon className="w-5 h-5 text-primary" />
            </div>
          </div>
          
          <h2 className="text-2xl font-bold text-foreground mb-3">{t('notFound')}</h2>
          <p className="text-muted-foreground text-sm leading-relaxed mb-8">
            {t('notFoundDesc')}
          </p>
          
          <div className="flex flex-col sm:flex-row gap-3 w-full justify-center mt-2">
            <Link
              href="/doctors"
              className="flex-1 sm:flex-none w-full sm:w-auto h-11 px-6 bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl font-bold transition-all shadow-lg flex items-center justify-center gap-2 text-sm"
            >
              <StethoscopeIcon className="w-4 h-4" />
              {t('browseAllDoctors')}
            </Link>
            <Link
              href="/"
              className="flex-1 sm:flex-none w-full sm:w-auto h-11 px-6 bg-card hover:bg-surface text-muted-ink rounded-xl font-bold transition-all border border-border flex items-center justify-center text-sm"
            >
              {t('returnToHome')}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const AVATAR_COLORS = [
    'bg-primary',
    'bg-done',
    'bg-warn',
    'bg-lab',
    'bg-destructive',
    'bg-primary',
  ];
  const colorIndex = parseInt(doctor.id.slice(0, 8), 16) % AVATAR_COLORS.length;
  const avatarColor = AVATAR_COLORS[colorIndex];
  const initials = doctor.fullName.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2);
  const avatarSrc = resolveAvatarUrl(doctor.avatar);

  return (
    <main className="max-w-[1280px] mx-auto px-6 py-12 bg-surface font-display min-h-screen">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        
        {/* Left Sidebar */}
        <aside className="lg:col-span-4 space-y-6">
          <div className="bg-card rounded-2xl p-8 shadow-sm border border-border text-center">
            <div className="relative inline-block mb-6">
              <div className="relative h-48 w-48 rounded-full border-4 border-card shadow-2xl overflow-hidden mx-auto bg-muted flex items-center justify-center">
                {avatarSrc ? (
                  <Image
                    alt={doctor.fullName}
                    className="w-full h-full object-cover"
                    src={avatarSrc}
                    width={192}
                    height={192}
                  />
                ) : (
                  <div className={`w-full h-full ${avatarColor} flex items-center justify-center text-5xl font-bold text-primary-foreground`}>
                    {initials}
                  </div>
                )}
              </div>
              <div className="absolute bottom-4 right-4 bg-done border-4 border-card rounded-full h-8 w-8 flex items-center justify-center shadow-lg">
                <CheckCircleIcon className="h-4 w-4 text-primary-foreground" />
              </div>
            </div>
            
            <h1 className="text-2xl font-bold text-foreground mb-1">{doctorName(doctor.fullName)}</h1>
            <p className="text-primary font-medium mb-4 text-xs">
              {specialtyName(doctor.specialties[0]) || t('generalPractice')}
            </p>
            
            <div className="flex items-center justify-center gap-1.5 mb-8">
              <StarIcon className="w-5 h-5 text-warn fill-warn" />
              <span className="text-sm font-bold text-foreground">{Number(doctor.rating || 0).toFixed(1)}</span>
              <span className="text-muted-foreground text-sm ml-1">({doctor.reviewCount} {t('reviews')})</span>
            </div>
            
            <div className="space-y-3">
              <Link
                href={`/patient/book?doctorId=${doctor.id}`}
                className="w-full h-14 bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl font-bold transition-all shadow-lg flex items-center justify-center gap-2 group"
              >
                <CalendarBlankIcon className="w-5 h-5  transition-transform" />
                {t('bookAppointment')}
              </Link>
              <button className="w-full h-14 bg-surface hover:bg-muted text-foreground rounded-xl font-bold transition-all flex items-center justify-center gap-2 border border-border cursor-pointer">
                <EnvelopeSimpleIcon className="w-5 h-5" />
                {t('contactClinic')}
              </button>
            </div>
            
            <div className="mt-8 pt-8 border-t border-border space-y-5 text-left">
              <div className="flex items-start gap-4">
                <div className="p-2 bg-surface rounded-lg">
                  <MapPinIcon className="w-5 h-5 text-muted-foreground" />
                </div>
                <div>
                  <p className="text-sm font-bold text-foreground">{t('clinicLocation')}</p>
                  <p className="text-sm text-muted-foreground">{t('clinicAddress')}</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="p-2 bg-surface rounded-lg">
                  <GlobeIcon className="w-5 h-5 text-muted-foreground" />
                </div>
                <div>
                  <p className="text-sm font-bold text-foreground">{t('languages')}</p>
                  <p className="text-sm text-muted-foreground">{t('languageList')}</p>
                </div>
              </div>
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-card p-6 rounded-2xl border border-border text-center shadow-sm">
              <p className="text-2xl font-bold text-primary">{doctor.yearsOfExperience}+</p>
              <p className="text-xs text-muted-foreground font-medium mt-1">{t('expYears')}</p>
            </div>
            <div className="bg-card p-6 rounded-2xl border border-border text-center shadow-sm">
              <p className="text-2xl font-bold text-primary">1k+</p>
              <p className="text-xs text-muted-foreground font-medium mt-1">{t('patients')}</p>
            </div>
          </div>
        </aside>

        {/* Right Main Content */}
        <div className="lg:col-span-8 space-y-8">
          
          {/* About Section */}
          <section className="bg-card rounded-2xl p-8 shadow-sm border border-border">
            <div className="flex items-center gap-4 mb-8">
              <div className="p-2.5 bg-soft rounded-xl">
                <ShieldIcon className="w-6 h-6 text-primary" />
              </div>
              <h2 className="text-xl font-bold text-foreground">{t('aboutDoctor')}</h2>
            </div>
            <p className="text-muted-ink leading-relaxed mb-10 text-[15px]">
              {doctor.bio || t('noBioAvailable')}
            </p>
            
            <h3 className="text-xs font-medium text-muted-foreground mb-5">{t('specializations')}</h3>
            <div className="flex flex-wrap gap-2.5">
              {doctor.specialties.map((spec, i) => (
                <span key={i} className="px-4 py-2 bg-surface text-muted-ink text-sm font-semibold rounded-xl border border-border">
                  {specialtyName(spec)}
                </span>
              ))}
            </div>
          </section>

          {/* Education & Experience Section */}
          <section className="bg-card rounded-2xl p-8 shadow-sm border border-border">
            <div className="flex items-center gap-4 mb-10">
              <div className="p-2.5 bg-soft rounded-xl">
                <FileTextIcon className="w-6 h-6 text-primary" />
              </div>
              <h2 className="text-xl font-bold text-foreground">{t('educationExperience')}</h2>
            </div>
            
            {/* Pseudo timeline using border approach or relative absolute */}
            <div className="relative space-y-12 ml-2 before:absolute before:inset-0 before:ml-[1.2rem] before:-translate-x-px before:w-0.5 before:bg-fill-strong">
              
              <div className="relative pl-12 flex items-start">
                <div className="absolute left-0 top-1 w-10 h-10 rounded-full bg-card border-2 border-primary flex items-center justify-center z-10 shadow-sm">
                  <GraduationCapIcon className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <h4 className="font-bold text-lg mt-1 text-foreground">{t('qualificationsTitle')}</h4>
                  <div className="mt-3 space-y-2">
                    {doctor.qualifications.map((qual, i) => (
                      <p key={i} className="text-muted-foreground text-sm flex items-start gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 flex-shrink-0"></span>
                        {qual}
                      </p>
                    ))}
                  </div>
                </div>
              </div>

              <div className="relative pl-12 flex items-start">
                <div className="absolute left-0 top-1 w-10 h-10 rounded-full bg-card border-2 border-primary flex items-center justify-center z-10 shadow-sm">
                  <BriefcaseIcon className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <h4 className="font-bold text-lg mt-1 text-foreground">{t('experienceTitle')}</h4>
                  <p className="text-muted-foreground text-sm mt-2">{t('experienceDesc', { years: doctor.yearsOfExperience })}</p>
                </div>
              </div>

            </div>
          </section>

          {/* Reviews Section */}
          <section className="bg-card rounded-2xl shadow-sm border border-border overflow-hidden">
            <div className="p-8 border-b border-border">
              <div className="flex items-center gap-4 mb-10">
                <div className="p-2.5 bg-soft rounded-xl">
                  <StarIcon className="w-6 h-6 text-primary" />
                </div>
                <h2 className="text-xl font-bold text-foreground">{t('patientReviews')}</h2>
              </div>
              
              <div className="flex flex-col md:flex-row gap-12 items-center">
                <div className="text-center md:px-8">
                  <div className="text-6xl font-bold text-foreground tracking-tight">{Number(doctor.rating || 0).toFixed(1)}</div>
                  <div className="flex gap-1 my-4 justify-center text-warn">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <StarIcon key={star} className={`w-5 h-5 ${star <= Math.round(doctor.rating) ? 'fill-warn' : 'fill-none text-muted-foreground'}`} />
                    ))}
                  </div>
                  <p className="text-xs font-medium text-muted-foreground">{doctor.reviewCount} {t('verifiedReviews')}</p>
                </div>
                
                <div className="flex-1 w-full space-y-3.5">
                  <div className="flex items-center gap-4">
                    <span className="text-xs font-bold text-muted-foreground w-4">5</span>
                    <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                      <div className="h-full bg-primary rounded-full w-[92%]"></div>
                    </div>
                    <span className="text-xs font-bold text-muted-foreground w-8">92%</span>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-xs font-bold text-muted-foreground w-4">4</span>
                    <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                      <div className="h-full bg-primary rounded-full w-[6%]"></div>
                    </div>
                    <span className="text-xs font-bold text-muted-foreground w-8">6%</span>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-xs font-bold text-muted-foreground w-4">3</span>
                    <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                      <div className="h-full bg-primary rounded-full w-[2%]"></div>
                    </div>
                    <span className="text-xs font-bold text-muted-foreground w-8">2%</span>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="p-6 bg-surface text-center border-t border-border">
              <button className="text-primary font-bold text-sm hover:underline tracking-tight cursor-pointer">
                {t('viewAllReviews', { count: doctor.reviewCount })}
              </button>
            </div>
          </section>

        </div>
      </div>
    </main>
  );
}
