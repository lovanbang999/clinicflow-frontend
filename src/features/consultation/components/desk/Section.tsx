/** Where a link of the contents or of the checklist leads. */
export type SectionId =
  | 'part'
  | 'vitals'
  | 'history'
  | 'exam'
  | 'orders'
  | 'procedures'
  | 'diagnosis'
  | 'prescription'
  | 'conclusion';

interface SectionProps {
  id: SectionId;
  title: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
}

export function Section({ id, title, actions, children }: SectionProps) {
  return (
    <section
      data-jump={id}
      aria-labelledby={`consult-${id}`}
      className="min-w-0 scroll-mt-16 rounded-2xl bg-card p-5 shadow-card"
    >
      <div className="mb-3 flex min-h-9 flex-wrap items-center justify-between gap-2">
        <h2 id={`consult-${id}`} className="text-[18px] font-semibold tracking-[-0.018em]">
          {title}
        </h2>
        {actions}
      </div>
      {children}
    </section>
  );
}

const FIELDS = 'textarea:not(:disabled), input:not(:disabled), [role="combobox"]:not(:disabled), button:not(:disabled)';

/** Scrolls there and puts the cursor into the first field. */
export function jumpTo(target: string): void {
  const place = document.querySelector<HTMLElement>(`[data-jump="${target}"]`);
  if (!place) return;
  place.scrollIntoView({ block: 'start' });
  place.querySelector<HTMLElement>(FIELDS)?.focus({ preventScroll: true });
}

/** The sections of the page, always in reach. */
export function Contents({ label, items }: { label: string; items: { id: SectionId; title: string }[] }) {
  return (
    <nav aria-label={label} className="sticky top-0 z-10 -mx-4 bg-canvas px-4 py-2 md:-mx-6 md:px-6 xl:mr-0 xl:pr-0">
      <ul className="no-scrollbar flex gap-1.5 overflow-x-auto">
        {items.map(({ id, title }) => (
          <li key={id}>
            <button
              type="button"
              onClick={() => jumpTo(id)}
              className="focus-ring h-9 rounded-full bg-fill px-3.5 text-sm font-medium whitespace-nowrap hover:bg-fill-strong"
            >
              {title}
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );
}
