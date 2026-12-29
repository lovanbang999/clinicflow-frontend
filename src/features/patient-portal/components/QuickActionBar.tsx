'use client';

import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { CalendarPlusIcon, FilesIcon, PillIcon, ReceiptIcon, RobotIcon } from '@phosphor-icons/react';

export function QuickActionBar() {
  const t = useTranslations('patientOverview.quickActions');

  const actions = [
    {
      label: t('book'),
      href: '/patient/book',
      icon: <CalendarPlusIcon weight="fill" className="text-2xl mb-1" />,
      color: 'bg-soft text-primary ',
    },
    {
      label: t('records'),
      href: '/patient/medical-records',
      icon: <FilesIcon weight="fill" className="text-2xl mb-1" />,
      color: 'bg-lab-soft text-lab ',
    },
    {
      label: t('prescriptions'),
      href: '/patient/prescriptions',
      icon: <PillIcon weight="fill" className="text-2xl mb-1" />,
      color: 'bg-done-soft text-done ',
    },
    {
      label: t('billing'),
      href: '/patient/invoices',
      icon: <ReceiptIcon weight="fill" className="text-2xl mb-1" />,
      color: 'bg-warn-soft text-warn ',
    },
    {
      label: t('chat'),
      href: '/patient/chat',
      icon: <RobotIcon className="w-6 h-6 mb-1" />,
      color: 'bg-destructive-soft text-destructive ',
    },
  ];

  return (
    <section className="grid grid-cols-3 sm:grid-cols-5 gap-3 sm:gap-4 md:hidden">
      {actions.map((action, idx) => (
        <Link
          key={idx}
          href={action.href}
          className="flex flex-col items-center justify-center p-4 rounded-2xl bg-card border border-border shadow-sm transition-all active:scale-95 cursor-pointer group"
        >
          <div className={`w-12 h-12 rounded-full flex items-center justify-center mb-3 transition-colors ${action.color} group-hover:bg-soft `}>
            {action.icon}
          </div>
          <span className="text-xs sm:text-xs font-bold text-muted-ink text-center leading-tight">
            {action.label}
          </span>
        </Link>
      ))}
    </section>
  );
}
