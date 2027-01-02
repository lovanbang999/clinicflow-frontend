'use client';

import Image from 'next/image';
import {
  CaretRightIcon,
  StethoscopeIcon,
  SyringeIcon,
  TestTubeIcon,
  type Icon as Glyph,
} from '@phosphor-icons/react';
import { Icon } from '@/components/core/Icon';
import { useFormat } from '@/hooks/useFormat';
import { Link } from '@/i18n/navigation';
import { resolveMediaUrl } from '@/lib/utils/media-url';
import type { ServiceGroup } from '../api/site';

const ICONS: Record<ServiceGroup, Glyph> = {
  consultation: StethoscopeIcon,
  lab: TestTubeIcon,
  imaging: TestTubeIcon,
  procedure: SyringeIcon,
};

export interface PriceItem {
  id: string;
  href: string;
  group: ServiceGroup;
  name: string;
  note: string;
  price: number;
  picture?: string | null;
}

export function PriceRow({
  item: { href, group, name, note, price, picture },
}: {
  item: PriceItem;
}) {
  const format = useFormat();
  // Older services have the name of an icon there
  const source = picture?.includes('/') ? resolveMediaUrl(picture) : null;
  return (
    <li className="border-border not-first:border-t">
      <Link
        href={href}
        className="focus-ring flex items-center gap-3 rounded-2xl py-3 pr-3.5 pl-2.5 -outline-offset-2 hover:bg-surface sm:gap-4 sm:pr-4.5 sm:pl-3"
      >
        {source ? (
          <Image
            src={source}
            alt=""
            width={112}
            height={112}
            className="size-12 shrink-0 rounded-xl object-cover sm:size-14"
          />
        ) : (
          <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-soft text-primary sm:size-14">
            <Icon icon={ICONS[group]} size={24} />
          </span>
        )}
        <span className="min-w-0 flex-1">
          <span className="block text-[16px] font-semibold tracking-[-0.015em]">{name}</span>
          <span className="block text-sm text-muted-foreground">{note}</span>
        </span>
        <strong className="text-[16px] font-semibold whitespace-nowrap">
          {format.money(price)}
        </strong>
        <Icon icon={CaretRightIcon} size={15} className="text-muted-foreground max-sm:hidden" />
      </Link>
    </li>
  );
}
