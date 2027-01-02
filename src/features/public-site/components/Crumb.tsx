import { BackLink } from '@/components/core/TextLink';

/** Back to the list this page belongs to. */
export const Crumb = ({ href, label }: { href: string; label: string }) => (
  <BackLink href={href} className="mb-2 text-sm">
    {label}
  </BackLink>
);
