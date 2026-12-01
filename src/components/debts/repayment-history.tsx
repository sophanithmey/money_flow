
import { formatMoney } from "@/lib/debts/debt-format";
import type { DebtPayment } from "@/lib/debts/debt-types";
import { ArrowDownLeft, Check } from "lucide-react";

export function RepaymentHistory({
  payments,
}: {
  payments: DebtPayment[];
}) {
  if (!payments.length) {
    return (
      <div className="flex flex-col items-center py-8 text-center">
        <div className="flex size-11 items-center justify-center rounded-full bg-pastel-sky text-ink">
          <ArrowDownLeft className="size-5" />
        </div>

        <p className="mt-3 text-sm font-semibold text-ink">
          No repayments yet
        </p>

        <p className="mt-1 max-w-xs text-xs leading-relaxed text-ink-soft">
          Your repayment activity will appear here once a payment is recorded.
        </p>
      </div>
    );
  }

  return (
    <div className="divide-y divide-line">
      {payments.map((payment) => {
        const date = new Intl.DateTimeFormat("en-GB", {
          day: "numeric",
          month: "short",
          year: "numeric",
          timeZone: "UTC",
        }).format(new Date(`${payment.payment_date}T00:00:00Z`));

        return (
          <article
            key={payment.id}
            className="flex items-center justify-between gap-3 py-4"
          >
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-pastel-mint text-ink">
                <Check className="size-4" />
              </div>

              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-ink">
                  {payment.note?.trim() || "Debt repayment"}
                </p>

                <p className="mt-1 text-xs text-ink-soft">
                  {date}
                </p>

                {payment.transaction_id && (
                  <p className="mt-1 text-[11px] text-ink-faint">
                    Transaction #{payment.transaction_id.slice(0, 8)}
                  </p>
                )}
              </div>
            </div>

            <div className="shrink-0 text-right">
              <p className="text-sm font-bold tabular-nums text-green-700">
                +{formatMoney(payment.amount_minor, payment.currency)}
              </p>
              <p className="mt-1 text-[10px] font-medium text-ink-faint">
                Repaid
              </p>
            </div>
          </article>
        );
      })}
    </div>
  );
}
