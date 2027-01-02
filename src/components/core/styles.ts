import { cva } from 'class-variance-authority';

/**
 * The look of every core component, in one place. Colours and corners come from
 * the theme in `globals.css`. The shadcn parts in `components/ui` read it too.
 */

export const buttonVariants = cva(
  "focus-ring inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-lg text-base font-semibold transition-colors active:scale-[0.98] disabled:pointer-events-none disabled:opacity-45 max-sm:min-h-11 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-']):not([class*='w-'])]:size-[18px]",
  {
    variants: {
      variant: {
        default:
          'bg-primary text-primary-foreground hover:bg-[color-mix(in_srgb,var(--primary)_88%,var(--foreground))]',
        destructive:
          'bg-destructive-soft text-destructive hover:bg-[color-mix(in_srgb,var(--destructive)_18%,var(--card))]',
        /** Same as secondary: this design has no outlined buttons. */
        outline: 'bg-fill text-foreground hover:bg-fill-strong',
        secondary: 'bg-fill text-foreground hover:bg-fill-strong',
        ghost: 'text-muted-ink hover:bg-fill hover:text-foreground',
        /** Less than the main action, more than a grey one. */
        soft: 'bg-soft text-primary hover:bg-primary hover:text-primary-foreground',
        /** Cannot be undone, and it is what this page is for. */
        danger:
          'bg-destructive text-destructive-foreground hover:bg-[color-mix(in_srgb,var(--destructive)_88%,var(--foreground))]',
        /** The same for something that cannot wait. */
        warn: 'bg-warn text-card hover:bg-[color-mix(in_srgb,var(--warn)_88%,var(--foreground))]',
        /** Takes something back, next to other grey buttons. */
        'secondary-danger': 'bg-fill text-destructive hover:bg-fill-strong',
        /** On a coloured notice, where grey would disappear. */
        'on-tint': 'bg-card text-foreground hover:bg-fill-strong',
        'on-deep': 'bg-on-deep text-deep hover:bg-on-deep/90',
        'on-deep-quiet': 'bg-on-deep/15 text-on-deep hover:bg-on-deep/25',
        link: 'text-primary underline-offset-4 hover:underline',
      },
      size: {
        default: 'h-[42px] px-5',
        sm: 'h-[34px] px-[15px] text-sm',
        lg: 'h-[50px] px-6 text-[16px]',
        icon: 'size-10 max-sm:min-w-11',
        'icon-sm': 'size-[34px] max-sm:min-w-11',
        'icon-lg': 'size-[50px]',
      },
    },
    defaultVariants: { variant: 'default', size: 'default' },
  },
);

/** What every box people type or choose in has in common. */
export const FIELD_CLASS =
  'w-full min-w-0 rounded-lg border-[1.5px] border-transparent bg-field px-3.5 text-base text-foreground outline-none transition-colors placeholder:text-muted-foreground hover:bg-muted focus-visible:border-ring focus-visible:bg-card focus-visible:ring-[3px] focus-visible:ring-ring/20 disabled:cursor-not-allowed disabled:bg-surface aria-invalid:border-destructive aria-invalid:ring-destructive/20';

/** A label with words in it. Colour alone never carries the meaning. */
export const badgeVariants = cva(
  'inline-flex items-center gap-1 whitespace-nowrap rounded-sm px-2 py-0.5 text-xs font-medium leading-[21px] [&_svg]:-ml-0.5 [&_svg]:size-[15px] [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        secondary: 'bg-muted text-muted-ink',
        outline: 'bg-muted text-muted-ink',
        default: 'bg-soft text-primary',
        waiting: 'bg-waiting-soft text-waiting',
        live: 'bg-live-soft text-live',
        lab: 'bg-lab-soft text-lab',
        warn: 'bg-warn-soft text-warn',
        done: 'bg-done-soft text-done',
        destructive: 'bg-destructive-soft text-destructive',
        prio: 'bg-prio-soft text-prio',
      },
    },
    defaultVariants: { variant: 'default' },
  },
);

/**
 * Single source of truth for elevated card surfaces across the entire app
 * (Shadcn Card, Staff Panel, Public Site cards, Patient Portal cards).
 */
export const SURFACE_CLASS = 'rounded-2xl bg-card text-card-foreground shadow-card';

