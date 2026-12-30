import type { Icon as Glyph } from '@phosphor-icons/react';
import { Icon } from '@/components/ui/icon';
import { cn } from '@/lib/utils';

const COLOURS = {
  blue: 'bg-station-doctor',
  orange: 'bg-station-pay',
  violet: 'bg-station-lab',
  green: 'bg-station-pharmacy',
};

interface FigureTileProps {
  label: string;
  value: React.ReactNode;
  icon: Glyph;
  colour: keyof typeof COLOURS;
  hint?: string | null | false;
}

/** One number that matters today, and what it is. */
export function FigureTile({ label, value, icon, colour, hint }: FigureTileProps) {
  return (
    <div className="grid content-start gap-0.5 rounded-2xl bg-card px-5 py-4 shadow-card print:shadow-none">
      <span className={cn('mb-2 grid size-9 place-items-center rounded-[11px] text-white print:hidden', COLOURS[colour])}>
        <Icon icon={icon} active size={20} />
      </span>
      <span className="text-[24px] leading-tight font-bold tracking-[-0.03em] tabular-nums">{value}</span>
      <span className="text-muted-foreground">{label}</span>
      {hint && <span className="text-sm text-muted-foreground">{hint}</span>}
    </div>
  );
}
