
import Link from "next/link";
import { notFound } from "next/navigation";

import { DebtStatusBadge } from "@/components/debts/debt-status";
import { RepaymentHistory } from "@/components/debts/repayment-history";
import { formatMoney } from "@/lib/debts/debt-format";
import {
  getDebtById,
  getRepayments,
} from "@/lib/debts/debt-service";
import { createSupabaseServerClient } from "@/lib/supabase/server-client";

export default async function DebtDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createSupabaseServerClient();

  let debt;
  let payments;

  try {
    debt = await getDebtById(supabase, id);
    payments = await getRepayments(supabase, id);
  } catch {
    notFound();
  }

  const originalAmount = Number(debt.original_amount_minor);
  const totalPaid = Number(debt.total_paid_minor);
  const outstanding = Number(debt.outstanding_minor);

  const progress =
    originalAmount > 0
      ? Math.min(100, Math.max(0, (totalPaid / originalAmount) * 100))
      : 0;

  const canRepay =
    debt.computed_status !== "paid" &&
    debt.computed_status !== "cancelled";

  const isBorrowed = debt.direction === "borrowed";

  const dueDate = debt.due_date
    ? new Intl.DateTimeFormat("en-GB", {
        day: "numeric",
        month: "long",
        year: "numeric",
        timeZone: "UTC",
      }).format(new Date(`${debt.due_date}T00:00:00Z`))
    : null;

  return (
    <main className="mx-auto min-h-screen w-full max-w-3xl space-y-6 px-4 py-5 pb-12 sm:px-6 sm:py-8">
      {/* Back navigation */}
      <Link
        href="/debts"
        className="inline-flex min-h-10 items-center gap-2 text-sm font-medium text-gray-500 transition hover:text-gray-950"
      >
        <span aria-hidden="true">←</span>
        Back to debts
      </Link>

      {/* Debt identity */}
      <header className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <div
            className={`flex size-12 shrink-0 items-center justify-center rounded-2xl text-lg font-bold ${
              isBorrowed
                ? "bg-blue-50 text-blue-700"
                : "bg-emerald-50 text-emerald-700"
            }`}
          >
            {debt.person_name.trim().charAt(0).toUpperCase() || "?"}
          </div>

          <div className="min-w-0">
            <p className="text-xs font-medium text-gray-500">
              {isBorrowed ? "Money I Owe" : "Money Owed to Me"}
            </p>

            <h1 className="mt-1 truncate text-xl font-bold tracking-tight text-gray-950 sm:text-2xl">
              {debt.person_name}
            </h1>
          </div>
        </div>

        <DebtStatusBadge status={debt.computed_status} />
      </header>

      {/* Balance overview */}
      <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="p-5 sm:p-7">
          <p className="text-sm font-medium text-gray-500">
            Outstanding balance
          </p>

          <p className="mt-2 break-words text-3xl font-bold tracking-tight text-gray-950 sm:text-4xl">
            {formatMoney(outstanding, debt.currency)}
          </p>

          <div className="mt-6 grid grid-cols-2 gap-3">
            <div className="rounded-xl bg-gray-50 p-3 sm:p-4">
              <p className="text-xs text-gray-500">Original amount</p>
              <p className="mt-1 break-words text-sm font-semibold text-gray-900">
                {formatMoney(originalAmount, debt.currency)}
              </p>
            </div>

            <div className="rounded-xl bg-emerald-50/70 p-3 sm:p-4">
              <p className="text-xs text-emerald-700">Total repaid</p>
              <p className="mt-1 break-words text-sm font-semibold text-emerald-800">
                {formatMoney(totalPaid, debt.currency)}
              </p>
            </div>
          </div>

          {/* Repayment progress */}
          <div className="mt-7">
            <div className="mb-2 flex items-center justify-between gap-3">
              <p className="text-sm font-semibold text-gray-800">
                Repayment progress
              </p>
              <p className="text-sm font-bold tabular-nums text-gray-950">
                {Math.round(progress)}%
              </p>
            </div>

            <div
              className="h-2.5 overflow-hidden rounded-full bg-gray-100"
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
        </div>

        {/* Debt metadata */}
        <div className="flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-gray-100 bg-gray-50/70 px-5 py-4 sm:px-7">
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <span className="text-gray-400">◷</span>
            <span>{dueDate ? `Due ${dueDate}` : "No due date"}</span>
          </div>

          <div className="text-sm text-gray-500">
            {debt.currency}
          </div>
        </div>
      </section>

      {/* Note */}
      {debt.note && (
        <section className="rounded-2xl border border-gray-100 bg-white p-5">
          <h2 className="text-sm font-semibold text-gray-900">
            Notes
          </h2>
          <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-gray-600">
            {debt.note}
          </p>
        </section>
      )}

      {/* Repayment action */}
      {canRepay && (
        <Link
          href={`/debts/${id}/repay`}
          className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 active:scale-[0.99]"
        >
          <span aria-hidden="true">+</span>
          Record repayment
        </Link>
      )}

      {/* Repayment history */}
      <section className="space-y-3">
        <div>
          <h2 className="text-lg font-bold tracking-tight text-gray-950">
            Repayment history
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Track all payments made toward this debt.
          </p>
        </div>

        <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white px-4 sm:px-5">
          <RepaymentHistory payments={payments} />
        </div>
      </section>
    </main>
  );
}
