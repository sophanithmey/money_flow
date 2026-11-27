"use client";

import { WifiOff, RefreshCw, AlertCircle, Clock } from "lucide-react";
import {
  useAutoOfflineSync,
  useOnlineStatus,
  useSyncCounts,
} from "@/hooks/use-offline-sync";

/**
 * Unobtrusive offline & sync status pill.
 * Hidden when online with zero pending/failed items so the existing UI stays clean.
 */
export function OfflineIndicator() {
  const online = useOnlineStatus();
  const { pending, syncing, failed } = useSyncCounts();
  const { syncNow } = useAutoOfflineSync();

  const totalUnsynced = pending + syncing + failed;
  if (online && totalUnsynced === 0) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 top-3 z-30 mx-auto flex max-w-app justify-center px-5"
    >
      <div className="pointer-events-auto flex items-center gap-2 rounded-chip border border-line bg-white/95 px-3.5 py-1.5 text-xs font-medium text-ink shadow-sm backdrop-blur">
        {!online ? (
          <>
            <WifiOff className="size-3.5 text-ink-soft" />
            <span>
              Offline
              {totalUnsynced > 0 ? ` · ${totalUnsynced} pending` : ""}
            </span>
          </>
        ) : failed > 0 ? (
          <>
            <AlertCircle className="size-3.5 text-red-500" />
            <span>{failed} failed to sync</span>
            <button
              type="button"
              onClick={syncNow}
              className="ml-1 rounded-chip bg-ink px-2 py-0.5 text-[11px] font-semibold text-white"
            >
              Retry
            </button>
          </>
        ) : syncing > 0 ? (
          <>
            <RefreshCw className="size-3.5 animate-spin text-ink-soft" />
            <span>Syncing {syncing}…</span>
          </>
        ) : (
          <>
            <Clock className="size-3.5 text-ink-soft" />
            <span>{pending} pending sync</span>
          </>
        )}
      </div>
    </div>
  );
}
