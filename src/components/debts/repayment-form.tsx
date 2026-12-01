
"use client";

import { useRef, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";

import { budgetKeys } from "@/hooks/use-budgets";
import { formatMoney, toMinorUnits } from "@/lib/debts/debt-format";
import type { Debt } from "@/lib/debts/debt-types";

type Option = {
  id: string;
  name: string;
};

type RepaymentFormProps = {
  debt: Debt;
  paymentMethods: Option[];
  categories: Option[];
};

function getTodayInCambodia() {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Phnom_Penh",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());

  const values = Object.fromEntries(
    parts.map((part) => [part.type, part.value]),
  );

  return `${values.year}-${values.month}-${values.day}`;
}

function FormField({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="space-y-2">
      <label className="block text-sm font-semibold text-ink">
        {label}
      </label>
      {children}
    </div>
  );
}

export function RepaymentForm({
  debt,
  paymentMethods,
  categories,
}: RepaymentFormProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const idempotencyKeyRef = useRef<string | null>(null);

  const today = getTodayInCambodia();

  const [amount, setAmount] = useState("");
  const [paymentDate, setPaymentDate] = useState(today);
  const [paymentMethodId, setPaymentMethodId] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const isBorrowed = debt.direction === "borrowed";

  const inputClass =
    "min-h-12 w-full rounded-2xl bg-white px-4 text-sm text-ink outline-none transition placeholder:text-ink-faint focus:ring-2 focus:ring-brand/20 disabled:cursor-not-allowed disabled:opacity-60";

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (loading) return;

    setError("");

    try {
      const amountMinor = toMinorUnits(amount, debt.currency);

      if (!Number.isSafeInteger(amountMinor) || amountMinor <= 0) {
        throw new Error("Enter a valid repayment amount.");
      }

      if (amountMinor > debt.outstanding_minor) {
        throw new Error("Repayment cannot exceed the outstanding balance.");
      }

      if (!paymentDate || paymentDate > today) {
        throw new Error("Payment date cannot be in the future.");
      }

      setLoading(true);

      // Reuse the same key when retrying an unsuccessful request.
      idempotencyKeyRef.current ??= crypto.randomUUID();

      const response = await fetch(`/api/debts/${debt.id}/repayments`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          amountMinor,
          currency: debt.currency,
          paymentDate,
          paymentMethodId: paymentMethodId || null,
          categoryId: categoryId || null,
          note: note.trim(),
          idempotencyKey: idempotencyKeyRef.current,
        }),
      });

      const result = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(
          result?.error?.message ||
            result?.error ||
            "Unable to record repayment. Please try again.",
        );
      }

      // A successful submission is complete. Do not reuse this key.
      idempotencyKeyRef.current = null;
      await queryClient.invalidateQueries({ queryKey: budgetKeys.all });

      router.push(`/debts/${debt.id}`);
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-6">
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <label
            htmlFor="repayment-amount"
            className="text-sm font-semibold text-ink"
          >
            Repayment amount
          </label>

          <span className="rounded-chip bg-white px-2.5 py-1 text-[10px] font-semibold text-ink-soft">
            {debt.currency}
          </span>
        </div>

        <div className="rounded-2xl bg-white p-4 transition focus-within:ring-2 focus-within:ring-brand/20">
          <div className="flex items-center gap-2">
            <span className="text-2xl font-semibold text-ink-faint">
              {debt.currency === "USD" ? "$" : "៛"}
            </span>

            <input
              id="repayment-amount"
              required
              type="number"
              inputMode="decimal"
              min={debt.currency === "USD" ? "0.01" : "1"}
              max={
                debt.currency === "USD"
                  ? (debt.outstanding_minor / 100).toFixed(2)
                  : debt.outstanding_minor
              }
              step={debt.currency === "USD" ? "0.01" : "1"}
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              placeholder="0.00"
              disabled={loading}
              className="min-w-0 flex-1 bg-transparent text-3xl font-bold text-ink outline-none placeholder:text-ink-faint"
            />
          </div>

          <p className="mt-3 text-xs text-ink-soft">
            Maximum repayment:{" "}
            <span className="font-semibold text-ink">
              {formatMoney(debt.outstanding_minor, debt.currency)}
            </span>
          </p>
        </div>
      </section>

      <FormField label="Payment date">
        <input
          required
          type="date"
          value={paymentDate}
          max={today}
          onChange={(event) => setPaymentDate(event.target.value)}
          disabled={loading}
          className={inputClass}
        />
      </FormField>

      <FormField label="Payment method">
        <select
          value={paymentMethodId}
          onChange={(event) => setPaymentMethodId(event.target.value)}
          disabled={loading}
          className={inputClass}
        >
          <option value="">Select payment method</option>

          {paymentMethods.map((method) => (
            <option key={method.id} value={method.id}>
              {method.name}
            </option>
          ))}
        </select>
      </FormField>

      <FormField label="Transaction category">
        <select
          value={categoryId}
          onChange={(event) => setCategoryId(event.target.value)}
          disabled={loading}
          className={inputClass}
        >
          <option value="">No category</option>

          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>

        <p className="text-xs text-ink-faint">
          {isBorrowed
            ? "Repaying borrowed money is recorded as an expense."
            : "Receiving lent money is recorded as income."}
        </p>
      </FormField>

      <FormField label="Note (optional)">
        <textarea
          value={note}
          onChange={(event) => setNote(event.target.value)}
          maxLength={1000}
          rows={3}
          disabled={loading}
          className={`${inputClass} min-h-24 resize-y py-3`}
          placeholder="Add a note about this repayment..."
        />

        <p className="text-right text-[11px] text-ink-faint">
          {note.length}/1000
        </p>
      </FormField>

      {error && (
        <div
          role="alert"
          className="rounded-2xl bg-pastel-rose px-4 py-3 text-xs text-red-700"
        >
          {error}
        </div>
      )}

      <div className="space-y-3 border-t border-line pt-4">
        <button
          type="submit"
          disabled={loading || debt.outstanding_minor <= 0}
          className="flex min-h-11 w-full items-center justify-center gap-2 rounded-chip bg-ink px-4 text-sm font-semibold text-white transition-transform active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? (
            <>
              <span className="size-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
              Recording repayment...
            </>
          ) : (
            "Confirm repayment"
          )}
        </button>

        <p className="text-center text-[11px] leading-5 text-ink-faint">
          Your debt balance will be updated after the repayment is successfully recorded.
        </p>
      </div>
    </form>
  );
}
