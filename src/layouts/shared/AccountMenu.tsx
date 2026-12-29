'use client';

import { useTranslations } from 'next-intl';
import { SignOutIcon, type Icon as Glyph } from '@phosphor-icons/react';
import { ThemeSwitch } from '@/components/shared/ThemeSwitch';
import { Avatar } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Icon } from '@/components/ui/icon';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { Link } from '@/i18n/navigation';

interface AccountMenuProps {
  name: string;
  /** Under the name: the roles, or the patient's number. */
  detail?: string;
  links: { href: string; label: string; icon: Glyph }[];
}

export function AccountMenu({ name, detail, links }: AccountMenuProps) {
  const t = useTranslations();
  const { logout } = useAuth();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={`${t('ui.menu.account')}: ${name}`}
        className="focus-ring grid size-11 shrink-0 place-items-center rounded-full"
      >
        <Avatar name={name} className="size-9" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-64">
        <div className="px-3 pt-2 pb-1">
          <p className="truncate font-semibold">{name}</p>
          {detail && <p className="text-xs text-muted-foreground">{detail}</p>}
        </div>
        <DropdownMenuSeparator />
        {links.map(({ href, label, icon }) => (
          <DropdownMenuItem key={href} asChild>
            <Link href={href}>
              <Icon icon={icon} />
              {label}
            </Link>
          </DropdownMenuItem>
        ))}
        <div className="flex items-center justify-between gap-2 px-3 py-1.5">
          <span>{t('ui.theme.label')}</span>
          <ThemeSwitch compact />
        </div>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={() => void logout()}>
          <Icon icon={SignOutIcon} />
          {t('common.logout')}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
