'use client';

import { useState, useMemo } from 'react';
import { useTranslations } from 'next-intl';
import { MagnifyingGlassIcon } from '@phosphor-icons/react';
import { ServiceCard } from './ServiceCard';
import { ServiceCardSkeleton } from './ServiceCardSkeleton';
import { useServices } from '@/features/services/hooks/useServices';

export function ServicesPageContent() {
  const t = useTranslations('services');
  const [searchQuery, setSearchQuery] = useState('');

  // Fetch services from API
  const { services, isLoading } = useServices({ isActive: true });

  // Filter and sort services based on search (DOCTOR performerType first)
  const filteredServices = useMemo(() => {
    let result = services;

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = services.filter(
        (service) =>
          service.name.toLowerCase().includes(query) ||
          service.description?.toLowerCase().includes(query),
      );
    }

    return [...result].sort((a, b) => {
      const aIsDoctor = a.performerType === 'DOCTOR';
      const bIsDoctor = b.performerType === 'DOCTOR';

      if (aIsDoctor && !bIsDoctor) return -1;
      if (!aIsDoctor && bIsDoctor) return 1;
      return 0;
    });
  }, [services, searchQuery]);

  return (
    <main className="flex-grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 w-full">
      <div className="text-center mb-16">
        <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-5 tracking-tight">
          {t('page.title')}
        </h1>
        <p className="text-muted-foreground text-lg max-w-2xl mx-auto leading-relaxed">
          {t('page.subtitle')}
        </p>
      </div>
      <div className="max-w-2xl mx-auto mb-20">
        <div className="relative group">
          <div className="absolute inset-y-0 left-0 pl-6 flex items-center pointer-events-none">
            <MagnifyingGlassIcon size={22} aria-hidden className="text-muted-foreground" />
          </div>
          <input
            className="block w-full pl-16 pr-8 py-5 bg-card border-none rounded-2xl shadow-2xl ring-1 ring-border focus:ring-2 focus:ring-primary outline-none transition-all text-lg placeholder-muted-foreground"
            placeholder={t('page.searchPlaceholder')}
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {/* Loading Skeletons */}
      {isLoading && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 w-full">
          {Array.from({ length: 6 }).map((_, index) => (
            <ServiceCardSkeleton key={index} />
          ))}
        </div>
      )}

      {/* Services Grid */}
      {!isLoading && filteredServices.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 w-full">
          {filteredServices.map((service) => (
            <ServiceCard key={service.id} service={service} />
          ))}
        </div>
      )}

      {/* Empty State */}
      {!isLoading && filteredServices.length === 0 && (
        <div className="py-12 text-center w-full">
          <p className="text-lg text-muted-foreground">{t('page.empty')}</p>
        </div>
      )}
    </main>
  );
}
