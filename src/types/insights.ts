import type { CurrencyCode } from "@/types/transaction";

export type MonthlyOverview = {
  totalSpending: number;
  previousMonthSpending: number;
  deltaAmount: number;
  deltaPercent: number | null;
  elapsedDays: number;
  averageDailySpending: number;
  highestSpendingDay: {
    date: string;
    amount: number;
  } | null;
  transactionCount: number;
};

export type CategoryHabit = {
  categoryId: string | null;
  name: string;
  icon: string;
  color: string;
  amount: number;
  percentage: number;
  count: number;
};

export type PaymentMethodHabit = {
  paymentMethodId: string | null;
  name: string;
  icon: string;
  color: string;
  amount: number;
  percentage: number;
  count: number;
};

export type WeeklySpendPoint = {
  weekLabel: string;
  dateFrom: string;
  dateTo: string;
  amount: number;
  count: number;
};

export type DailyPatternPoint = {
  dayIndex: number; // 0 = Sun .. 6 = Sat
  shortLabel: string;
  dayLabel: string;
  totalAmount: number;
  averageAmount: number;
  count: number;
};

export type WeekdayVsWeekend = {
  weekdayTotal: number;
  weekdayAvgPerDay: number;
  weekendTotal: number;
  weekendAvgPerDay: number;
  higherOn: "weekday" | "weekend" | "equal" | null;
  percentDifference: number | null;
};

export type SmartObservation = {
  id: string;
  kind:
    | "category_increase"
    | "unusual_spend"
    | "frequent_purchase"
    | "behavior_change";
  title: string;
  description: string;
  severity: "info" | "attention";
  metric?: string;
};

export type RecurringExpense = {
  id: string;
  label: string;
  categoryName: string;
  averageAmount: number;
  frequencyLabel: string;
  occurrences: number;
  lastDate: string;
  kind: "subscription" | "bill" | "repeated";
};

export type SavingOpportunity = {
  id: string;
  title: string;
  description: string;
  suggestedMonthlyCap?: number;
  estimatedPotentialReduction?: number;
  disclaimer: string;
  source: "rule" | "ai";
};

export type InsightsReport = {
  currency: CurrencyCode;
  periodLabel: string;
  comparisonPeriodLabel: string;
  hasEnoughData: boolean;
  overview: MonthlyOverview;
  topCategories: CategoryHabit[];
  paymentBreakdown: PaymentMethodHabit[];
  weeklyTrends: WeeklySpendPoint[];
  dailyPatterns: DailyPatternPoint[];
  weekdayVsWeekend: WeekdayVsWeekend;
  observations: SmartObservation[];
  recurringExpenses: RecurringExpense[];
  savingOpportunities: SavingOpportunity[];
};

/**
 * Extension point for optional AI-powered recommendations in the future.
 * Implementations can augment rule-based SavingOpportunity items without changing UI.
 */
export interface InsightsRecommendationProvider {
  generateRecommendations(
    report: Omit<InsightsReport, "savingOpportunities">,
  ): Promise<SavingOpportunity[]>;
}
