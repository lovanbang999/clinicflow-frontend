'use client';

import { useTranslations } from 'next-intl';
import { DotsThreeIcon } from '@phosphor-icons/react';
import { Button } from '@/components/core/Button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Icon } from '@/components/core/Icon';

interface RowActionsProps {
  name: string;
  isActive: boolean;
  onPrice: () => void;
  onEdit: () => void;
  onStop: () => void;
  onResume: () => void;
}

export function RowActions({ name, isActive, onPrice, onEdit, onStop, onResume }: RowActionsProps) {
  const t = useTranslations('catalog.actions');
  return (
    <div className="inline-flex items-center gap-2">
      {isActive ? (
        <Button
          size="sm"
          variant="secondary"
          aria-label={`${t('price')}: ${name}`}
          onClick={onPrice}
        >
          {t('price')}
        </Button>
      ) : (
        <Button
          size="sm"
          variant="secondary"
          aria-label={`${t('resume')}: ${name}`}
          onClick={onResume}
        >
          {t('resume')}
        </Button>
      )}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button size="icon-sm" variant="ghost" aria-label={t('more', { name })}>
            <Icon icon={DotsThreeIcon} />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onSelect={onEdit}>{t('edit')}</DropdownMenuItem>
          {isActive && (
            <DropdownMenuItem variant="destructive" onSelect={onStop}>
              {t('stop')}
            </DropdownMenuItem>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
