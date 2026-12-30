interface Share {
  key: string;
  label: string;
  detail?: string | null;
  value: string | number;
  /** From 0 to 1. Left out: a figure without a scale. */
  part?: number;
}

/** Figures one below the other, each with a bar. */
export function ShareBars({ rows }: { rows: readonly Share[] }) {
  return (
    <ul className="grid gap-3.5">
      {rows.map(({ key, label, detail, value, part }) => (
        <li key={key}>
          <div className="flex items-baseline justify-between gap-3">
            <span className="min-w-0">
              {label}
              {detail && <span className="ml-1.5 text-sm text-muted-foreground">{detail}</span>}
            </span>
            <span className="shrink-0 font-semibold tabular-nums">{value}</span>
          </div>
          {part !== undefined && (
            <div aria-hidden className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-fill">
              <div className="h-full rounded-full bg-primary" style={{ width: `${Math.round(part * 100)}%` }} />
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}

/** Counts next to each other, for days and months. */
export function Columns({ items }: { items: readonly { key: string; label: string; count: number }[] }) {
  const most = Math.max(...items.map(({ count }) => count), 1);
  return (
    <ul className="flex h-40 gap-1 sm:gap-2">
      {items.map(({ key, label, count }) => (
        <li key={key} className="flex min-w-0 flex-1 flex-col-reverse items-center gap-1.5">
          <span className="text-sm whitespace-nowrap text-muted-foreground">{label}</span>
          <span className="flex w-full flex-1 flex-col items-center justify-end gap-1">
            <span className="text-sm font-semibold tabular-nums">{count}</span>
            <span
              aria-hidden
              className="w-full max-w-10 rounded-t bg-primary"
              // The number above keeps its room
              style={{ height: `${(count / most) * 80}%`, minHeight: 2 }}
            />
          </span>
        </li>
      ))}
    </ul>
  );
}
