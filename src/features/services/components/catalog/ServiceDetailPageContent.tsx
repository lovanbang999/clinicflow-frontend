'use client';

import { useDoctorName } from '@/hooks/useDoctorName';
import { useState } from 'react';
import { useParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { CalendarBlankIcon, CaretDownIcon, CaretLeftIcon, CaretRightIcon, CheckCircleIcon, ClockIcon, StethoscopeIcon, UsersThreeIcon } from '@phosphor-icons/react';
import { Link } from '@/i18n/navigation';
import Image from 'next/image';
import { useService } from '@/features/services/hooks/useService';
import { useFormat } from '@/hooks/useFormat';
import { isPicture } from '@/lib/utils/service-icons';
import { resolveMediaUrl } from '@/lib/utils/media-url';
import { resolveAvatarUrl } from '@/lib/utils/avatar-url';
import { useSpecialtyName } from '@/hooks/useSpecialtyName';

const AVATAR_COLORS = [
  'bg-primary',
  'bg-done',
  'bg-warn',
  'bg-lab',
  'bg-destructive',
  'bg-primary',
];

export function ServiceDetailPageContent() {
  const tIcon = useTranslations('ui.iconButtons');
  const params = useParams();
  const serviceId = params.id as string;
  const t = useTranslations('services.detail');
  const doctorName = useDoctorName();
  const specialtyName = useSpecialtyName();
  const tDuration = useTranslations('domain.wait');
  const { money } = useFormat();
  const { service, isLoading } = useService(serviceId);
  const serviceImageSrc = isPicture(service?.iconUrl) ? resolveMediaUrl(service.iconUrl) : null;

  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const toggleFaq = (index: number) => {
    setOpenFaq(openFaq === index ? null : index);
  };

  if (isLoading) {
    return (
      <div className="flex-grow flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!service) {
    return (
      <div className="flex-grow flex flex-col items-center justify-center p-6">
        <div className="bg-card rounded-3xl p-10 max-w-lg w-full shadow-lg border border-border text-center relative z-10 flex flex-col items-center">
          <StethoscopeIcon size={56} aria-hidden className="shrink-0 text-muted-foreground mb-6" />
          <h2 className="text-2xl font-bold text-foreground mb-3">{t('notFound')}</h2>
          <p className="text-muted-foreground text-sm leading-relaxed mb-8">
            {t('notFoundDesc')}
          </p>
          <Link
            href="/services"
            className="h-11 px-6 bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl font-bold transition-all shadow-lg flex items-center justify-center text-sm"
          >
            {t('returnToServices')}
          </Link>
        </div>
      </div>
    );
  }

  const faqs = [
    { question: t('faq.q1'), answer: t('faq.a1') },
    { question: t('faq.q2'), answer: t('faq.a1') }, // Placeholder duplicate answers as in HTML for visual structure
    { question: t('faq.q3'), answer: t('faq.a1') },
    { question: t('faq.q4'), answer: t('faq.a1') },
  ];

  return (
    <main className="flex-grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 w-full">
      <nav className="flex items-center gap-2 text-sm text-muted-foreground mb-8">
        <Link href="/services" className="hover:text-primary transition-colors">
          {t('navServices')}
        </Link>
        <CaretRightIcon size={18} aria-hidden className="shrink-0" />
        <span className="text-foreground font-medium">{service.name}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        <div className="lg:col-span-8">
          <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-8 tracking-tight leading-tight">
            {service.name}
          </h1>
          
          <div className="rounded-3xl overflow-hidden bg-card mb-12 shadow-sm aspect-[16/9] relative">
            {serviceImageSrc ? (
              <Image 
                alt={service.name}
                className="w-full h-full object-cover"
                src={serviceImageSrc}
                fill
              />
            ) : (
              <div className="flex h-full items-center justify-center bg-soft text-primary">
                <StethoscopeIcon size={96} weight="fill" aria-hidden />
              </div>
            )}
          </div>

          <section className="mb-12">
            <h2 className="text-2xl font-bold text-foreground mb-4">{t('overview')}</h2>
            <div className="prose prose-slate max-w-none text-muted-ink leading-relaxed">
              {service.description ? (
                <p>{service.description}</p>
              ) : (
                <>
                  <p>{t('defaultOverview', { name: service.name })}</p>
                  <p>{t('defaultCare')}</p>
                </>
              )}
            </div>
          </section>

          <section className="mb-12">
            <h2 className="text-2xl font-bold text-foreground mb-6">{t('whatWeTreat')}</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[t('treat.item1'), t('treat.item2'), t('treat.item3'), t('treat.item4'), t('treat.item5'), t('treat.item6')].map((item, idx) => (
                <div key={idx} className="flex items-start gap-3">
                  <CheckCircleIcon size={20} aria-hidden weight="fill" className="shrink-0 text-done" />
                  <span className="text-muted-ink">{item}</span>
                </div>
              ))}
            </div>
          </section>

          <section className="mb-12">
            <h2 className="text-2xl font-bold text-foreground mb-6">{t('procedureDetails')}</h2>
            <div className="space-y-6">
              {[
                { title: t('proc.step1Title'), desc: t('proc.step1Desc') },
                { title: t('proc.step2Title'), desc: t('proc.step2Desc') },
                { title: t('proc.step3Title'), desc: t('proc.step3Desc') }
              ].map((step, idx) => (
                <div key={idx} className="flex gap-4 p-6 bg-surface rounded-2xl">
                  <div className="flex-shrink-0 w-12 h-12 bg-card rounded-full flex items-center justify-center text-primary font-bold shadow-sm">
                    {idx + 1}
                  </div>
                  <div>
                    <h4 className="font-bold text-foreground mb-2">{step.title}</h4>
                    <p className="text-muted-ink text-sm">{step.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        <div className="lg:col-span-4">
          <div className="sticky top-28">
            <div className="bg-card rounded-[16px] border border-border shadow-xl p-6">
              <div className="mb-6">
                <span className="text-muted-foreground text-sm font-medium uppercase tracking-wider">{t('serviceFee')}</span>
                <div className="flex items-baseline gap-2 mt-1">
                  <span className="text-4xl font-bold text-foreground">
                    {money(service.price)}
                  </span>
                </div>
              </div>

              <div className="space-y-4 py-6 border-y border-border mb-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-muted-ink">
                    <ClockIcon size={20} aria-hidden className="shrink-0" />
                    <span className="text-sm">{t('duration')}</span>
                  </div>
                  <span className="font-semibold text-foreground">
                    {tDuration('minutes', { count: service.durationMinutes })}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-muted-ink">
                    <CalendarBlankIcon size={20} aria-hidden className="shrink-0" />
                    <span className="text-sm">{t('availability')}</span>
                  </div>
                  <span className="font-semibold text-done">{t('availableToday')}</span>
                </div>
              </div>

              <div className="mb-8">
                <h4 className="font-bold text-foreground mb-4 text-sm uppercase tracking-wide">{t('whatsIncluded')}</h4>
                <ul className="space-y-3">
                  {[t('includes.item1'), t('includes.item2'), t('includes.item3'), t('includes.item4')].map((item, idx) => (
                    <li key={idx} className="flex items-center gap-3 text-sm text-muted-ink">
                      <CheckCircleIcon size={20} aria-hidden weight="fill" className="shrink-0 text-primary" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>

              <Link
                href="/patient/services"
                className="block w-full bg-primary hover:bg-primary/90 text-primary-foreground font-bold py-4 rounded-xl transition-all shadow-lg active:scale-[0.98] mb-4 text-center"
              >
                {t('bookService')}
              </Link>
              <p className="text-center text-xs text-muted-foreground">{t('noPaymentText')}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Our Specialists Static Section */}
      <section className="mt-24">
        <div className="flex justify-between items-end mb-10">
          <div>
            <h2 className="text-3xl font-bold text-foreground mb-3 text-left">
              {t('ourSpecialists', { specialty: service.name })}
            </h2>
            <p className="text-muted-foreground text-left">{t('meetSpecialistsDesc')}</p>
          </div>
          <div className="flex gap-2">
            <button aria-label={tIcon('previous')} className="w-10 h-10 rounded-full border border-border flex items-center justify-center text-muted-foreground hover:text-primary transition-colors">
              <CaretLeftIcon size={18} aria-hidden className="shrink-0" />
            </button>
            <button aria-label={tIcon('next')} className="w-10 h-10 rounded-full border border-border flex items-center justify-center text-muted-foreground hover:text-primary transition-colors">
              <CaretRightIcon size={18} aria-hidden className="shrink-0" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {service.doctorServices && service.doctorServices.length > 0 ? (
            service.doctorServices.map(({ doctorProfile }) => {
              const { id, specialties, user } = doctorProfile;
              const avatarSrc = resolveAvatarUrl(user.avatar);
              const colorIndex = parseInt(id.slice(0, 8), 16) % AVATAR_COLORS.length;
              const avatarColor = AVATAR_COLORS[colorIndex];
              const initials = user.fullName
                .split(' ')
                .map((n) => n[0])
                .join('')
                .toUpperCase()
                .slice(0, 2);

              return (
                <div key={id} className="bg-card p-5 rounded-2xl border border-border shadow-sm hover:shadow-lg transition-all text-center flex flex-col items-center">
                  <div className="w-24 h-24 rounded-full p-1 bg-card ring-1 ring-border shadow-md mb-4 overflow-hidden relative">
                    {avatarSrc ? (
                      <Image
                        src={avatarSrc}
                        alt={user.fullName}
                        fill
                        className="w-full h-full rounded-full object-cover"
                      />
                    ) : (
                      <div className={`w-full h-full rounded-full ${avatarColor} flex items-center justify-center text-2xl font-bold text-primary-foreground`}>
                        {initials}
                      </div>
                    )}
                  </div>
                  <h4 className="font-bold text-foreground line-clamp-1">{doctorName(user.fullName)}</h4>
                  <p className="text-sm text-muted-foreground mb-4 line-clamp-1">
                    {Array.isArray(specialties) && specialties.length > 0
                      ? specialtyName(specialties[0])
                      : t('specialist')}
                  </p>
                  <Link href={`/doctors/${user.id}`} className="mt-auto text-primary text-sm font-bold hover:underline cursor-pointer">
                    {t('viewProfile')}
                  </Link>
                </div>
              );
            })
          ) : (
            <div className="col-span-full py-12 text-center text-muted-foreground border border-dashed border-border rounded-2xl bg-surface/50">
              <UsersThreeIcon size={40} aria-hidden className="shrink-0 mb-2 text-muted-foreground" />
              <p className="text-sm font-medium">{t('noSpecialists')}</p>
            </div>
          )}
        </div>
      </section>

      {/* FAQ Section */}
      <section className="mt-24 mb-16 max-w-3xl mx-auto">
        <h2 className="text-3xl font-bold text-foreground mb-10 text-center">{t('faqTitle')}</h2>
        
        <div className="space-y-4">
          {faqs.map((faq, index) => (
            <div key={index} className="border-b border-border py-2">
              <button 
                className="w-full flex justify-between items-center text-left py-3 group cursor-pointer"
                onClick={() => toggleFaq(index)}
              >
                <span className={`text-lg font-bold transition-colors ${openFaq === index ? 'text-primary ' : 'text-foreground group-hover:text-primary cursor-pointer'}`}>
                  {faq.question}
                </span>
                <CaretDownIcon size={20} aria-hidden className={`shrink-0 transition-transform duration-300 ${openFaq === index ? 'text-primary rotate-180' : 'text-muted-foreground group-hover:text-primary'}`} />
              </button>
              
              <div 
                className={`overflow-hidden transition-all duration-300 ease-in-out ${openFaq === index ? 'max-h-96 opacity-100 pb-5 pt-1' : 'max-h-0 opacity-0'}`}
              >
                <div className="text-muted-ink leading-relaxed text-sm">
                  {faq.answer}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
