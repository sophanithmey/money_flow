"use client";

import { useHealth } from "@/hooks/use-health";
import { StatusDot } from "@/components/ui/status-dot";

/** Small proof that the TanStack Query -> service -> API chain works. */
export function ConnectionStatus() {
  const { data, isError, isPending } = useHealth();
  const label = isPending ? "Connecting" : isError ? "Offline" : "Connected";
  return (
    <span className="inline-flex items-center gap-2 text-sm text-ink-soft" role="status">
      <StatusDot active={!!data} />
      {label}
    </span>
  );
}
