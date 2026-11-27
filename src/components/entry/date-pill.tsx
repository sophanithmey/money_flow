"use client";

import { useRef } from "react";
import { CalendarDays } from "lucide-react";
import { formatDateLabel } from "@/lib/date";

type Props = { date: string | null; onChange: (iso: string | null) => void };

/** Pill that opens the native date picker. */
export function DatePill({ date, onChange }: Props) {
  const ref = useRef<HTMLInputElement>(null);
  return (
    <label className="relative flex h-14 cursor-pointer items-center gap-3 rounded-chip bg-white px-4 ring-1 ring-line focus-within:ring-2 focus-within:ring-ink">
      <CalendarDays className="size-5 shrink-0 text-ink-soft" />
      <span className="flex-1 text-center text-base">{formatDateLabel(date)}</span>
      <input
        ref={ref}
        type="date"
        aria-label="Transaction date"
        value={date ?? ""}
        onChange={(e) => onChange(e.target.value || null)}
        onClick={() => {
          try {
            ref.current?.showPicker();
          } catch {
            // Older browsers open the picker natively.
          }
        }}
        className="absolute inset-0 size-full cursor-pointer opacity-0"
      />
    </label>
  );
}
