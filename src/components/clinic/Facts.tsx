import { cn } from "@/lib/utils";

export type Fact = [label: string, value: React.ReactNode];

/** Labels on the left, what is known on the right. Empty ones are left out. */
export function Facts({
  facts,
  className,
}: {
  facts: readonly Fact[];
  className?: string;
}) {
  return (
    <dl
      className={cn(
        "grid grid-cols-[minmax(90px,auto)_1fr] gap-x-4 gap-y-2.5",
        className,
      )}
    >
      {facts.map(
        ([label, value]) =>
          value !== null &&
          value !== undefined &&
          value !== "" &&
          value !== false && (
            <div key={label} className="contents">
              <dt className="text-muted-foreground">{label}</dt>
              <dd className="min-w-0 wrap-break-word">{value}</dd>
            </div>
          ),
      )}
    </dl>
  );
}
