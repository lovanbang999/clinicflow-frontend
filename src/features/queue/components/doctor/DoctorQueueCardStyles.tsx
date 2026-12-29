import type { ReactNode } from 'react';
import { ClipboardTextIcon, QueueIcon, ArrowRightIcon } from '@phosphor-icons/react';

export interface TaskStyle {
  accent: string;
  labelBg: string;
  avatarBg: string;
  dotBg: string;
  btnBg: string;
  icon: ReactNode;
}

export function getTaskStyles(type: 'CONSULTATION' | 'EXAMINATION' | 'RESULTS_READY'): TaskStyle {
  const styles = {
    CONSULTATION: {
      accent: 'var(--primary)',
      labelBg: 'bg-soft text-primary border-primary/25',
      avatarBg: 'bg-soft text-primary border-primary/25',
      dotBg: 'bg-warn',
      btnBg: 'bg-primary text-primary-foreground hover:bg-primary/90',
      icon: <ClipboardTextIcon size={12} />,
    },
    EXAMINATION: {
      accent: 'var(--lab)',
      labelBg: 'bg-lab-soft text-lab border-border',
      avatarBg: 'bg-lab-soft text-lab border-border',
      dotBg: 'bg-lab',
      btnBg: 'bg-lab text-card hover:bg-lab/90',
      icon: <QueueIcon size={12} />,
    },
    RESULTS_READY: {
      accent: 'var(--done)',
      labelBg: 'bg-done-soft text-primary border-done/25',
      avatarBg: 'bg-done-soft text-primary border-done/25',
      dotBg: 'bg-done',
      btnBg: 'bg-done text-card hover:bg-done/90',
      icon: <ArrowRightIcon size={12} />,
    },
  };
  return styles[type];
}
