'use client';

import { useTranslations } from 'next-intl';
import type { QueueRecord } from '@/features/queue/api/queue';
import { type VisitServiceOrder } from '@/features/medical-records/api/medical-records';
import { differenceInYears } from 'date-fns';
import { CheckCircleIcon, NoteIcon } from '@phosphor-icons/react';
import { ScrollArea } from '@/components/ui/scroll-area';

interface ExaminationLeftPanelProps {
  item: QueueRecord;
  orders: VisitServiceOrder[];
}

export function ExaminationLeftPanel({ item, orders }: ExaminationLeftPanelProps) {
  const t = useTranslations('emr.visit');
  const patient = item.booking.patientProfile;

  if (!patient) return null;

  const age = patient.dateOfBirth
    ? differenceInYears(new Date(), new Date(patient.dateOfBirth))
    : '—';

  const genderStr = patient.gender === 'MALE' ? t('patientBanner.male')
    : patient.gender === 'FEMALE' ? t('patientBanner.female')
      : t('patientBanner.other');

  return (
    <div className="w-[300px] bg-card border-r border-border flex flex-col h-full shrink-0 shadow-float z-10 relative">
      <ScrollArea className="flex-1 min-h-0">
        <div className="pb-8">

        {/* Patient Header */}
        <div className="p-5 border-b border-border flex items-center gap-3 bg-surface">
          <div className="w-[42px] h-[42px] rounded-full bg-soft text-primary flex items-center justify-center font-bold text-[16px] shadow-sm shrink-0 border border-primary/25">
            {patient.fullName.charAt(0)}
          </div>
          <div>
            <h2 className="text-sm font-bold text-foreground leading-tight">
              {patient.fullName}
            </h2>
            <div className="text-xs text-muted-foreground mt-0.5 font-medium flex items-center gap-1.5">
              <span>{genderStr}</span>
              <span className="w-1 h-1 rounded-full bg-fill-strong inline-block"></span>
              <span>{age} {t('patientInfo.yearsOld')}</span>
            </div>
          </div>
        </div>

        {/* Profile Info */}
        <div className="p-5 border-b border-border">
          <div className="text-xs font-medium text-muted-foreground mb-3">
            {t('leftPanel.profile')}
          </div>
          <div className="flex flex-col gap-2">
            <div className="flex justify-between items-start">
              <span className="text-muted-foreground text-xs">{t('leftPanel.patientCode')}</span>
              <span className="text-foreground text-xs font-medium text-right bg-muted px-1.5 py-0.5 rounded border border-border">{patient.patientCode || '—'}</span>
            </div>
            <div className="flex justify-between items-start">
              <span className="text-muted-foreground text-xs">{t('leftPanel.phoneNumber')}</span>
              <span className="text-foreground text-xs font-medium text-right">{patient.phone || '—'}</span>
            </div>
            <div className="flex flex-col gap-1 mt-2 pt-2 border-t border-dashed border-border">
              <span className="text-muted-foreground text-xs font-medium">{t('leftPanel.reasonForVisit')}</span>
              <span className="text-primary text-xs font-bold bg-soft p-2 rounded-lg border border-primary/25 mt-1">
                {item.booking.medicalRecord?.chiefComplaint || t('leftPanel.noNote')}
              </span>
            </div>
            {item.booking.patientNotes && (
              <div className="flex flex-col gap-1 mt-2">
                <span className="text-muted-foreground text-xs font-medium">{t('leftPanel.originalReason')}</span>
                <span className="text-muted-ink text-xs font-medium italic">
                  &quot;{item.booking.patientNotes}&quot;
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Orders Context from Consultation */}
        <div className="p-5">
          <div className="text-xs font-medium text-muted-foreground mb-3">
            {t('leftPanel.specialistOrders')}
          </div>

          {orders.length > 0 ? (
            <div className="flex flex-col gap-3">
              {orders.map(order => (
                <div key={order.id} className="bg-soft border border-primary/25 rounded-lg p-3">
                  <div className="text-xs font-bold text-primary mb-1">{order.service.name}</div>
                  <div className="flex items-start gap-1.5 mt-2">
                    <NoteIcon size={14} className="text-primary mt-0.5 shrink-0" />
                    <div className="text-xs text-primary leading-relaxed italic">
                      {t('leftPanel.resultRequirement')}
                    </div>
                  </div>
                  <div className="mt-3 flex items-center justify-between">
                    <span className="text-xs font-medium text-muted-foreground">{t('leftPanel.status')}</span>
                    <span className="text-xs bg-done-soft text-done px-2 py-0.5 rounded-full flex items-center gap-1 font-semibold border border-done/25">
                      <CheckCircleIcon size={12} weight="fill" /> {t('leftPanel.paidBadge')}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-xs text-muted-foreground italic bg-surface p-3 rounded-lg border border-border text-center">
              {t('leftPanel.emptyOrders')}
            </div>
          )}
        </div>
        </div>
      </ScrollArea>
    </div>
  );
}
