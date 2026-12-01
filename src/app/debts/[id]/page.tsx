
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CalendarDays, Plus } from "lucide-react";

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
    <div className="flex flex-col gap-4 pt-4 pb-6">
      <header className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <Link
            href="/debts"
            aria-label="Back to debts"
            className="flex size-9 shrink-0 items-center justify-center rounded-full bg-surface text-ink"
          >
            <ArrowLeft className="size-4" />
          </Link>

          <div className="flex min-w-0 items-center gap-2.5">
            <div
              className={`flex size-9 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
                isBorrowed ? "bg-pastel-rose text-ink" : "bg-pastel-mint text-ink"
              }`}
            >
              {debt.person_name.trim().charAt(0).toUpperCase() || "?"}
            </div>

            <div className="min-w-0">
              <p className="text-[11px] text-ink-soft">
                {isBorrowed ? "Money I owe" : "Money owed to me"}
              </p>
              <h1 className="truncate text-lg font-bold text-ink">
                {debt.person_name}
              </h1>
            </div>
          </div>
        </div>

        <DebtStatusBadge status={debt.computed_status} />
      </header>

      <section className="rounded-card bg-surface p-4">
        <p className="text-xs text-ink-soft">Outstanding balance</p>
        <p className="mt-1 break-words text-3xl font-bold text-ink">
            {formatMoney(outstanding, debt.currency)}
          </p>

        <div className="mt-4 grid grid-cols-2 gap-3">
            <div className="rounded-2xl bg-white p-3">
              <p className="text-xs text-ink-soft">Original amount</p>
              <p className="mt-1 break-words text-sm font-semibold text-ink">
                {formatMoney(originalAmount, debt.currency)}
              </p>
            </div>

            <div className="rounded-2xl bg-pastel-mint p-3">
              <p className="text-xs text-ink-soft">Total repaid</p>
              <p className="mt-1 break-words text-sm font-semibold text-ink">
                {formatMoney(totalPaid, debt.currency)}
              </p>
            </div>
          </div>

        <div className="mt-4">
          <div className="mb-2 flex items-center justify-between gap-3">
            <p className="text-xs font-medium text-ink-soft">Repayment progress</p>
            <p className="text-xs font-bold tabular-nums text-ink">{Math.round(progress)}%</p>
          </div>

          <div
            className="h-2 overflow-hidden rounded-full bg-white"
            role="progressbar"
            aria-label="Repayment progress"
            aria-valuenow={Math.round(progress)}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                isBorrowed ? "bg-brand" : "bg-green-600"
              }`}
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-line pt-3 text-xs text-ink-soft">
          <span className="inline-flex items-center gap-1.5">
            <CalendarDays className="size-3.5" />
            {dueDate ? `Due ${dueDate}` : "No due date"}
          </span>
          <span>{debt.currency}</span>
        </div>
      </section>

      {debt.note && (
        <section className="rounded-card bg-surface p-4">
          <h2 className="text-sm font-semibold text-ink">Notes</h2>
          <p className="mt-2 whitespace-pre-wrap text-xs leading-relaxed text-ink-soft">
            {debt.note}
          </p>
        </section>
      )}

      {canRepay && (
        <Link
          href={`/debts/${id}/repay`}
          className="flex min-h-11 w-full items-center justify-center gap-1.5 rounded-chip bg-ink px-4 text-sm font-semibold text-white transition-transform active:scale-[0.99]"
        >
          <Plus className="size-4" />
          Record repayment
        </Link>
      )}

      <section className="space-y-3">
        <div>
          <h2 className="text-sm font-semibold text-ink">Repayment history</h2>
        </div>

        <div className="rounded-card bg-surface px-4">
          <RepaymentHistory payments={payments} />
        </div>
      </section>
    </div>
  );
}
