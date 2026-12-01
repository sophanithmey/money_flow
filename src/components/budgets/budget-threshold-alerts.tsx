"use client";

import { useEffect, useState } from "react";
import { AlertTriangle, X } from "lucide-react";
import type { BudgetOverview } from "@/types/budget";

type AlertTarget = {
  id: string;
  label: string;
  spent: number;
  limit: number;
};

function getAlert(target: AlertTarget) {
  if (target.spent > target.limit) return "over";
  if (target.spent === target.limit) return "at";
  if (BigInt(target.spent) * 100n >= BigInt(target.limit) * 80n) return "near";
  return null;
}

export function BudgetThresholdAlerts({
  overview,
  currentMonth,
}: {
  overview: BudgetOverview;
  currentMonth: string;
}) {
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    if (overview.month !== currentMonth) {
      const frame = window.requestAnimationFrame(() => setMessage(null));
      return () => window.cancelAnimationFrame(frame);
    }

    const targets: AlertTarget[] = [];
    if (overview.totalBudget) {
      targets.push({
        id: overview.totalBudget.id,
        label: "Monthly budget",
        spent: overview.totalSpentMinor,
        limit: overview.totalBudget.amountMinor,
      });
    }
    for (const summary of overview.categorySummaries) {
      if (summary.budget) {
        targets.push({
          id: summary.budget.id,
          label: summary.categoryName,
          spent: summary.actualMinor,
          limit: summary.budget.amountMinor,
        });
      }
    }

    const alerts: string[] = [];
    for (const target of targets) {
      const level = getAlert(target);
      if (!level) continue;

      const levels =
        level === "over"
          ? ["near", "at", "over"]
          : level === "at"
            ? ["near", "at"]
            : ["near"];
      const key = `moneyflow:budget-alerts:${overview.month}:${target.id}`;
      let seen: string[] = [];
      try {
        const stored = window.localStorage.getItem(key);
        const parsed: unknown = stored ? JSON.parse(stored) : [];
        if (Array.isArray(parsed)) {
          seen = parsed.filter((item): item is string => typeof item === "string");
        }
      } catch (storageError) {
        console.warn("Could not read budget alert history", storageError);
      }

      if (seen.includes(level)) continue;
      alerts.push(
        level === "over"
          ? `${target.label} is over its limit`
          : level === "at"
            ? `${target.label} reached its limit`
            : `${target.label} has used 80% of its limit`,
      );
      const updated = Array.from(new Set([...seen, ...levels]));
      try {
        window.localStorage.setItem(key, JSON.stringify(updated));
      } catch (storageError) {
        console.warn("Could not save budget alert history", storageError);
      }
    }

    const nextMessage = alerts.length
      ? alerts.length > 2
        ? `${alerts.slice(0, 2).join("; ")}; and ${alerts.length - 2} more`
        : alerts.join("; ")
      : null;
    const frame = window.requestAnimationFrame(() => setMessage(nextMessage));
    return () => window.cancelAnimationFrame(frame);
  }, [overview, currentMonth]);

  if (!message) return null;
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex items-start gap-2 rounded-2xl bg-pastel-butter px-3.5 py-3 text-xs text-ink"
    >
      <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      <p className="min-w-0 flex-1">{message}</p>
      <button
        type="button"
        onClick={() => setMessage(null)}
        aria-label="Dismiss budget alert"
        className="flex size-11 shrink-0 items-center justify-center rounded-full text-ink-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
      >
        <X className="size-3.5" aria-hidden="true" />
      </button>
    </div>
  );
}
