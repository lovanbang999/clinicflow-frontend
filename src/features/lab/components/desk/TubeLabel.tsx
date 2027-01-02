'use client';

import { useRef } from 'react';
import { useTranslations } from 'next-intl';
import { FormDialog } from '@/components/core/FormDialog';
import { useFormat } from '@/hooks/useFormat';
import { printElement } from '@/lib/utils/print-html';
import type { WorkOrder } from '@/types';

/** 50 x 30 mm. Two things that name the patient, as the safety rules ask. */
export function TubeLabelDialog({
  order,
  code,
  onClose,
}: {
  order: WorkOrder;
  code: string;
  onClose: () => void;
}) {
  const t = useTranslations('labDesk.labelDialog');
  const tDesk = useTranslations('labDesk');
  const tGender = useTranslations('domain.gender');
  const format = useFormat();
  const label = useRef<HTMLDivElement>(null);
  const { patientProfile: patient } = order.visit;

  return (
    <FormDialog
      isOpen
      onOpenChange={(isOpen) => !isOpen && onClose()}
      title={t('title')}
      description={t('hint')}
      submitLabel={tDesk('label')}
      onSubmit={() => label.current && printElement(label.current, '50mm 30mm')}
    >
      <div
        ref={label}
        data-theme="paper"
        className="tube-label justify-self-center rounded-md border border-border bg-card text-foreground"
      >
        <strong className="font-mono">{code}</strong>
        <b>{patient.fullName}</b>
        <span>
          {[
            patient.dateOfBirth && format.date(patient.dateOfBirth),
            patient.gender && tGender(patient.gender),
          ]
            .filter(Boolean)
            .join(', ')}
        </span>
        <span>{patient.patientCode}</span>
        <span>{order.serviceName}</span>
        <span>{format.dateTime(order.sampledAt ?? new Date())}</span>
      </div>
    </FormDialog>
  );
}
