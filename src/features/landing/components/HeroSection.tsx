'use client';

import { useState } from 'react';
import { Link } from '@/i18n/navigation';
import { useTranslations } from 'next-intl';
import Image from 'next/image';
import {
  SealCheckIcon,
  ArrowRightIcon,
  PhoneIcon,
  CheckCircleIcon,
  StarIcon,
  UserIcon,
  CalendarBlankIcon,
  StethoscopeIcon,
} from '@phosphor-icons/react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { format } from 'date-fns';
import { useRouter } from '@/i18n/navigation';
import { useServices } from '@/features/services/hooks/useServices';
import { useDoctors } from '@/features/doctors/hooks/useDoctors';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useCalendarFormat } from '@/hooks/useFormat';

export function Hero() {
  const tTerm = useTranslations('ui.terms');
  const formats = useCalendarFormat();
  const t = useTranslations('landing');
  const router = useRouter();
  const { services } = useServices({ isActive: true });
  const { doctors, isLoading: isLoadingDoctors } = useDoctors({ limit: 100 });

  const [selectedServiceId, setSelectedServiceId] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [date, setDate] = useState<Date | undefined>(undefined);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (selectedServiceId && selectedServiceId !== 'all') {
      params.append('serviceId', selectedServiceId);
    }
    if (searchQuery.trim()) {
      params.append('query', searchQuery.trim());
    }
    if (date) {
      params.append('date', format(date, 'yyyy-MM-dd'));
    }
    const queryString = params.toString();
    router.push(`/doctors${queryString ? `?${queryString}` : ''}`);
  };

  return (
    <header className="relative pt-12 pb-32 overflow-hidden bg-soft">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full pointer-events-none overflow-hidden -z-10">
      </div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div className="text-left relative z-10">
            <div className="inline-flex items-center px-4 py-2 rounded-full bg-soft border border-primary/25 text-primary text-sm font-bold tracking-wide mb-8">
              <SealCheckIcon weight="fill" className="text-base mr-2" />
              {t('hero.badge')}
            </div>
            <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold tracking-tight text-foreground mb-6 leading-[1.1]">
              {t('hero.titleLine1')} <br /><span className="text-primary">{t('hero.titleLine2')}</span>
            </h1>
            <p className="max-w-xl text-lg text-muted-ink mb-10 font-medium leading-relaxed">
              {t('hero.description')}
            </p>
            <div className="flex flex-col sm:flex-row gap-4 mb-12">
              <Link
                href="/patient/book"
                className="w-full sm:w-auto bg-primary hover:bg-primary/90 text-primary-foreground px-8 py-4 rounded-xl font-bold transition-all shadow-lg flex items-center justify-center gap-2"
              >
                {t('hero.cta')} <ArrowRightIcon className="text-sm" />
              </Link>
              <a
                href="tel:+84912345678"
                className="w-full sm:w-auto bg-card hover:bg-surface text-muted-ink border border-border px-8 py-4 rounded-xl font-bold transition-all flex items-center justify-center gap-2"
              >
                <PhoneIcon weight="fill" className="text-primary" /> {t('hero.phone')}
              </a>
            </div>
            <div className="flex items-center gap-8 pt-8 border-t border-border">
              {isLoadingDoctors ? (
                <div className="flex items-center gap-4 animate-pulse">
                  <div className="flex -space-x-3">
                    <div className="w-10 h-10 rounded-full bg-muted border-2 border-card" />
                    <div className="w-10 h-10 rounded-full bg-muted border-2 border-card" />
                    <div className="w-10 h-10 rounded-full bg-muted border-2 border-card" />
                  </div>
                  <div className="space-y-1">
                    <div className="h-4 bg-muted rounded w-20" />
                    <div className="h-3 bg-muted rounded w-32" />
                  </div>
                </div>
              ) : doctors && doctors.length > 0 ? (
                <>
                  <div className="flex -space-x-3">
                    {doctors.slice(0, 3).map((doc) => (
                      <Image
                        key={doc.id}
                        alt={doc.fullName}
                        className="w-10 h-10 rounded-full border-2 border-card object-cover"
                        src={doc.avatar || '/images/avatar-seed/admin-quan-tri-vien-he-thong.webp'}
                        width={40}
                        height={40}
                      />
                    ))}
                    {doctors.length > 3 && (
                      <div className="w-10 h-10 rounded-full border-2 border-card bg-muted flex items-center justify-center text-xs font-bold text-muted-ink">
                        +{doctors.length - 3}
                      </div>
                    )}
                  </div>
                  <div className="text-sm font-medium text-muted-foreground">
                    <span className="block text-foreground font-bold text-base">
                      {t('hero.doctorCount', { count: doctors.length })}
                    </span>
                    {t('hero.doctorSubtext')}
                  </div>
                </>
              ) : (
                <>
                  <div className="flex -space-x-3">
                    <div className="w-10 h-10 rounded-full border-2 border-card bg-muted flex items-center justify-center text-xs font-bold text-muted-ink">0</div>
                  </div>
                  <div className="text-sm font-medium text-muted-foreground">
                    <span className="block text-foreground font-bold text-base">
                      {t('hero.doctorCount', { count: 0 })}
                    </span>
                    {t('hero.doctorSubtext')}
                  </div>
                </>
              )}
            </div>
          </div>
          <div className="relative lg:h-[600px] w-full hidden lg:block">
            <div className="absolute inset-0 bg-soft rounded-2xl rotate-3 opacity-50"></div>
            <Image
              alt={tTerm('clinicPhoto')}
              className="object-cover rounded-2xl shadow-2xl"
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuBrqM_6q5JszHsm8kXrp574S2H4vifrthy6Uhdw48Jf-mNalGjkNBph39TA9AK-jYupO2fpX2OFA4VePFR0jMGmtkkoL2S7vVOG02djl887hx1DEfRUt6Rilxz93_BEbtPTJgd32S1XjaT30dfW93gfB_dKhDqXvj2EiiRth6VjZd3SOcXwx7DErvn1Ta6pcsRmaP5gDadZJx0sEkJfHucOh66MtAKo0WvJPXFGQLM35jobxa2FmuYvDuyIdfhvUtpS8SFAmnfcWVM"
              fill
              priority
            />
            <div className="absolute inset-0 bg-soft rounded-2xl pointer-events-none"></div>
            <div className="absolute top-10 -left-10 bg-card p-4 rounded-2xl shadow-xl flex items-center gap-3 animate-bounce" style={{ animationDuration: "3s" }}>
              <div className="w-10 h-10 bg-done-soft rounded-full flex items-center justify-center text-done">
                <CheckCircleIcon weight="fill" className="text-xl" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground font-medium">{t('hero.statusLabel')}</p>
                <p className="text-sm font-bold text-foreground">{t('hero.statusValue')}</p>
              </div>
            </div>
            <div className="absolute bottom-20 -right-6 bg-card p-5 rounded-2xl shadow-xl max-w-[200px]">
              <div className="flex items-center gap-2 mb-2">
                <StarIcon weight="fill" className="text-warn text-sm" />
                <span className="text-sm font-bold text-foreground">{t('hero.rating')}</span>
              </div>
              <p className="text-xs text-muted-foreground">{t('hero.ratingQuote')}</p>
            </div>
          </div>
        </div>

        {/* Search Feature */}
        <div className="max-w-4xl mx-auto mt-16 relative">
          <div className="relative bg-card p-2 rounded-2xl shadow-lg border border-border">
            <form onSubmit={handleSearch} className="flex flex-col md:flex-row items-center gap-0 divide-y md:divide-y-0 md:divide-x divide-border">
              <div className="flex-1 w-full relative group">
                <StethoscopeIcon weight="fill" className="absolute left-4 top-1/2 -translate-y-1/2 text-primary text-xl z-10 pointer-events-none" />
                <Select value={selectedServiceId} onValueChange={setSelectedServiceId}>
                  <SelectTrigger className="w-full pl-12 pr-4 py-4 rounded-xl bg-transparent border-0 focus:ring-0 focus:ring-offset-0 outline-none text-foreground placeholder-muted-foreground shadow-none h-auto cursor-pointer">
                    <SelectValue placeholder={t('servicesPage.searchPlaceholder')} />
                  </SelectTrigger>
                  <SelectContent position='popper' align='end' className="bg-card border border-border rounded-2xl shadow-lg z-[100] max-h-[300px] overflow-y-auto">
                    <SelectItem value="all" className="cursor-pointer font-bold text-primary">{t('servicesPage.searchPlaceholder')}</SelectItem>
                    {services.map((service) => (
                      <SelectItem key={service.id} value={service.id} className="cursor-pointer">
                        {service.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex-1 w-full relative group">
                <UserIcon weight="fill" className="absolute left-4 top-1/2 -translate-y-1/2 text-primary text-xl pointer-events-none" />
                <input
                  aria-label={t('hero.searchPlaceholder')}
                  className="w-full pl-12 pr-4 py-4 rounded-xl bg-transparent border-0 focus:ring-0 outline-none text-foreground placeholder-muted-foreground"
                  placeholder={t('hero.searchPlaceholder')}
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <div className="flex-1 w-full relative group">
                <Popover>
                  <PopoverTrigger asChild>
                    <button
                      type="button"
                      className="w-full text-left pl-12 pr-4 py-4 rounded-xl bg-transparent border-0 focus:ring-0 outline-none text-foreground placeholder-muted-foreground flex items-center cursor-pointer select-none"
                    >
                      <CalendarBlankIcon weight="fill" className="absolute left-4 top-1/2 -translate-y-1/2 text-primary text-xl pointer-events-none" />
                      {date ? (
                        <span className="text-foreground font-medium">
                          {formats.date(date)}
                        </span>
                      ) : (
                        <span className="text-muted-foreground font-medium">{t('hero.datePlaceholder')}</span>
                      )}
                    </button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0 border border-border shadow-lg bg-card z-[100]" align="start">
                    <Calendar
                      mode="single"
                      selected={date}
                      onSelect={setDate}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>
              <div className="p-2 w-full md:w-auto">
                <button
                  type="submit"
                  className="block w-full md:w-auto bg-primary hover:bg-primary/90 text-primary-foreground px-8 py-3 rounded-xl font-bold transition-all shadow-xl text-center cursor-pointer whitespace-nowrap"
                >
                  {t('hero.searchBtn')}
                </button>
              </div>
            </form>
          </div>
        </div>

        <div className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-8 max-w-5xl mx-auto border-t border-border pt-12">
          <div className="text-center">
            <div className="text-3xl font-bold text-foreground mb-1">{t('hero.stat1Num')}</div>
            <div className="text-sm text-muted-foreground font-medium">{t('hero.stat1')}</div>
          </div>
          <div className="text-center border-l border-border">
            <div className="text-3xl font-bold text-foreground mb-1">{t('hero.stat2Num')}</div>
            <div className="text-sm text-muted-foreground font-medium">{t('hero.stat2')}</div>
          </div>
          <div className="text-center border-l border-border">
            <div className="text-3xl font-bold text-foreground mb-1">{t('hero.stat3Num')}</div>
            <div className="text-sm text-muted-foreground font-medium">{t('hero.stat3')}</div>
          </div>
          <div className="text-center border-l border-border">
            <div className="text-3xl font-bold text-foreground mb-1">{t('hero.stat4Num')}</div>
            <div className="text-sm text-muted-foreground font-medium">{t('hero.stat4')}</div>
          </div>
        </div>
      </div>
    </header>
  );
}
