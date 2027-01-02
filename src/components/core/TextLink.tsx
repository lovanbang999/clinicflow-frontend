import type { VariantProps } from 'class-variance-authority';
import { ArrowLeftIcon } from '@phosphor-icons/react/ssr';
import { Link } from '@/i18n/navigation';
import { cn } from '@/lib/utils';
import { Icon } from './Icon';
import { textLinkVariants } from './styles';

type Look = VariantProps<typeof textLinkVariants>;

/** `tel:`, `mailto:` and other websites have no language in front of them. */
const isOutside = (href: string) => /^[a-z]+:/i.test(href);

interface TextLinkProps extends Omit<React.ComponentProps<'a'>, 'href'>, Look {
  href: string;
}

/** A link made of words. A link that looks like a button is `<Button asChild>`. */
export function TextLink({ href, tone, className, ...props }: TextLinkProps) {
  const look = cn(textLinkVariants({ tone }), className);
  if (isOutside(href)) return <a href={href} className={look} {...props} />;
  return <Link href={href} className={look} {...props} />;
}

/** Looks like `TextLink`, but does something on this page. */
export function TextButton({ tone, className, ...props }: React.ComponentProps<'button'> & Look) {
  return (
    <button
      type="button"
      className={cn(
        'cursor-pointer text-left disabled:opacity-45',
        textLinkVariants({ tone }),
        className,
      )}
      {...props}
    />
  );
}

type BackProps = { children: React.ReactNode; className?: string } & (
  { href: string; onClick?: never } | { href?: never; onClick: () => void }
);

/** One step back: to a page, or to the step before on this one. */
export function BackLink({ href, onClick, className, children }: BackProps) {
  const inside = (
    <>
      <Icon icon={ArrowLeftIcon} size={18} />
      {children}
    </>
  );
  if (href !== undefined) {
    return (
      <TextLink href={href} tone="back" className={className}>
        {inside}
      </TextLink>
    );
  }
  return (
    <TextButton tone="back" onClick={onClick} className={className}>
      {inside}
    </TextButton>
  );
}
