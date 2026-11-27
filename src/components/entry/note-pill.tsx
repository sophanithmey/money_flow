import { SquarePen } from "lucide-react";

type Props = { value: string; onChange: (value: string) => void };

export function NotePill({ value, onChange }: Props) {
  return (
    <label className="flex h-14 items-center gap-3 rounded-chip bg-white px-4 ring-1 ring-line focus-within:ring-2 focus-within:ring-ink">
      <SquarePen className="size-5 shrink-0 text-ink-soft" />
      <input
        type="text"
        value={value}
        maxLength={80}
        placeholder="Add note"
        aria-label="Note (optional)"
        onChange={(e) => onChange(e.target.value)}
        className="min-w-0 flex-1 bg-transparent text-center text-base outline-none placeholder:text-ink-faint"
      />
    </label>
  );
}
