'use client';

import { Link } from '@/i18n/navigation';
import { useTranslations } from 'next-intl';
import {
  ArrowRightIcon,
  ClockIcon,
} from '@phosphor-icons/react';
import Image from 'next/image';
import { useServices } from '@/features/services/hooks/useServices';
import { useFormat } from '@/hooks/useFormat';
import { ServiceIcon } from '@/components/shared/ServiceIcon';
import { isPicture } from '@/lib/utils/service-icons';
import { resolveMediaUrl } from '@/lib/utils/media-url';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

export function Services() {
  const t = useTranslations('landing');
  const tDuration = useTranslations('domain.wait');
  const { money } = useFormat();

  // Only load services performed by DOCTOR
  const { services, isLoading } = useServices({ isActive: true, performedBy: 'DOCTOR' });

  // 1. Loading Skeleton State (Aspect-ratio layout using shadcn/ui components)
  if (isLoading) {
    return (
      <section className="py-24 bg-surface">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between mb-12 animate-pulse">
            <div>
              <div className="h-9 bg-fill-strong rounded-lg w-48 mb-4" />
              <div className="h-5 bg-fill-strong rounded-lg w-72" />
            </div>
            <div className="h-6 bg-fill-strong rounded-lg w-24 hidden md:block" />
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {[...Array(3)].map((_, index) => (
              <Card
                key={index}
                className="bg-card border-border shadow-sm flex flex-col h-full overflow-hidden py-0 gap-0"
              >
                <Skeleton className="w-full aspect-[16/10] rounded-none" />
                <CardContent className="p-6 flex flex-col flex-grow gap-4">
                  <Skeleton className="h-7 w-3/4" />
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-2/3" />
                  </div>
                  <div className="flex items-center gap-4 mt-auto">
                    <Skeleton className="h-4 w-16" />
                    <div className="w-1 h-1 bg-fill-strong rounded-full" />
                    <Skeleton className="h-4 w-24" />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>
    );
  }

  // 2. Empty Fallback State
  if (!services || services.length === 0) {
    return (
      <section className="py-24 bg-surface">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">{t('services.title')}</h2>
          <p className="text-muted-foreground text-lg mb-8">{t('services.subtitle')}</p>
          <div className="flex flex-col items-center justify-center py-12 px-6 rounded-2xl border border-dashed border-border bg-card max-w-xl mx-auto">
            <p className="text-muted-foreground text-base font-semibold">
              {t('services.none')}
            </p>
          </div>
        </div>
      </section>
    );
  }

  // 3. Main Services Grid (Showing first 3 services)
  const displayServices = services.slice(0, 3);

  return (
    <section className="py-24 bg-surface">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between mb-12">
          <div>
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">{t('services.title')}</h2>
            <p className="text-muted-foreground text-lg">{t('services.subtitle')}</p>
          </div>
          <Link href="/services" className="hidden md:flex items-center text-primary font-bold gap-2 hover:gap-3 transition-all cursor-pointer">
            {t('services.viewAll')} <ArrowRightIcon className="text-lg" />
          </Link>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {displayServices.map((service) => {
            const displayBadge = service.category?.name || t('services.badgePrimary');
            const displayDuration = tDuration('minutes', { count: service.durationMinutes });
            const displayPrice = t('services.priceFrom', { price: money(service.price) });
            const serviceImageSrc = isPicture(service.iconUrl) ? resolveMediaUrl(service.iconUrl) : null;

            return (
              <Card
                key={service.id}
                className="bg-card rounded-2xl border border-border shadow-sm transition-all hover:shadow-xl flex flex-col h-full overflow-hidden group py-0 gap-0"
              >
                {/* Service Banner picture, or its icon */}
                <div className="relative w-full aspect-[16/10] overflow-hidden bg-surface border-b border-border">
                  {serviceImageSrc ? (
                    <Image
                      src={serviceImageSrc}
                      alt={service.name}
                      fill
                      className="object-cover  transition-transform duration-500"
                      sizes="(max-width: 768px) 100vw, 33vw"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-soft text-primary">
                      <ServiceIcon service={service} size={48} weight="fill" aria-hidden />
                    </div>
                  )}
                </div>

                {/* Content */}
                <CardContent className="p-6 flex flex-col flex-grow gap-0">
                  <p className="mb-1 text-sm font-medium text-muted-foreground">{displayBadge}</p>
                  <h3 className="text-xl font-bold text-foreground mb-2 line-clamp-1 group-hover:text-primary transition-colors duration-300">
                    {service.name}
                  </h3>
                  <p className="text-muted-foreground mb-6 text-sm line-clamp-2">{service.description}</p>
                  <div className="flex items-center gap-4 text-sm font-medium text-muted-foreground mt-auto">
                    <span className="flex items-center gap-1">
                      <ClockIcon className="text-base" /> {displayDuration}
                    </span>
                    <span className="w-1 h-1 bg-fill-strong rounded-full"></span>
                    <span className="text-primary font-bold">{displayPrice}</span>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
        <div className="mt-8 text-center md:hidden">
          <Link href="/services" className="inline-flex items-center text-primary font-bold gap-2">
            {t('services.viewAll')} <ArrowRightIcon className="text-lg" />
          </Link>
        </div>
      </div>
    </section>
  );
}
