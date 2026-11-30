
import { formatMoney } from "@/lib/debts/debt-format";
import type { DebtPayment } from "@/lib/debts/debt-types";

export function RepaymentHistory({
  payments,
}: {
  payments: DebtPayment[];
}) {
  if (!payments.length) {
    return (
      <div className="flex flex-col items-center px-4 py-10 text-center">
        <div className="flex size-12 items-center justify-center rounded-2xl bg-gray-100 text-xl text-gray-400">
          ↗
        </div>

        <p className="mt-3 text-sm font-semibold text-gray-900">
          No repayments yet
        </p>

        <p className="mt-1 max-w-xs text-xs leading-5 text-gray-500">
          Your repayment activity will appear here once a payment is recorded.
        </p>
      </div>
    );
  }

  return (
    <div className="divide-y divide-gray-100">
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
              <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  className="size-5"
                  aria-hidden="true"
                >
                  <path
                    d="m5 12 4 4L19 6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>

              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-gray-900">
                  {payment.note?.trim() || "Debt repayment"}
                </p>

                <p className="mt-1 text-xs text-gray-500">
                  {date}
                </p>

                {payment.transaction_id && (
                  <p className="mt-1 text-[11px] text-gray-400">
                    Transaction #{payment.transaction_id.slice(0, 8)}
                  </p>
                )}
              </div>
            </div>

            <div className="shrink-0 text-right">
              <p className="text-sm font-bold tabular-nums text-emerald-700">
                +{formatMoney(payment.amount_minor, payment.currency)}
              </p>
              <p className="mt-1 text-[10px] font-medium text-gray-400">
                Repaid
              </p>
            </div>
          </article>
        );
      })}
    </div>
  );
}
