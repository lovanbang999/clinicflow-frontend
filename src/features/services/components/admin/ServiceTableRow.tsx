'use client';

import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { ArrowCounterClockwiseIcon, PencilSimpleIcon, TrashIcon } from '@phosphor-icons/react';
import { cn } from '@/lib/utils';
import { type Service, iconColor } from './types';
import { ServiceIcon } from '@/components/shared/ServiceIcon';
import { isPicture } from '@/lib/utils/service-icons';
import { useFormat } from '@/hooks/useFormat';

type Props = {
  service: Service;
  index: number;
  onEdit: (service: Service) => void;
  onDelete: (service: Service) => void;
  onRestore: (service: Service) => void;
};

export function ServiceTableRow({ service, index, onEdit, onDelete, onRestore }: Props) {
  const formats = useFormat();
  const t = useTranslations('adminServices.table');

  return (
    <tr className="group hover:bg-surface transition-colors">
      {/* Service name + desc */}
      <td className="px-6 py-4">
        <div className="flex items-center gap-3">
          <div className={cn('size-10 rounded-full flex items-center justify-center shrink-0 shadow-sm border font-medium text-xs', iconColor(index))}>
            {isPicture(service.iconUrl) ? (
              <Image src={service.iconUrl} alt="" width={40} height={40} className="rounded-full object-cover" />
            ) : (
              <ServiceIcon service={service} size={20} weight="fill" />
            )}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <p className="text-sm font-bold text-foreground">{service.name}</p>
              {service.category && (
                <span className="px-1.5 py-0.5 rounded-md bg-muted text-xs font-medium text-muted-foreground">
                  {service.category.name}
                </span>
              )}
            </div>
            {service.description && (
              <p className="text-xs text-muted-foreground font-medium truncate max-w-[200px]">
                {service.description}
              </p>
            )}
          </div>
        </div>
      </td>

      {/* Price */}
      <td className="px-6 py-4 text-sm font-bold text-foreground whitespace-nowrap">
        {formats.money(service.price)}
      </td>

      {/* Duration */}
      <td className="px-6 py-4 text-sm font-medium text-muted-foreground whitespace-nowrap">
        {t('durationMins', { count: service.durationMinutes })}
      </td>

      {/* Max slots */}
      <td className="px-6 py-4 text-sm font-medium text-muted-foreground whitespace-nowrap">
        {service.maxSlotsPerHour}
      </td>

      {/* Status */}
      <td className="px-6 py-4 whitespace-nowrap">
        <span
          className={cn(
            'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold border',
            service.isActive
              ? 'bg-done-soft text-done border-done/25'
              : 'bg-muted text-muted-ink border-border',
          )}
        >
          <span className={cn('size-1.5 rounded-full', service.isActive ? 'bg-done' : 'bg-avatar')} />
          {service.isActive ? t('statusActive') : t('statusInactive')}
        </span>
      </td>

      {/* Actions */}
      <td className="px-6 py-4 text-right whitespace-nowrap">
        <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            title={t('actions.edit')}
            onClick={() => onEdit(service)}
            className="p-2 hover:bg-soft rounded-lg text-muted-foreground hover:text-primary transition-colors cursor-pointer"
          >
            <PencilSimpleIcon size={18} />
          </button>
          {!service.isActive && (
            <button
              title={t('actions.restore')}
              onClick={() => onRestore(service)}
              className="p-2 hover:bg-done-soft rounded-lg text-muted-foreground hover:text-done transition-colors cursor-pointer"
            >
              <ArrowCounterClockwiseIcon size={18} />
            </button>
          )}
          <button
            title={t('actions.delete')}
            onClick={() => onDelete(service)}
            className="p-2 hover:bg-destructive-soft rounded-lg text-muted-foreground hover:text-destructive transition-colors cursor-pointer"
          >
            <TrashIcon size={18} />
          </button>
        </div>
      </td>
    </tr>
  );
}
