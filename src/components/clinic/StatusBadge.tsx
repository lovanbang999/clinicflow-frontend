'use client';

import { useTranslations } from 'next-intl';
import { Badge } from '@/components/core/Badge';
import { Icon } from '@/components/core/Icon';
import { STATUS, type StatusKind, type StatusLook, type StatusTexts } from './status';

type StatusBadgeProps<K extends StatusKind> = {
  kind: K;
  status: keyof StatusTexts[K];
  className?: string;
};

export function StatusBadge<K extends StatusKind>({
  kind,
  status,
  className,
}: StatusBadgeProps<K>) {
  const t = useTranslations('domain.status');
  const looks = STATUS[kind] as Record<string, StatusLook | undefined>;
  const name = String(status);
  const look = looks[name];
  // A newer backend may send a status this version does not know
  if (!look)
    return (
      <Badge variant="secondary" className={className}>
        {name}
      </Badge>
    );

  return (
    <Badge variant={look.tone} className={className}>
      <Icon icon={look.icon} active size={15} />
      {t(`${kind}.${name}` as Parameters<typeof t>[0])}
    </Badge>
  );
}
