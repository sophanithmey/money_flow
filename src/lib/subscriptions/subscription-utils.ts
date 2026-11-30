import { addDays, parseIsoDate, toIsoDate } from "../insights/date-utils";
import type {
  BillingCycle,
  Subscription,
  SubscriptionCostSummary,
} from "../../types/subscription";
import type { CurrencyCode } from "../../types/transaction";

function addMonthsClamped(isoDate: string, months: number): string {
  const date = parseIsoDate(isoDate);
  const originalDay = date.getDate();
  const targetMonthIndex = date.getMonth() + months;
  const targetYear = date.getFullYear() + Math.floor(targetMonthIndex / 12);
  const normalizedMonth = ((targetMonthIndex % 12) + 12) % 12;
  const maxDayInTarget = new Date(targetYear, normalizedMonth + 1, 0).getDate();
  const clampedDay = Math.min(originalDay, maxDayInTarget);
  return toIsoDate(new Date(targetYear, normalizedMonth, clampedDay));
}

export function advanceBillingDate(
  currentDate: string,
  cycle: BillingCycle,
  customIntervalDays?: number | null,
): string {
  switch (cycle) {
    case "weekly":
      return addDays(currentDate, 7);
    case "monthly":
      return addMonthsClamped(currentDate, 1);
    case "quarterly":
      return addMonthsClamped(currentDate, 3);
    case "yearly":
      return addMonthsClamped(currentDate, 12);
    case "custom": {
      const days =
        customIntervalDays && customIntervalDays > 0 ? customIntervalDays : 30;
      return addDays(currentDate, days);
    }
  }
}

export function getCycleLabel(
  cycle: BillingCycle,
  customIntervalDays?: number | null,
): string {
  switch (cycle) {
    case "weekly":
      return "Weekly";
    case "monthly":
      return "Monthly";
    case "quarterly":
      return "Quarterly";
    case "yearly":
      return "Yearly";
    case "custom":
      return customIntervalDays ? `Every ${customIntervalDays}d` : "Custom";
  }
}

function toMonthlyFactor(
  cycle: BillingCycle,
  customIntervalDays?: number | null,
): number {
  switch (cycle) {
    case "weekly":
      return 52 / 12;
    case "monthly":
      return 1;
    case "quarterly":
      return 1 / 3;
    case "yearly":
      return 1 / 12;
    case "custom": {
      const days =
        customIntervalDays && customIntervalDays > 0 ? customIntervalDays : 30;
      return 365 / 12 / days;
    }
  }
}

export function calculateSubscriptionCostSummaries(
  subscriptions: Subscription[],
): SubscriptionCostSummary[] {
  const currencies: CurrencyCode[] = ["USD", "KHR"];

  return currencies.map((currency) => {
    const active = subscriptions.filter(
      (s) => s.currency === currency && s.status === "active" && !s.isArchived,
    );

    const monthlyRaw = active.reduce(
      (sum, s) =>
        sum +
        s.amountMinor * toMonthlyFactor(s.billingCycle, s.customIntervalDays),
      0,
    );

    const monthlyEquivalentMinor = Math.round(monthlyRaw);
    const yearlyEquivalentMinor = Math.round(monthlyRaw * 12);

    return {
      currency,
      monthlyEquivalentMinor,
      yearlyEquivalentMinor,
      activeCount: active.length,
    };
  });
}
