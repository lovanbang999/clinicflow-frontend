import type { Locale } from 'next-intl';
import { useTranslations } from 'next-intl';
import { ArrowRightIcon } from '@phosphor-icons/react';
import { BookingStatus } from '@/types';
import type { TaskStyle } from './DoctorQueueCardStyles';
import { PrintButton } from '@/components/clinic/PrintButton';

interface CardActionsProps {
  status: BookingStatus;
  taskType: 'CONSULTATION' | 'EXAMINATION' | 'RESULTS_READY';
  onCall: () => void;
  onEnterExam: () => void;
  onPrint?: (language: Locale) => void;
  isCallDisabled?: boolean;
  style: TaskStyle;
}

export function CardActions({
  status,
  taskType,
  onCall,
  onEnterExam,
  onPrint,
  isCallDisabled,
  style,
}: CardActionsProps) {
  const t = useTranslations('doctorWorkspace.queueView');

  if (status === BookingStatus.IN_PROGRESS || status === BookingStatus.AWAITING_RESULTS) {
    return (
      <button
        onClick={onEnterExam}
        className={`h-11 px-6 rounded-xl font-bold transition-all flex items-center gap-2 group/btn cursor-pointer shadow-lg ${style.btnBg}`}
      >
        {taskType === 'RESULTS_READY' ? t('actions.readResults') : t('actions.enterExam')}
        <ArrowRightIcon size={16} className="transition-transform group-hover/btn:translate-x-1" />
      </button>
    );
  }

  if (status === BookingStatus.CHECKED_IN) {
    return (
      <button
        disabled={isCallDisabled}
        onClick={onCall}
        className={`h-11 px-6 rounded-xl font-bold transition-all flex items-center gap-2 group/btn cursor-pointer shadow-md ${
          isCallDisabled
            ? 'bg-muted text-muted-foreground border border-border cursor-not-allowed shadow-none'
            : style.btnBg
        }`}
      >
        {taskType === 'EXAMINATION' ? t('actions.startExamination') : t('actions.startConsultation')}
        <ArrowRightIcon
          size={16}
          className={`transition-transform ${!isCallDisabled ? 'group-hover/btn:translate-x-1' : ''}`}
        />
      </button>
    );
  }

  if (status === BookingStatus.COMPLETED) {
    return (
      <PrintButton onPrint={(language) => onPrint?.(language)} label={t('actions.printResult')} />
    );
  }

  return null;
}
