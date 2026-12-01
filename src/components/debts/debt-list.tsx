
"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

import type { Debt } from "@/lib/debts/debt-types";
import { DebtCard } from "./debt-card";
import { DebtTabs } from "./debt-tabs";

type DebtDirection = "borrowed" | "lent";

export function DebtList({
  initialDebts,
}: {
  initialDebts: Debt[];
}) {
  const [tab, setTab] = useState<DebtDirection>("borrowed");

  const debts = useMemo(
    () => initialDebts.filter((debt) => debt.direction === tab),
    [initialDebts, tab],
  );

  const borrowedCount = initialDebts.filter(
    (debt) => debt.direction === "borrowed",
  ).length;

  const lentCount = initialDebts.filter(
    (debt) => debt.direction === "lent",
  ).length;

  const activeCount = tab === "borrowed" ? borrowedCount : lentCount;

  const isBorrowed = tab === "borrowed";

  return (
    <section className="space-y-3">
      <DebtTabs value={tab} onChange={setTab} />

      <div className="flex items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-ink">
            {isBorrowed ? "Money I Owe" : "Money Owed to Me"}
          </h3>
        </div>

        <span className="shrink-0 rounded-chip bg-surface px-2.5 py-1 text-[10px] font-semibold text-ink-soft">
          {activeCount} {activeCount === 1 ? "record" : "records"}
        </span>
      </div>

      {debts.length > 0 ? (
        <div className="flex flex-col gap-2.5">
          {debts.map((debt) => (
            <DebtCard key={debt.id} debt={debt} />
          ))}
        </div>
      ) : (
        <EmptyState direction={tab} />
      )}
    </section>
  );
}

function EmptyState({
  direction,
}: {
  direction: DebtDirection;
}) {
  const isBorrowed = direction === "borrowed";

  return (
    <div className="flex flex-col items-center rounded-card bg-surface px-5 py-10 text-center">
      <div className="flex size-11 items-center justify-center rounded-full bg-pastel-sky text-lg text-ink">
        {isBorrowed ? "I" : "O"}
      </div>

      <h4 className="mt-3 text-sm font-semibold text-ink">
        {isBorrowed ? "No borrowed money" : "No money lent yet"}
      </h4>

      <p className="mt-1 max-w-xs text-xs leading-relaxed text-ink-soft">
        {isBorrowed
          ? "You haven't recorded any money borrowed from others."
          : "You haven't recorded any money lent to other people."}
      </p>

      <Link
        href="/debts/new"
        className="mt-4 inline-flex min-h-9 items-center justify-center gap-1.5 rounded-chip bg-ink px-4 text-xs font-semibold text-white transition-transform active:scale-95"
      >
        <span className="text-lg leading-none">+</span>
        Add debt
      </Link>
    </div>
  );
}
