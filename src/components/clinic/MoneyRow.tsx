"use client";

import { useFormat } from "@/hooks/useFormat";
import { cn } from "@/lib/utils";

interface MoneyRowProps {
  label: React.ReactNode;
  detail?: React.ReactNode;
  amount: number | string;
  /** The last line of a bill. */
  isTotal?: boolean;
  className?: string;
}

/** What something costs. Amounts line up on the right. */
export function MoneyRow({
  label,
  detail,
  amount,
  isTotal = false,
  className,
}: MoneyRowProps) {
  const { money } = useFormat();
  return (
    <div
      className={cn(
        "flex items-baseline justify-between gap-4 py-2",
        isTotal && "mt-1 border-t border-border pt-3.5 font-semibold",
        className,
      )}
    >
      <div className="min-w-0">
        <p>{label}</p>
        {detail && (
          <p className="text-xs font-normal text-muted-foreground">{detail}</p>
        )}
      </div>
      <p
        className={cn(
          "whitespace-nowrap",
          isTotal ? "text-[19px] font-bold tracking-[-0.02em]" : "font-medium",
        )}
      >
        {money(amount)}
      </p>
    </div>
  );
}
