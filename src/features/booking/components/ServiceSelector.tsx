'use client';

import { Service } from '@/types';
import { cn } from '@/lib/utils';
import { useBookingStore } from '@/features/booking/store/bookingStore';
import { useServices } from '@/features/services/hooks/useServices';
import { useDebounce } from '@/hooks/useDebounce';
import { useTranslations } from 'next-intl';
import { CalendarCheckIcon, CheckIcon, CircleNotchIcon } from '@phosphor-icons/react';
import { getServiceIcon } from '@/lib/utils/service-icons';
import { useFormat } from '@/hooks/useFormat';

interface ServiceSelectorProps {
  onSelect?: (service: Service) => void;
  searchQuery?: string;
}

export function ServiceSelector({ onSelect, searchQuery = '' }: ServiceSelectorProps) {
  const formats = useFormat();
  const debouncedSearch = useDebounce(searchQuery, 400);
  const { services, isLoading } = useServices({ 
    isActive: true, 
    search: debouncedSearch,
    categoryType: 'EXAMINATION'
  });
  
  const { selectedService, setSelectedService } = useBookingStore();
  const t = useTranslations('booking.serviceSelector');

  const handleServiceClick = (service: Service) => {
    setSelectedService(service);
    onSelect?.(service);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-24">
        <CircleNotchIcon className="w-10 h-10 animate-spin text-primary" />
      </div>
    );
  }

  if (services.length === 0) {
    return (
      <div className="text-center py-20 bg-surface rounded-2xl border border-dashed border-border">
        <CalendarCheckIcon size={48} className="mx-auto text-muted-foreground mb-4" />
        <p className="text-muted-foreground font-medium text-lg">
          {searchQuery ? t('noServicesFound', { query: searchQuery }) : t('noServicesAvailable')}
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {services.map((service) => {
        const isSelected = selectedService?.id === service.id;
        const ServiceIcon = getServiceIcon(service);

        return (
          <div
            key={service.id}
            className={cn(
              'group relative p-5 sm:p-8 cursor-pointer transition-all duration-300 rounded-2xl border-2 bg-card flex flex-col',
              isSelected
                ? 'border-primary shadow-2xl -translate-y-1'
                : 'border-border hover:border-primary/25 hover:shadow-xl '
            )}
            onClick={() => handleServiceClick(service)}
          >
            {isSelected && (
              <div className="absolute top-4 right-4 w-6 h-6 bg-primary rounded-full flex items-center justify-center animate-in zoom-in-50 duration-300">
                <CheckIcon className="w-3.5 h-3.5 text-primary-foreground" />
              </div>
            )}

            <div className={cn("w-12 h-12 sm:w-14 sm:h-14 rounded-2xl flex items-center justify-center mb-6 sm:mb-8 shrink-0 transition-transform  duration-300", "bg-soft text-primary")}>
              <ServiceIcon weight="fill" className="text-xl sm:text-2xl" />
            </div>

            <div className="flex-1">
              <h3 className="font-bold text-lg sm:text-xl text-foreground mb-2 sm:mb-3 group-hover:text-primary transition-colors">
                {service.name}
              </h3>
              <p className="text-muted-foreground text-xs sm:text-sm leading-relaxed mb-6 sm:mb-10 line-clamp-3">
                {service.description || t('defaultDescription')}
              </p>
            </div>

            <div className="flex items-end justify-between mt-auto pt-6 border-t border-border">
              <div className="space-y-1">
                <p className="text-xs font-medium text-muted-foreground leading-none">{t('price')}</p>
                <p className="font-bold text-foreground text-lg leading-none">
                  {formats.money(service.price)}
                </p>
              </div>
              <div className="space-y-1 text-right">
                <p className="text-xs font-medium text-muted-foreground leading-none">{t('duration')}</p>
                <p className="font-bold text-muted-ink text-sm leading-none">
                  {service.durationMinutes} {t('min')}
                </p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
