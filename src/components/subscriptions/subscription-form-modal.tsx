"use client";

import { useState, type FormEvent } from "react";
import { X } from "lucide-react";
import { todayISO } from "@/lib/date";
import {
  useCreateSubscription,
  useUpdateSubscription,
} from "@/hooks/use-subscriptions";
import type {
  BillingCycle,
  Subscription,
  SubscriptionStatus,
  SubscriptionWalletOption,
} from "@/types/subscription";
import type { CurrencyCode } from "@/types/transaction";

type Props = {
  initial?: Subscription | null;
  wallets: SubscriptionWalletOption[];
  onClose: () => void;
};

function toDisplay(minor: number, currency: CurrencyCode): string {
  if (minor <= 0) return "";
  return currency === "KHR" ? String(minor) : (minor / 100).toFixed(2);
}

function toMinor(raw: string, currency: CurrencyCode): number {
  const num = Number(raw);
  if (!Number.isFinite(num) || num <= 0) return 0;
  return currency === "KHR" ? Math.round(num) : Math.round(num * 100);
}

export function SubscriptionFormModal({ initial, wallets, onClose }: Props) {
  const isEdit = Boolean(initial);
  const [name, setName] = useState(initial?.name ?? "");
  const [currency, setCurrency] = useState<CurrencyCode>(
    initial?.currency ?? "USD",
  );
  const [amount, setAmount] = useState(() =>
    initial ? toDisplay(initial.amountMinor, initial.currency) : "",
  );
  const [billingCycle, setBillingCycle] = useState<BillingCycle>(
    initial?.billingCycle ?? "monthly",
  );
  const [customDays, setCustomDays] = useState(
    String(initial?.customIntervalDays ?? 14),
  );
  const [nextBillingDate, setNextBillingDate] = useState(
    initial?.nextBillingDate ?? todayISO(),
  );
  const [walletId, setWalletId] = useState(initial?.walletId ?? "");
  const [status, setStatus] = useState<SubscriptionStatus>(
    initial?.status ?? "active",
  );
  const [note, setNote] = useState(initial?.note ?? "");
  const [error, setError] = useState<string | null>(null);

  const createSub = useCreateSubscription();
  const updateSub = useUpdateSubscription();
  const isPending = createSub.isPending || updateSub.isPending;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    const amountMinor = toMinor(amount, currency);
    if (amountMinor <= 0) {
      setError("Enter a valid positive amount");
      return;
    }

    const parsedCustomDays =
      billingCycle === "custom" ? Number(customDays) : null;
    if (
      billingCycle === "custom" &&
      (!Number.isInteger(parsedCustomDays) || (parsedCustomDays ?? 0) <= 0)
    ) {
      setError("Custom interval days must be a positive whole number");
      return;
    }

    try {
      if (isEdit && initial) {
        await updateSub.mutateAsync({
          id: initial.id,
          input: {
            name: name.trim(),
            currency,
            amountMinor,
            billingCycle,
            customIntervalDays: parsedCustomDays,
            nextBillingDate,
            walletId: walletId || null,
            status,
            note: note.trim(),
          },
        });
      } else {
        await createSub.mutateAsync({
          name: name.trim(),
          currency,
          amountMinor,
          billingCycle,
          customIntervalDays: parsedCustomDays,
          nextBillingDate,
          walletId: walletId || null,
          status,
          autoRemind: true,
          note: note.trim(),
        });
      }
      onClose();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not save subscription",
      );
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="sub-modal-title"
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/35 p-4 sm:items-center"
    >
      <div className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-card bg-white p-5 shadow-xl">
        <div className="flex items-center justify-between">
          <h2 id="sub-modal-title" className="text-base font-bold text-ink">
            {isEdit ? "Edit Subscription" : "New Subscription"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex size-8 items-center justify-center rounded-full bg-surface text-ink-soft"
          >
            <X className="size-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-3">
          <div>
            <label className="mb-1 block text-xs font-semibold text-ink-soft">
              Name
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Netflix, iCloud, Gym"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="h-10 w-full rounded-2xl bg-surface px-3.5 text-sm text-ink outline-none focus:ring-2 focus:ring-ink"
            />
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div className="col-span-2">
              <label className="mb-1 block text-xs font-semibold text-ink-soft">
                Amount
              </label>
              <input
                type="number"
                required
                min="0"
                step={currency === "KHR" ? "100" : "0.01"}
                placeholder={currency === "KHR" ? "20000" : "9.99"}
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="h-10 w-full rounded-2xl bg-surface px-3.5 text-sm text-ink outline-none focus:ring-2 focus:ring-ink"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-ink-soft">
                Currency
              </label>
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
                className="h-10 w-full rounded-2xl bg-surface px-3 text-sm text-ink outline-none focus:ring-2 focus:ring-ink"
              >
                <option value="USD">USD</option>
                <option value="KHR">KHR</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-ink-soft">
                Billing cycle
              </label>
              <select
                value={billingCycle}
                onChange={(e) => setBillingCycle(e.target.value as BillingCycle)}
                className="h-10 w-full rounded-2xl bg-surface px-3 text-sm text-ink outline-none focus:ring-2 focus:ring-ink"
              >
                <option value="monthly">Monthly</option>
                <option value="yearly">Yearly</option>
                <option value="weekly">Weekly</option>
                <option value="quarterly">Quarterly</option>
                <option value="custom">Custom</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-ink-soft">
                Next payment date
              </label>
              <input
                type="date"
                required
                value={nextBillingDate}
                onChange={(e) => setNextBillingDate(e.target.value)}
                className="h-10 w-full rounded-2xl bg-surface px-3 text-sm text-ink outline-none focus:ring-2 focus:ring-ink"
              />
            </div>
          </div>

          {billingCycle === "custom" && (
            <div>
              <label className="mb-1 block text-xs font-semibold text-ink-soft">
                Repeat every (days)
              </label>
              <input
                type="number"
                min="1"
                max="3650"
                required
                value={customDays}
                onChange={(e) => setCustomDays(e.target.value)}
                className="h-10 w-full rounded-2xl bg-surface px-3.5 text-sm text-ink outline-none focus:ring-2 focus:ring-ink"
              />
            </div>
          )}

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-ink-soft">
                Payment wallet
              </label>
              <select
                value={walletId}
                onChange={(e) => setWalletId(e.target.value)}
                className="h-10 w-full rounded-2xl bg-surface px-3 text-sm text-ink outline-none focus:ring-2 focus:ring-ink"
              >
                <option value="">No wallet linked</option>
                {wallets.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.name} ({w.currency})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-ink-soft">
                Status
              </label>
              <select
                value={status}
                onChange={(e) =>
                  setStatus(e.target.value as SubscriptionStatus)
                }
                className="h-10 w-full rounded-2xl bg-surface px-3 text-sm text-ink outline-none focus:ring-2 focus:ring-ink"
              >
                <option value="active">Active</option>
                <option value="paused">Paused</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-ink-soft">
              Note
            </label>
            <input
              type="text"
              placeholder="Optional note"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="h-10 w-full rounded-2xl bg-surface px-3.5 text-sm text-ink outline-none focus:ring-2 focus:ring-ink"
            />
          </div>

          {error && (
            <p className="rounded-2xl bg-pastel-rose px-3 py-2 text-xs font-medium text-red-600">
              {error}
            </p>
          )}

          <div className="mt-2 flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-chip bg-surface py-2.5 text-sm font-semibold text-ink-soft"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isPending}
              className="flex-1 rounded-chip bg-ink py-2.5 text-sm font-semibold text-white disabled:opacity-50"
            >
              {isPending ? "Saving…" : isEdit ? "Save changes" : "Create"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
