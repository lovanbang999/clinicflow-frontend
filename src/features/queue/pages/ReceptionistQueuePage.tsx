'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { QueueBoard } from '@/features/queue/components/QueueBoard';
import { DoctorQueueSelector } from '@/features/queue/components/DoctorQueueSelector';
import { UsersThreeIcon } from '@phosphor-icons/react';

export default function ReceptionistQueuePage() {
  const t = useTranslations('receptionistQueue.queueManagement');
  const [selectedDoctorId, setSelectedDoctorId] = useState<string | undefined>();
  const [selectedDoctorName, setSelectedDoctorName] = useState<string | undefined>();

  const handleDoctorSelect = (doctorId: string, doctorName: string) => {
    setSelectedDoctorId(doctorId);
    setSelectedDoctorName(doctorName);
  };

  return (
    <div className="h-full flex flex-col overflow-hidden">

      {/* Page header */}
      <div className="px-6 pt-5 pb-4 shrink-0 flex items-center justify-between border-b border-border bg-card">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-soft flex items-center justify-center">
            <UsersThreeIcon size={20} weight="fill" className="text-primary" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-foreground leading-tight">{t('title')}</h1>
            <p className="text-xs text-muted-foreground font-medium">{t('overview')}</p>
          </div>
        </div>

        {selectedDoctorId && (
          <div className="flex items-center gap-2 bg-soft border border-primary/25 rounded-xl px-3 py-1.5 animate-in fade-in duration-200">
            <div className="w-2 h-2 rounded-full bg-done animate-pulse" />
            <span className="text-xs font-bold text-primary max-w-48 truncate">
              {selectedDoctorName}
            </span>
          </div>
        )}
      </div>

      {/* Body: sidebar + board */}
      <div className="flex flex-1 flex-col overflow-y-auto md:flex-row md:overflow-hidden">

        {/* LEFT: Doctor Sidebar — wider for readability */}
        <div className="flex max-h-[45vh] shrink-0 flex-col border-b md:max-h-none md:w-80 md:border-b-0 md:border-r border-border bg-surface/40">
          {/* Sidebar label */}
          <div className="px-4 py-3 border-b border-border">
            <p className="text-xs font-medium text-muted-foreground">
              {t('chooseDoctor')}
            </p>
          </div>

          <div className="flex-1 overflow-hidden p-3">
            <DoctorQueueSelector
              onSelect={handleDoctorSelect}
              selectedDoctorId={selectedDoctorId}
            />
          </div>
        </div>

        {/* RIGHT: Queue Board */}
        <div className="flex-1 p-4 md:overflow-y-auto md:p-6">
          <QueueBoard
            doctorId={selectedDoctorId}
            doctorName={selectedDoctorName}
            isDoctorView={false}
          />
        </div>

      </div>
    </div>
  );
}
