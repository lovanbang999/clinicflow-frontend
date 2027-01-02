import { ArrowLeftIcon } from '@phosphor-icons/react';
import { TextLink } from '@/components/core/TextLink';
import { Icon } from '@/components/core/Icon';
import { Link } from '@/i18n/navigation';
import { cn } from '@/lib/utils';

interface PatientPageProps {
  title: string;
  subtitle?: React.ReactNode;
  back?: { href: string; label: string };
  actions?: React.ReactNode;
  children: React.ReactNode;
}

/** The frame of every page of the patient area. */
export function PatientPage({ title, subtitle, back, actions, children }: PatientPageProps) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6 pb-6">
      <div>
        {back && (
          <Link
            href={back.href}
            className="focus-ring mb-1 inline-flex min-h-11 items-center gap-1.5 rounded-md font-medium text-muted-ink hover:text-primary"
          >
            <Icon icon={ArrowLeftIcon} size={18} />
            {back.label}
          </Link>
        )}
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
          <div className="min-w-0">
            <h1 className="text-[28px] font-bold leading-tight tracking-[-0.03em]">{title}</h1>
            {subtitle && <p className="mt-1 text-muted-foreground">{subtitle}</p>}
          </div>
          {actions && (
            <div className="flex flex-wrap gap-2 max-sm:w-full max-sm:*:flex-1">{actions}</div>
          )}
        </div>
      </div>
      {children}
    </div>
  );
}

/** A heading on the canvas, with its cards below. */
export function Section({
  title,
  link,
  children,
  className,
}: {
  title: string;
  link?: { href: string; label: string };
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={cn('grid grid-cols-[minmax(0,1fr)] content-start gap-3', className)}>
      <div className="flex items-baseline justify-between gap-4">
        <h2 className="text-[18px] font-semibold tracking-[-0.018em]">{title}</h2>
        {link && (
          <TextLink href={link.href} className="py-1">
            {link.label}
          </TextLink>
        )}
      </div>
      {children}
    </section>
  );
}
