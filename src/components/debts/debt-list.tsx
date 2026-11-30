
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
    <section className="space-y-4">
      {/* Debt filters */}
      <div className="rounded-2xl border border-gray-100 bg-gray-50/80 p-1.5">
        <DebtTabs value={tab} onChange={setTab} />
      </div>

      {/* List heading */}
      <div className="flex items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold text-gray-950">
            {isBorrowed ? "Money I Owe" : "Money Owed to Me"}
          </h3>
          <p className="mt-0.5 text-xs text-gray-500">
            {isBorrowed
              ? "Track your borrowed money and repayments"
              : "Track money you've lent to others"}
          </p>
        </div>

        <span className="shrink-0 rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-600">
          {activeCount} {activeCount === 1 ? "record" : "records"}
        </span>
      </div>

      {/* Debt records */}
      {debts.length > 0 ? (
        <div className="grid grid-cols-1 gap-3 sm:gap-4 lg:grid-cols-2">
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
    <div className="flex flex-col items-center rounded-2xl border border-dashed border-gray-200 bg-white px-5 py-12 text-center sm:py-16">
      <div className="flex size-14 items-center justify-center rounded-2xl bg-blue-50 text-2xl text-blue-600">
        {isBorrowed ? "↗" : "↙"}
      </div>

      <h4 className="mt-4 text-base font-semibold text-gray-900">
        {isBorrowed ? "No borrowed money" : "No money lent yet"}
      </h4>

      <p className="mt-1 max-w-xs text-sm leading-6 text-gray-500">
        {isBorrowed
          ? "You haven't recorded any money borrowed from others."
          : "You haven't recorded any money lent to other people."}
      </p>

      <Link
        href="/debts/new"
        className="mt-5 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 text-sm font-semibold text-white transition hover:bg-blue-700 active:scale-[0.98]"
      >
        <span className="text-lg leading-none">+</span>
        Add debt
      </Link>
    </div>
  );
}
