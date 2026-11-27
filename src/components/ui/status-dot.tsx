import { cn } from "@/lib/cn";

export function StatusDot({ active }: { active: boolean }) {
  return (
    <span
      aria-hidden
      className={cn("inline-block size-2 rounded-full", active ? "bg-emerald-500" : "bg-ink-faint")}
    />
  );
}
