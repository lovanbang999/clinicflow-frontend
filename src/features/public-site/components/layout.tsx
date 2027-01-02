import { CaretRightIcon } from '@phosphor-icons/react/ssr';
import { Icon } from '@/components/ui/icon';
import { SURFACE_CLASS } from '@/components/ui/card';
import { Link } from '@/i18n/navigation';
import { cn } from '@/lib/utils';

/** The width of every public page. */
export const WIDTH = 'mx-auto w-full max-w-[1160px] px-4 md:px-6';

export const CARD = SURFACE_CLASS;

export const H2 = 'text-[23px] font-bold leading-tight tracking-[-0.032em] text-balance md:text-[26px]';

/** The sections of the first page have more room. */
export const H2_HOME = 'text-[24px] font-bold leading-[1.18] tracking-[-0.035em] text-balance md:text-[30px]';

/** The frame of all pages but the first one. */
export const SubPage = ({ children }: { children: React.ReactNode }) => (
  <div className={cn(WIDTH, 'grid grid-cols-[minmax(0,1fr)] gap-10 pt-4 pb-12 md:gap-14 md:pt-7 md:pb-20')}>
    {children}
  </div>
);

export function PageTitle({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div>
      <h1 className="text-[30px] font-bold leading-[1.15] tracking-[-0.042em] text-balance md:text-[40px]">{title}</h1>
      {children && <p className="mt-2.5 max-w-[58ch] text-[16px] text-muted-ink md:text-[17px]">{children}</p>}
    </div>
  );
}

interface SectionProps {
  id?: string;
  title: string;
  text?: string;
  link?: { href: string; label: string };
  isHome?: boolean;
  children: React.ReactNode;
}

export function Section({ id, title, text, link, isHome, children }: SectionProps) {
  return (
    <section id={id} className="scroll-mt-22">
      <div
        className={cn(
          'flex flex-wrap items-end justify-between gap-x-6',
          isHome ? 'mb-4.5 gap-y-2 md:mb-6' : 'mb-4.5 gap-y-1',
        )}
      >
        <div>
          <h2 className={isHome ? H2_HOME : H2}>{title}</h2>
          {text && (
            <p className={cn('text-muted-ink md:text-[16px]', isHome ? 'mt-2 max-w-[52ch] leading-[1.55]' : 'mt-1')}>
              {text}
            </p>
          )}
        </div>
        {link && (
          <Link
            href={link.href}
            className="focus-ring group flex items-center gap-1.5 rounded-md py-1 font-medium text-primary hover:underline"
          >
            {link.label}
            <Icon
              icon={CaretRightIcon}
              size={15}
              className="transition-transform motion-safe:group-hover:translate-x-0.5"
            />
          </Link>
        )}
      </div>
      {children}
    </section>
  );
}
