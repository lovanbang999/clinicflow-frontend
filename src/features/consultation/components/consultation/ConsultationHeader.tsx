'use client';

import { Button } from '@/components/ui/button';
import { ArrowLeftIcon } from '@phosphor-icons/react';
import { useTranslations } from 'next-intl';
import { useConsultation } from './ConsultationContext';

interface ConsultationHeaderProps {
  onExitRequest: () => void;
}

export function ConsultationHeader({ onExitRequest }: ConsultationHeaderProps) {
  const t = useTranslations('emr.visit');
  const { medicalRecord } = useConsultation();

  const visitStep = medicalRecord?.visitStep || '';
  const isB2Done = ['RESULTS_READY', 'DIAGNOSED', 'PRESCRIBED', 'COMPLETED'].includes(visitStep);

  return (
    <div className="bg-card border-b border-border px-5 py-2.5 flex items-center gap-3 shrink-0 relative z-10 w-full mb-0 h-14">
      <Button
        variant="ghost"
        size="icon"
        onClick={onExitRequest}
        className="w-8 h-8 rounded border border-border text-muted-foreground hover:bg-muted"
        title={t('shared.back')}
      >
        <ArrowLeftIcon size={14} />
      </Button>
      <div className="text-sm font-semibold text-foreground ml-1">
        {t('pageTitle')}
      </div>
      
      <div className="flex-1"></div>
      
      {/* Workflow Step Pills */}
      <div className="flex items-center gap-1">
        <StepPill label={t('workflow.b1')} status="completed" />
        <Separator />
        <StepPill label={t('workflow.b2')} status={isB2Done ? 'completed' : 'current'} />
        
        {!isB2Done ? (
          <>
            <Separator />
            <StepPill label={t('workflow.b3')} status="pending" />
            <Separator />
            <StepPill label={t('workflow.b4b5')} status="pending" />
            <Separator />
            <StepPill label={t('workflow.b7')} status="pending" />
          </>
        ) : (
          <>
            <Separator />
            <StepPill label={t('workflow.b3b6')} status="completed" />
            <Separator />
            <StepPill label={t('workflow.b7_long')} status="current" />
          </>
        )}
      </div>
    </div>
  );
}

function StepPill({ label, status }: { label: string; status: 'completed' | 'current' | 'pending' }) {
  const styles = {
    completed: 'border-done/25 text-done bg-done-soft',
    current: 'border-primary/25 text-primary bg-soft font-medium',
    pending: 'border-border text-muted-foreground bg-surface',
  };

  return (
    <span className={`text-xs px-2.5 py-1 rounded-full border ${styles[status]}`}>
      {label}
    </span>
  );
}

function Separator() {
  return <span className="text-muted-foreground text-xs">›</span>;
}
