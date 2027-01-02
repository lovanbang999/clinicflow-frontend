'use client';

import { useTranslations } from 'next-intl';
import { Badge } from '@/components/core/Badge';
import type { Incident, IncidentLevel } from '../api/safety';
import { harmOf } from '../utils';

const HARM_TONES = {
  none: 'secondary',
  light: 'secondary',
  medium: 'warn',
  severe: 'destructive',
} as const;

export function LevelBadge({ level }: { level: IncidentLevel }) {
  const t = useTranslations('safety.incidents.group');
  const harm = harmOf(level);
  return <Badge variant={HARM_TONES[harm]}>{`${level}, ${t(harm)}`}</Badge>;
}

/** Where the clinical lead is with a report. */
export function IncidentState({ incident }: { incident: Incident }) {
  const t = useTranslations('safety.incidents');
  if (incident.status === 'CLOSED') return <Badge variant="done">{t('done')}</Badge>;
  if (incident.isSevere && !incident.calledAt)
    return <Badge variant="destructive">{t('callFirst')}</Badge>;
  return incident.seenAt ? (
    <Badge variant="live">{t('looking')}</Badge>
  ) : (
    <Badge variant="warn">{t('fresh')}</Badge>
  );
}
