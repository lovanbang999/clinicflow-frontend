import { Button as BaseButton } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';

interface ButtonProps extends React.ComponentProps<typeof BaseButton> {
  /** Turns a wheel and takes no second click. Not for `asChild`. */
  isBusy?: boolean;
}

/** Every button. A new look goes into `styles.ts`, not into a page. */
export function Button({ isBusy = false, disabled, children, ...props }: ButtonProps) {
  if (props.asChild) return <BaseButton {...props}>{children}</BaseButton>;
  return (
    <BaseButton disabled={disabled || isBusy} aria-busy={isBusy || undefined} {...props}>
      {isBusy && <Spinner />}
      {children}
    </BaseButton>
  );
}
