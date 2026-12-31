'use client';

import { Link } from '@/i18n/navigation';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { ClockIcon, WalletIcon } from '@phosphor-icons/react';
import { Service } from '@/types/service';
import { useFormat } from '@/hooks/useFormat';
import { resolveMediaUrl } from '@/lib/utils/media-url';
import { ServiceIcon } from '@/components/shared/ServiceIcon';
import { isPicture } from '@/lib/utils/service-icons';

interface ServiceCardProps {
  service: Service;
}

export function ServiceCard({ service }: ServiceCardProps) {
  const t = useTranslations('services');
  const tDuration = useTranslations('domain.wait');
  const { money } = useFormat();
  const serviceImageSrc = isPicture(service.iconUrl) ? resolveMediaUrl(service.iconUrl) : null;

  return (
    <div className="bg-card rounded-2xl border border-border shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden group flex flex-col h-full">
      {/* Service Banner picture, or its icon */}
      <div className="relative w-full aspect-[16/10] overflow-hidden bg-surface">
        {serviceImageSrc ? (
          <Image
            src={serviceImageSrc}
            alt={service.name}
            fill
            className="object-cover  transition-transform duration-500"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            priority={false}
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-soft">
            <ServiceIcon service={service} size={48} weight="fill" className="text-primary" />
          </div>
        )}
        
      </div>

      {/* Card Content Area */}
      <div className="p-6 flex flex-col flex-grow">
        {service.category?.name && (
          <p className="mb-1 text-xs font-medium text-muted-foreground">{service.category.name}</p>
        )}
        <h3 className="text-lg font-bold text-foreground mb-2 line-clamp-2 min-h-[3.25rem] group-hover:text-primary transition-colors duration-200">
          {service.name}
        </h3>

        <p className="text-muted-foreground text-xs leading-relaxed mb-6 line-clamp-2 min-h-[2rem]">
          {service.description || t('defaultDescription')}
        </p>

        {/* Info Row (Duration & Price) */}
        <div className="flex items-center justify-between p-3.5 bg-surface rounded-2xl mb-6 border border-border mt-auto">
          <div className="flex items-center gap-2">
            <ClockIcon size={18} aria-hidden className="text-muted-foreground" />
            <span className="text-xs text-muted-ink font-medium">
              {tDuration('minutes', { count: service.durationMinutes })}
            </span>
          </div>
          
          <div className="h-4 w-px bg-fill-strong" />
          
          <div className="flex items-center gap-2">
            <WalletIcon size={18} aria-hidden className="text-muted-foreground" />
            <span className="text-xs font-bold text-primary">
              {money(service.price)}
            </span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-2 gap-3">
          <Link href={`/services/${service.id}`} className="block">
            <button className="w-full py-2.5 rounded-xl border border-border text-muted-ink font-bold text-xs hover:bg-surface hover:border-input transition-all cursor-pointer text-center whitespace-nowrap active:scale-98">
              {t('actions.viewService')}
            </button>
          </Link>
          <Link href="/patient/services" className="block">
            <button className="w-full py-2.5 bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl font-bold text-xs transition-all shadow-md active:scale-95 cursor-pointer text-center whitespace-nowrap">
              {t('actions.bookNow')}
            </button>
          </Link>
        </div>
      </div>
    </div>
  );
}
