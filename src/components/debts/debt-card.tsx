
import Link from "next/link";

import type { Debt } from "@/lib/debts/debt-types";
import { formatMoney } from "@/lib/debts/debt-format";
import { DebtStatusBadge } from "./debt-status";

export function DebtCard({ debt }: { debt: Debt }) {
  const originalAmount = Number(debt.original_amount_minor);
  const totalPaid = Number(debt.total_paid_minor);
  const outstanding = Number(debt.outstanding_minor);

  const progress =
    originalAmount > 0
      ? Math.min(100, Math.max(0, (totalPaid / originalAmount) * 100))
      : 0;

  const isBorrowed = debt.direction === "borrowed";

  const dueDate = debt.due_date
    ? new Intl.DateTimeFormat("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
        timeZone: "UTC",
      }).format(new Date(`${debt.due_date}T00:00:00Z`))
    : null;

  return (
    <Link
      href={`/debts/${debt.id}`}
      className="group block rounded-2xl border border-gray-100 bg-white p-4 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-md active:scale-[0.99] sm:p-5"
    >
      {/* Person and status */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <div
            className={`flex size-11 shrink-0 items-center justify-center rounded-xl text-sm font-bold ${
              isBorrowed
                ? "bg-blue-50 text-blue-700"
                : "bg-emerald-50 text-emerald-700"
            }`}
          >
            {debt.person_name.trim().charAt(0).toUpperCase() || "?"}
          </div>

          <div className="min-w-0">
            <h3 className="truncate font-semibold text-gray-950">
              {debt.person_name}
            </h3>
            <p className="mt-0.5 text-xs text-gray-500">
              {isBorrowed ? "You borrowed" : "You lent"}
            </p>
          </div>
        </div>

        <div className="shrink-0">
          <DebtStatusBadge status={debt.computed_status} />
        </div>
      </div>

      {/* Outstanding balance */}
      <div className="mt-5 rounded-xl bg-gray-50 px-4 py-3">
        <p className="text-xs font-medium text-gray-500">
          Outstanding balance
        </p>

        <p className="mt-1 break-words text-2xl font-bold tracking-tight text-gray-950">
          {formatMoney(outstanding, debt.currency)}
        </p>

        <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-gray-500">
          <span>Original: {formatMoney(originalAmount, debt.currency)}</span>
          <span className="text-gray-300">•</span>
          <span className="text-emerald-700">
            Paid: {formatMoney(totalPaid, debt.currency)}
          </span>
        </div>
      </div>

      {/* Repayment progress */}
      <div className="mt-5">
        <div className="mb-2 flex items-center justify-between gap-2">
          <span className="text-xs font-medium text-gray-600">
            Repayment progress
          </span>
          <span className="text-xs font-semibold tabular-nums text-gray-900">
            {Math.round(progress)}%
          </span>
        </div>

        <div
          className="h-2 overflow-hidden rounded-full bg-gray-100"
          role="progressbar"
          aria-label="Repayment progress"
          aria-valuenow={Math.round(progress)}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div
            className={`h-full rounded-full transition-all duration-500 ${
              isBorrowed ? "bg-blue-500" : "bg-emerald-500"
            }`}
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Footer */}
      <div className="mt-4 flex items-center justify-between gap-3 border-t border-gray-100 pt-3">
        <div className="flex min-w-0 items-center gap-2 text-xs text-gray-500">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            className="size-4 shrink-0"
            aria-hidden="true"
          >
            <rect x="3" y="5" width="18" height="16" rx="2" />
            <path d="M16 3v4M8 3v4M3 10h18" />
          </svg>

          <span className="truncate">
            {dueDate ? `Due ${dueDate}` : "No due date"}
          </span>
        </div>

        <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-blue-600 transition group-hover:text-blue-700">
          Details
          <span aria-hidden="true">→</span>
        </span>
      </div>
    </Link>
  );
}
