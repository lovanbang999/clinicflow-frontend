'use client';

import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib/utils';
import { getServiceIcon, isPicture, SERVICE_ICONS } from '@/lib/utils/service-icons';

interface IconPickerProps {
  value?: string;
  onChange: (value: string) => void;
}

export function IconPicker({ value, onChange }: IconPickerProps) {
  const t = useTranslations('adminServices.iconPicker');
  const hasIcon = Boolean(value) && !isPicture(value);

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="secondary" className="w-full justify-start rounded-md font-normal">
          {hasIcon && <Icon icon={getServiceIcon({ iconUrl: value })} />}
          {hasIcon ? t('change') : t('choose')}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-[300px] p-2">
        <div role="group" aria-label={t('choose')} className="grid max-h-72 grid-cols-6 gap-1 overflow-y-auto">
          {Object.entries(SERVICE_ICONS).map(([name, glyph]) => {
            const isChosen = name === value;
            return (
              <Button
                key={name}
                variant="ghost"
                size="icon"
                aria-label={name}
                aria-pressed={isChosen}
                onClick={() => onChange(name)}
                className={cn(isChosen && 'bg-soft text-primary hover:bg-soft hover:text-primary')}
              >
                <Icon icon={glyph} active={isChosen} />
              </Button>
            );
          })}
        </div>
      </PopoverContent>
    </Popover>
  );
}
