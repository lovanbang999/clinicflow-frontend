import { Link } from '@/i18n/navigation';
import { cn } from '@/lib/utils';

/** The width of every public page. */
export const WIDTH = 'mx-auto w-full max-w-[1080px] px-4 md:px-6';

export const CARD = 'rounded-2xl bg-card shadow-card';

export const H2 = 'text-[23px] font-bold leading-tight tracking-[-0.032em] text-balance md:text-[26px]';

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
  children: React.ReactNode;
}

export function Section({ id, title, text, link, children }: SectionProps) {
  return (
    <section id={id} className="scroll-mt-22">
      <div className="mb-4.5 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <h2 className={H2}>{title}</h2>
        {link && (
          <Link href={link.href} className="focus-ring rounded-md py-1 font-medium text-primary hover:underline">
            {link.label}
          </Link>
        )}
        {text && <p className="basis-full text-muted-ink md:text-[16px]">{text}</p>}
      </div>
      {children}
    </section>
  );
}
