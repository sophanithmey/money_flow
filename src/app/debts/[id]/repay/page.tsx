
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";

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
    <div className="flex flex-col gap-4 pt-4 pb-6">
      <header className="flex items-center gap-2.5">
        <Link
          href={`/debts/${id}`}
          aria-label="Back to debt"
          className="flex size-9 shrink-0 items-center justify-center rounded-full bg-surface text-ink"
        >
          <ArrowLeft className="size-4" />
        </Link>
        <div>
          <h1 className="text-xl font-bold text-ink">Record repayment</h1>
          <p className="text-xs text-ink-soft">Update the outstanding balance</p>
        </div>
      </header>

      <section className="rounded-card bg-pastel-mint p-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <div
              className="flex size-10 shrink-0 items-center justify-center rounded-full bg-white/70 font-bold text-ink"
            >
              {debt.person_name.trim().charAt(0).toUpperCase() || "?"}
            </div>

            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-ink">
                {debt.person_name}
              </p>
              <p className="mt-0.5 text-xs text-ink-soft">
                {isBorrowed ? "You are repaying" : "You are collecting"}
              </p>
            </div>
          </div>

          <span className="shrink-0 rounded-chip bg-white/70 px-2.5 py-1 text-[10px] font-semibold text-ink-soft">
            {debt.currency}
          </span>
        </div>

        <div className="mt-4 border-t border-white/70 pt-3">
          <p className="text-xs text-ink-soft">Remaining balance</p>
          <p className="mt-1 text-2xl font-bold text-ink">
            {formatMoney(debt.outstanding_minor, debt.currency)}
          </p>
        </div>
      </section>

      <section className="rounded-card bg-surface p-4">
        <RepaymentForm
          debt={debt}
          paymentMethods={methods}
          categories={categories}
        />
      </section>
    </div>
  );
}
