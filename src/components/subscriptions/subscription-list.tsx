"use client";

import { Archive, ArchiveRestore, CheckCircle2, Pencil } from "lucide-react";
import { formatCurrency } from "@/lib/format-currency";
import { formatShortDate } from "@/lib/insights/date-utils";
import { getCycleLabel } from "@/lib/subscriptions/subscription-utils";
import { cn } from "@/lib/cn";
import type {
  Subscription,
  SubscriptionStatus,
  SubscriptionWalletOption,
} from "@/types/subscription";

type Props = {
  items: Subscription[];
  wallets: SubscriptionWalletOption[];
  confirmingId: string | null;
  onConfirmPayment: (sub: Subscription) => void;
  onEdit: (sub: Subscription) => void;
  onToggleArchive: (sub: Subscription) => void;
};

const STATUS_BADGE: Record<SubscriptionStatus, string> = {
  active: "bg-pastel-mint text-ink",
  paused: "bg-pastel-butter text-ink",
  cancelled: "bg-pastel-rose text-red-700",
};

export function SubscriptionList({
  items,
  wallets,
  confirmingId,
  onConfirmPayment,
  onEdit,
  onToggleArchive,
}: Props) {
  const walletMap = Object.fromEntries(wallets.map((w) => [w.id, w]));

  if (items.length === 0) {
    return (
      <div className="rounded-card bg-surface px-4 py-10 text-center text-xs text-ink-soft">
        No subscriptions in this view.
      </div>
    );
  }

  return (
    <ul className="flex flex-col gap-2.5">
      {items.map((sub) => {
        const wallet = sub.walletId ? walletMap[sub.walletId] : null;
        const canConfirm = !sub.isArchived && sub.status === "active";
        const isConfirming = confirmingId === sub.id;

        return (
          <li
            key={sub.id}
            className="flex flex-col gap-3 rounded-card bg-surface p-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <p className="truncate text-sm font-semibold text-ink">
                    {sub.name}
                  </p>
                  <span
                    className={cn(
                      "rounded-chip px-2 py-0.5 text-[10px] font-semibold capitalize",
                      STATUS_BADGE[sub.status],
                    )}
                  >
                    {sub.status}
                  </span>
                  <span className="rounded-chip bg-white px-2 py-0.5 text-[10px] font-medium text-ink-soft">
                    {getCycleLabel(sub.billingCycle, sub.customIntervalDays)}
                  </span>
                </div>

                <p className="mt-1 text-xs text-ink-soft">
                  Next: {formatShortDate(sub.nextBillingDate)}
                  {wallet ? ` · ${wallet.name}` : ""}
                </p>
              </div>

              <p className="shrink-0 text-base font-bold text-ink">
                {formatCurrency(sub.amountMinor, sub.currency)}
              </p>
            </div>

            <div className="flex items-center justify-between gap-2 border-t border-line pt-2.5">
              {canConfirm ? (
                <button
                  type="button"
                  disabled={isConfirming}
                  onClick={() => onConfirmPayment(sub)}
                  className="inline-flex items-center gap-1.5 rounded-chip bg-ink px-3 py-1.5 text-xs font-semibold text-white transition-transform active:scale-95 disabled:opacity-50"
                >
                  <CheckCircle2 className="size-3.5" />
                  {isConfirming ? "Confirming…" : "Confirm payment"}
                </button>
              ) : (
                <span className="text-[11px] text-ink-faint">
                  {sub.isArchived ? "Archived" : "Paused / Cancelled"}
                </span>
              )}

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  aria-label="Edit subscription"
                  onClick={() => onEdit(sub)}
                  className="flex size-8 items-center justify-center rounded-full bg-white text-ink-soft"
                >
                  <Pencil className="size-3.5" />
                </button>
                <button
                  type="button"
                  aria-label={
                    sub.isArchived
                      ? "Restore subscription"
                      : "Archive subscription"
                  }
                  onClick={() => onToggleArchive(sub)}
                  className="flex size-8 items-center justify-center rounded-full bg-white text-ink-soft"
                >
                  {sub.isArchived ? (
                    <ArchiveRestore className="size-3.5" />
                  ) : (
                    <Archive className="size-3.5" />
                  )}
                </button>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
