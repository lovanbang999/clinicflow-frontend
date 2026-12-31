import { CaretLeftIcon } from '@phosphor-icons/react/ssr';
import { Icon } from '@/components/ui/icon';
import { Link } from '@/i18n/navigation';

/** Back to the list this page belongs to. */
export const Crumb = ({ href, label }: { href: string; label: string }) => (
  <Link
    href={href}
    className="focus-ring mb-2 inline-flex min-h-11 items-center gap-1.5 rounded-md text-sm text-muted-ink hover:text-primary hover:underline"
  >
    <Icon icon={CaretLeftIcon} size={13} />
    {label}
  </Link>
);
