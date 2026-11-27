"use client";

import { useRouter } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { cn } from "@/lib/cn";
import type { TransactionKind } from "@/types/transaction";

const MODES: { id: TransactionKind; label: string }[] = [
  { id: "expense", label: "Expense" },
  { id: "income", label: "Income" },
];

type Props = { kind: TransactionKind; onKindChange: (kind: TransactionKind) => void };

export function EntryHeader({ kind, onKindChange }: Props) {
  const router = useRouter();
  return (
    <header className="grid grid-cols-[3rem_1fr_3rem] items-center pt-4">
      <button
        type="button"
        aria-label="Go back"
        onClick={() => router.back()}
        className="flex size-12 items-center justify-center rounded-2xl bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink"
      >
        <ChevronLeft className="size-5" />
      </button>

      <div role="group" aria-label="Transaction type" className="mx-auto flex rounded-chip bg-surface p-1">
        {MODES.map((m) => (
          <button
            key={m.id}
            type="button"
            aria-pressed={kind === m.id}
            onClick={() => onKindChange(m.id)}
            className={cn(
              "h-10 rounded-chip px-5 text-base font-semibold transition-colors",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink",
              kind === m.id ? "bg-ink text-white" : "text-ink-soft",
            )}
          >
            {m.label}
          </button>
        ))}
      </div>
    </header>
  );
}
