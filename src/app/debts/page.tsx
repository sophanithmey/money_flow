
import Link from "next/link";

import { DebtList } from "@/components/debts/debt-list";
import { formatMoney } from "@/lib/debts/debt-format";
import { getDebts } from "@/lib/debts/debt-service";
import { createSupabaseServerClient } from "@/lib/supabase/server-client";

type Currency = "USD" | "KHR";

export default async function DebtsPage() {
  const supabase = await createSupabaseServerClient();
  const debts = await getDebts(supabase);

  const borrowed = debts.filter((debt) => debt.direction === "borrowed");
  const lent = debts.filter((debt) => debt.direction === "lent");

  const sum = (items: typeof debts, currency: Currency) =>
    items
      .filter((item) => item.currency === currency)
      .reduce((total, item) => total + item.outstanding_minor, 0);

  const borrowedUsd = sum(borrowed, "USD");
  const borrowedKhr = sum(borrowed, "KHR");
  const lentUsd = sum(lent, "USD");
  const lentKhr = sum(lent, "KHR");

  return (
    <main className="mx-auto w-full max-w-6xl space-y-6 px-4 py-5 pb-10 sm:px-6 sm:py-8">
      {/* Page header */}
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-blue-600">
            MoneyFlow
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-gray-950 sm:text-3xl">
            Debt Manager
          </h1>
          <p className="max-w-md text-sm leading-6 text-gray-500">
            Keep track of money you owe and money others owe you.
          </p>
        </div>

        <Link
          href="/debts/new"
          className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 active:scale-[0.98] sm:w-auto"
        >
          <span className="text-lg leading-none">+</span>
          Add debt
        </Link>
      </header>

      {/* Financial overview */}
      <section aria-label="Debt overview" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        <SummaryCard
          title="I owe"
          description="Money borrowed from others"
          usd={borrowedUsd}
          khr={borrowedKhr}
          theme="blue"
        />

        <SummaryCard
          title="Owed to me"
          description="Money lent to others"
          usd={lentUsd}
          khr={lentKhr}
          theme="green"
        />

        <SummaryCard
          title="Net balance"
          description="Money owed to me minus money I owe"
          usd={lentUsd - borrowedUsd}
          khr={lentKhr - borrowedKhr}
          theme="purple"
        />
      </section>

      {/* Debt records */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold tracking-tight text-gray-950">
              Your debts
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              {debts.length} {debts.length === 1 ? "record" : "records"} total
            </p>
          </div>
        </div>

        <DebtList initialDebts={debts} />
      </section>
    </main>
  );
}

function SummaryCard({
  title,
  description,
  usd,
  khr,
  theme,
}: {
  title: string;
  description: string;
  usd: number;
  khr: number;
  theme: "blue" | "green" | "purple";
}) {
  const styles = {
    blue: {
      icon: "↗",
      iconBg: "bg-blue-100 text-blue-700",
      border: "border-blue-100",
    },
    green: {
      icon: "↙",
      iconBg: "bg-emerald-100 text-emerald-700",
      border: "border-emerald-100",
    },
    purple: {
      icon: "⇄",
      iconBg: "bg-violet-100 text-violet-700",
      border: "border-violet-100",
    },
  }[theme];

  return (
    <article
      className={`rounded-2xl border ${styles.border} bg-white p-4 shadow-sm sm:p-5`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className="mt-1 text-xs text-gray-400">{description}</p>
        </div>

        <div
          className={`flex size-10 shrink-0 items-center justify-center rounded-xl text-lg font-semibold ${styles.iconBg}`}
          aria-hidden="true"
        >
          {styles.icon}
        </div>
      </div>

      <div className="mt-5 space-y-1">
        <p className="text-2xl font-bold tracking-tight text-gray-950 sm:text-3xl">
          {formatMoney(usd, "USD")}
        </p>
        <p className="text-sm font-medium text-gray-500">
          {formatMoney(khr, "KHR")}
        </p>
      </div>
    </article>
  );
}