/** A card without a fixed inside. `outlined` is the large one of the public pages. */
export const surfaceVariants = cva('bg-card text-card-foreground', {
  variants: {
    look: {
      raised: 'rounded-2xl shadow-card',
      outlined: 'rounded-3xl border border-border',
      large: 'rounded-3xl shadow-card',
      /** On a wall screen, read from far away. */
      flat: 'rounded-3xl',
      /** Stays on top of what scrolls under it. */
      floating: 'rounded-2xl shadow-float',
    },
    padding: { none: '', default: 'p-5' },
  },
  defaultVariants: { look: 'raised', padding: 'default' },
});

/**
 * Reusable selectable option button (time slots, day pickers, filter pills).
 * Uses `aria-pressed` so selection state is both accessible and centrally styled.
 */
export const optionButtonVariants = cva(
  'focus-ring cursor-pointer rounded-xl font-semibold transition-colors disabled:cursor-not-allowed disabled:font-normal disabled:text-muted-foreground disabled:line-through',
  {
    variants: {
      variant: {
        primary:
          'enabled:hover:bg-muted aria-pressed:bg-primary aria-pressed:text-primary-foreground enabled:aria-pressed:hover:bg-primary',
        /** One of the groups beside a list. */
        filter:
          'flex min-h-11 shrink-0 items-center justify-between gap-2.5 rounded-lg px-3.5 py-1 text-left font-medium text-muted-ink hover:bg-fill aria-pressed:bg-card aria-pressed:font-semibold aria-pressed:text-primary aria-pressed:shadow-thumb',
        soft: 'enabled:hover:bg-fill aria-pressed:bg-soft aria-pressed:text-primary',
      },
      size: {
        default: 'px-3 py-2',
        slot: 'min-h-11.5 px-2',
        day: 'min-h-14 px-1 py-1.5',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'default',
    },
  },
);

const TILE_FOCUS =
  'has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring';

/** A tile with a hidden radio button or checkbox inside. */
export const choiceTileVariants = cva(`relative cursor-pointer transition-colors ${TILE_FOCUS}`, {
  variants: {
    look: {
      /** Who, which doctor, which test: a picture and two lines. */
      card: 'flex items-center gap-3 rounded-2xl border-[1.5px] border-transparent bg-field p-3 hover:bg-muted has-checked:border-primary has-checked:bg-selected',
      /** The same on the page itself, without a panel around it. */
      raised:
        'flex items-center gap-3 rounded-2xl border-[1.5px] border-transparent bg-card p-3 shadow-card hover:bg-muted has-checked:border-primary has-checked:bg-selected',
      time: 'rounded-xl bg-fill px-3.5 py-2 font-medium hover:bg-fill-strong has-checked:bg-primary has-checked:text-primary-foreground max-sm:py-2.75',
      day: 'grid min-h-14 place-content-center rounded-xl bg-fill text-center font-medium hover:bg-fill-strong has-checked:bg-primary has-checked:text-primary-foreground has-disabled:cursor-not-allowed has-disabled:bg-transparent has-disabled:text-muted-foreground has-disabled:line-through',
    },
  },
  defaultVariants: { look: 'card' },
});

/** Words inside or next to a text that lead somewhere. */
export const textLinkVariants = cva('focus-ring rounded-md', {
  variants: {
    tone: {
      primary: 'font-medium text-primary underline-offset-2 hover:underline',
      /** In the middle of a sentence. */
      inline: 'text-primary underline-offset-2 hover:underline',
      /** The name of somebody in a list. */
      plain: 'font-semibold hover:underline',
      muted: 'text-muted-ink hover:underline',
      back: 'inline-flex min-h-11 items-center gap-1.5 font-medium text-muted-ink hover:text-primary',
    },
  },
  defaultVariants: { tone: 'primary' },
});

export const avatarVariants = cva(
  'grid shrink-0 place-items-center rounded-full bg-avatar-soft font-semibold text-avatar-ink',
  {
    variants: {
      size: {
        sm: 'size-9 text-sm',
        md: 'size-10 text-sm',
        lg: 'size-11 text-sm',
        xl: 'size-12 text-base',
        '2xl': 'size-20 text-2xl',
      },
    },
    defaultVariants: { size: 'md' },
  },
);
