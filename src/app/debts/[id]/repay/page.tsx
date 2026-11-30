
import Link from "next/link";
import { notFound } from "next/navigation";

import { RepaymentForm } from "@/components/debts/repayment-form";
import { formatMoney } from "@/lib/debts/debt-format";
import { getDebtById } from "@/lib/debts/debt-service";
import { createSupabaseServerClient } from "@/lib/supabase/server-client";

export default async function RepayDebtPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createSupabaseServerClient();

  let debt;

  try {
    debt = await getDebtById(supabase, id);
  } catch {
    notFound();
  }

  if (
    debt.computed_status === "paid" ||
    debt.computed_status === "cancelled"
  ) {
    notFound();
  }

  const [methodsResult, categoriesResult] = await Promise.all([
    supabase
      .from("payment_methods")
      .select("id, name")
      .order("sort_order"),

    supabase
      .from("categories")
      .select("id, name")
      .eq("kind", debt.direction === "borrowed" ? "expense" : "income")
      .order("sort_order"),
  ]);

  if (methodsResult.error || categoriesResult.error) {
    throw new Error("Unable to load repayment options.");
  }

  const methods = methodsResult.data ?? [];
  const categories = categoriesResult.data ?? [];

  const isBorrowed = debt.direction === "borrowed";

  return (
    <main className="mx-auto min-h-screen w-full max-w-2xl space-y-6 px-4 py-5 pb-12 sm:px-6 sm:py-8">
      {/* Back navigation */}
      <Link
        href={`/debts/${id}`}
        className="inline-flex min-h-10 items-center gap-2 text-sm font-medium text-gray-500 transition hover:text-gray-950"
      >
        <span aria-hidden="true">←</span>
        Back to debt
      </Link>

      {/* Heading */}
      <header className="space-y-2">
        <div className="flex size-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            className="size-6"
            aria-hidden="true"
          >
            <path
              d="M5 12h14M13 6l6 6-6 6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        <h1 className="text-2xl font-bold tracking-tight text-gray-950 sm:text-3xl">
          Record repayment
        </h1>

        <p className="text-sm leading-6 text-gray-500">
          Record a payment for this debt and keep your balance up to date.
        </p>
      </header>

      {/* Debt summary */}
      <section className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:p-5">
        <div className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <div
              className={`flex size-10 shrink-0 items-center justify-center rounded-xl font-semibold ${
                isBorrowed
                  ? "bg-blue-50 text-blue-700"
                  : "bg-emerald-50 text-emerald-700"
              }`}
            >
              {debt.person_name.trim().charAt(0).toUpperCase() || "?"}
            </div>

            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-gray-950">
                {debt.person_name}
              </p>
              <p className="mt-0.5 text-xs text-gray-500">
                {isBorrowed ? "You are repaying" : "You are collecting"}
              </p>
            </div>
          </div>

          <span className="shrink-0 rounded-full bg-gray-100 px-3 py-1 text-[11px] font-semibold text-gray-600">
            {debt.currency}
          </span>
        </div>

        <div className="mt-5 border-t border-gray-100 pt-4">
          <p className="text-xs font-medium text-gray-500">
            Remaining balance
          </p>

          <p className="mt-1 text-2xl font-bold tracking-tight text-gray-950">
            {formatMoney(debt.outstanding_minor, debt.currency)}
          </p>
        </div>
      </section>

      {/* Repayment form */}
      <section className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:p-6">
        <div className="mb-6">
          <h2 className="text-base font-semibold text-gray-950">
            Payment details
          </h2>
          <p className="mt-1 text-xs text-gray-500">
            Enter the amount and payment information.
          </p>
        </div>

        <RepaymentForm
          debt={debt}
          paymentMethods={methods}
          categories={categories}
        />
      </section>
    </main>
  );
}
