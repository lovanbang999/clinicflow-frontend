'use client';

import { useBookingStore, BookingType } from '@/features/booking/store/bookingStore';
import { useTranslations } from 'next-intl';
import { cn } from '@/lib/utils';
import { CheckIcon, ClipboardTextIcon, StethoscopeIcon } from '@phosphor-icons/react';

export function FlowSelection() {
  const { bookingType, setBookingType } = useBookingStore();
  const t = useTranslations('booking.selection');

  const options: { type: BookingType; icon: React.ElementType; color: string }[] = [
    {
      type: 'CONSULTATION',
      icon: StethoscopeIcon,
      color: 'blue',
    },
    {
      type: 'SPECIALIST',
      icon: ClipboardTextIcon,
      color: 'indigo',
    },
  ];

  return (
    <div className="max-w-4xl mx-auto">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
        {options.map((option) => {
          const Icon = option.icon;
          const isSelected = bookingType === option.type;
          const key = option.type.toLowerCase() as Lowercase<BookingType>;
          
          return (
            <div
              key={option.type}
              onClick={() => {
                setBookingType(option.type);
                // Optionally auto-advance
                // nextStep(); 
              }}
              className={cn(
                "group relative p-6 sm:p-10 transition-all duration-500 rounded-2xl border-2 bg-card flex flex-col cursor-pointer overflow-hidden",
                isSelected
                  ? "border-primary shadow-2xl -translate-y-2"
                  : "border-border hover:border-primary/25 hover:shadow-xl "
              )}
            >
              {/* Selected Badge */}
              {isSelected && (
                <div className="absolute top-6 right-6 w-8 h-8 bg-primary rounded-full flex items-center justify-center animate-in zoom-in-50 duration-300 z-20 shadow-lg">
                  <CheckIcon className="w-5 h-5 text-primary-foreground stroke-[3]" />
                </div>
              )}

              {/* Icon Container */}
              <div className={cn(
                "w-16 h-16 sm:w-20 sm:h-20 rounded-2xl flex items-center justify-center mb-8 transition-all duration-500  group-hover:rotate-3",
                isSelected 
                  ? "bg-primary text-primary-foreground shadow-xl " 
                  : "bg-surface text-muted-foreground group-hover:bg-soft group-hover:text-primary"
              )}>
                <Icon className="w-8 h-8 sm:w-10 sm:h-10" strokeWidth={2} />
              </div>

              {/* Text Content */}
              <div className="space-y-3">
                <h3 className={cn(
                  "text-xl sm:text-2xl font-bold tracking-tight transition-colors",
                  isSelected ? "text-foreground " : "text-muted-ink group-hover:text-foreground "
                )}>
                  {t(`${key}.title`)}
                </h3>
                <p className="text-primary font-bold text-sm uppercase tracking-widest opacity-80">
                  {t(`${key}.subtitle`)}
                </p>
                <p className="text-muted-foreground text-sm sm:text-base leading-relaxed pt-2">
                  {t(`${key}.description`)}
                </p>
              </div>

              {/* Decorative background element */}
              <div className={cn(
                "absolute -bottom-10 -right-10 w-32 h-32 rounded-full opacity-[0.03] transition-all duration-700  group-hover:opacity-[0.06]",
                isSelected ? "bg-primary opacity-[0.08]" : "bg-avatar"
              )}></div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
