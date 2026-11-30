import { formatCurrency } from "@/lib/format-currency";
import type {
  Category,
  CurrencyCode,
  PaymentMethod,
  Transaction,
} from "@/types/transaction";
import type {
  CategoryHabit,
  DailyPatternPoint,
  InsightsReport,
  MonthlyOverview,
  PaymentMethodHabit,
  RecurringExpense,
  SavingOpportunity,
  SmartObservation,
  WeekdayVsWeekend,
  WeeklySpendPoint,
} from "@/types/insights";
import {
  addDays,
  formatShortDate,
  getInsightsDateWindows,
  parseIsoDate,
  type InsightsDateWindows,
} from "./date-utils";

const DAY_NAMES = [
  { short: "Sun", full: "Sunday" },
  { short: "Mon", full: "Monday" },
  { short: "Tue", full: "Tuesday" },
  { short: "Wed", full: "Wednesday" },
  { short: "Thu", full: "Thursday" },
  { short: "Fri", full: "Friday" },
  { short: "Sat", full: "Saturday" },
] as const;

const SUBSCRIPTION_KEYWORDS = [
  "netflix",
  "spotify",
  "icloud",
  "apple",
  "youtube",
  "chatgpt",
  "openai",
  "claude",
  "adobe",
  "prime",
  "subscription",
  "membership",
  "gym",
];

const BILL_KEYWORDS = [
  "rent",
  "electric",
  "electricity",
  "water",
  "internet",
  "wifi",
  "phone",
  "mobile",
  "bill",
  "utility",
  "insurance",
  "gas",
];

function minMeaningfulAmount(currency: CurrencyCode): number {
  return currency === "KHR" ? 20_000 : 500; // 20,000 KHR or $5.00
}

function roundAmountForCurrency(amount: number, currency: CurrencyCode): number {
  if (currency === "KHR") {
    return Math.round(amount / 100) * 100;
  }
  return Math.round(amount);
}

function computeMedian(values: number[]): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0
    ? (sorted[mid - 1] + sorted[mid]) / 2
    : sorted[mid];
}

function buildOverview(
  currentTx: Transaction[],
  prevTx: Transaction[],
  windows: InsightsDateWindows,
  currency: CurrencyCode,
): MonthlyOverview {
  const totalSpending = currentTx.reduce((sum, t) => sum + t.amountMinor, 0);
  const previousMonthSpending = prevTx.reduce(
    (sum, t) => sum + t.amountMinor,
    0,
  );
  const deltaAmount = totalSpending - previousMonthSpending;
  const deltaPercent =
    previousMonthSpending > 0
      ? Math.round((deltaAmount / previousMonthSpending) * 100)
      : null;

  const averageDailySpending =
    windows.elapsedDays > 0
      ? roundAmountForCurrency(totalSpending / windows.elapsedDays, currency)
      : 0;

  const byDate = new Map<string, number>();
  for (const tx of currentTx) {
    byDate.set(tx.date, (byDate.get(tx.date) ?? 0) + tx.amountMinor);
  }

  let highestSpendingDay: MonthlyOverview["highestSpendingDay"] = null;
  for (const [date, amount] of byDate.entries()) {
    if (!highestSpendingDay || amount > highestSpendingDay.amount) {
      highestSpendingDay = { date, amount };
    }
  }

  return {
    totalSpending,
    previousMonthSpending,
    deltaAmount,
    deltaPercent,
    elapsedDays: windows.elapsedDays,
    averageDailySpending,
    highestSpendingDay,
    transactionCount: currentTx.length,
  };
}

function buildCategoryHabits(
  currentTx: Transaction[],
  categoryMap: Record<string, Category>,
  totalSpending: number,
): CategoryHabit[] {
  const buckets = new Map<
    string,
    { categoryId: string | null; amount: number; count: number }
  >();

  for (const tx of currentTx) {
    const key = tx.categoryId ?? "__uncategorized__";
    const entry = buckets.get(key) ?? {
      categoryId: tx.categoryId,
      amount: 0,
      count: 0,
    };
    entry.amount += tx.amountMinor;
    entry.count += 1;
    buckets.set(key, entry);
  }

  return Array.from(buckets.values())
    .sort((a, b) => b.amount - a.amount)
    .map((b) => {
      const cat = b.categoryId ? categoryMap[b.categoryId] : null;
      return {
        categoryId: b.categoryId,
        name: cat?.name ?? "Uncategorized",
        icon: cat?.icon ?? "shapes",
        color: cat?.color ?? "bg-pastel-stone",
        amount: b.amount,
        percentage:
          totalSpending > 0 ? Math.round((b.amount / totalSpending) * 100) : 0,
        count: b.count,
      };
    });
}

function buildPaymentMethodHabits(
  currentTx: Transaction[],
  paymentMap: Record<string, PaymentMethod>,
  totalSpending: number,
): PaymentMethodHabit[] {
  const buckets = new Map<
    string,
    { paymentMethodId: string | null; amount: number; count: number }
  >();

  for (const tx of currentTx) {
    const key = tx.paymentMethodId ?? "__unassigned__";
    const entry = buckets.get(key) ?? {
      paymentMethodId: tx.paymentMethodId,
      amount: 0,
      count: 0,
    };
    entry.amount += tx.amountMinor;
    entry.count += 1;
    buckets.set(key, entry);
  }

  return Array.from(buckets.values())
    .sort((a, b) => b.amount - a.amount)
    .map((b) => {
      const pm = b.paymentMethodId ? paymentMap[b.paymentMethodId] : null;
      return {
        paymentMethodId: b.paymentMethodId,
        name: pm?.name ?? "Unspecified",
        icon: pm?.icon ?? "wallet",
        color: pm?.color ?? "bg-pastel-sky",
        amount: b.amount,
        percentage:
          totalSpending > 0 ? Math.round((b.amount / totalSpending) * 100) : 0,
        count: b.count,
      };
    });
}

function buildWeeklyTrends(
  expenses: Transaction[],
  today: string,
): WeeklySpendPoint[] {
  // Last 5 rolling 7-day buckets ending today
  const weeks: WeeklySpendPoint[] = [];
  for (let i = 4; i >= 0; i--) {
    const dateTo = addDays(today, -i * 7);
    const dateFrom = addDays(dateTo, -6);
    const matching = expenses.filter(
      (t) => t.date >= dateFrom && t.date <= dateTo,
    );
    const amount = matching.reduce((sum, t) => sum + t.amountMinor, 0);
    weeks.push({
      weekLabel: formatShortDate(dateFrom),
      dateFrom,
      dateTo,
      amount,
      count: matching.length,
    });
  }
  return weeks;
}

function buildDailyPatternsAndComparison(
  expenses: Transaction[],
  today: string,
  currency: CurrencyCode,
): {
  dailyPatterns: DailyPatternPoint[];
  weekdayVsWeekend: WeekdayVsWeekend;
} {
  const windowStart = addDays(today, -29);
  const recent = expenses.filter(
    (t) => t.date >= windowStart && t.date <= today,
  );

  // Count how many calendar occurrences of each weekday exist in the 30-day window
  const calendarDayOccurrences = Array.from({ length: 7 }, () => 0);
  for (let offset = 0; offset < 30; offset++) {
    const d = parseIsoDate(addDays(today, -offset));
    calendarDayOccurrences[d.getDay()] += 1;
  }

  const totals = Array.from({ length: 7 }, () => 0);
  const counts = Array.from({ length: 7 }, () => 0);

  for (const tx of recent) {
    const dayIdx = parseIsoDate(tx.date).getDay();
    totals[dayIdx] += tx.amountMinor;
    counts[dayIdx] += 1;
  }

  // Order Mon..Sun for intuitive display
  const orderedIndices = [1, 2, 3, 4, 5, 6, 0];
  const dailyPatterns: DailyPatternPoint[] = orderedIndices.map((idx) => {
    const occ = Math.max(1, calendarDayOccurrences[idx]);
    return {
      dayIndex: idx,
      shortLabel: DAY_NAMES[idx].short,
      dayLabel: DAY_NAMES[idx].full,
      totalAmount: totals[idx],
      averageAmount: roundAmountForCurrency(totals[idx] / occ, currency),
      count: counts[idx],
    };
  });

  const weekdayIndices = [1, 2, 3, 4, 5];
  const weekendIndices = [0, 6];

  const weekdayTotal = weekdayIndices.reduce((s, i) => s + totals[i], 0);
  const weekendTotal = weekendIndices.reduce((s, i) => s + totals[i], 0);
  const weekdayCalendarDays = weekdayIndices.reduce(
    (s, i) => s + calendarDayOccurrences[i],
    0,
  );
  const weekendCalendarDays = weekendIndices.reduce(
    (s, i) => s + calendarDayOccurrences[i],
    0,
  );

  const weekdayAvgPerDay =
    weekdayCalendarDays > 0
      ? roundAmountForCurrency(weekdayTotal / weekdayCalendarDays, currency)
      : 0;
  const weekendAvgPerDay =
    weekendCalendarDays > 0
      ? roundAmountForCurrency(weekendTotal / weekendCalendarDays, currency)
      : 0;

  let higherOn: WeekdayVsWeekend["higherOn"] = null;
  let percentDifference: number | null = null;

  if (weekdayTotal > 0 || weekendTotal > 0) {
    if (weekdayAvgPerDay === weekendAvgPerDay) {
      higherOn = "equal";
      percentDifference = 0;
    } else if (weekendAvgPerDay > weekdayAvgPerDay) {
      higherOn = "weekend";
      percentDifference =
        weekdayAvgPerDay > 0
          ? Math.round(
              ((weekendAvgPerDay - weekdayAvgPerDay) / weekdayAvgPerDay) * 100,
            )
          : null;
    } else {
      higherOn = "weekday";
      percentDifference =
        weekendAvgPerDay > 0
          ? Math.round(
              ((weekdayAvgPerDay - weekendAvgPerDay) / weekendAvgPerDay) * 100,
            )
          : null;
    }
  }

  return {
    dailyPatterns,
    weekdayVsWeekend: {
      weekdayTotal,
      weekdayAvgPerDay,
      weekendTotal,
      weekendAvgPerDay,
      higherOn,
      percentDifference,
    },
  };
}

function buildSmartObservations(params: {
  currentTx: Transaction[];
  prevTx: Transaction[];
  topCategories: CategoryHabit[];
  categoryMap: Record<string, Category>;
  weekdayVsWeekend: WeekdayVsWeekend;
  currency: CurrencyCode;
}): SmartObservation[] {
  const {
    currentTx,
    prevTx,
    topCategories,
    categoryMap,
    weekdayVsWeekend,
    currency,
  } = params;
  const observations: SmartObservation[] = [];
  const threshold = minMeaningfulAmount(currency);

  // 1. Increased spending categories vs equivalent previous month
  const prevByCat = new Map<string, number>();
  for (const tx of prevTx) {
    const key = tx.categoryId ?? "__uncategorized__";
    prevByCat.set(key, (prevByCat.get(key) ?? 0) + tx.amountMinor);
  }

  for (const cat of topCategories) {
    const key = cat.categoryId ?? "__uncategorized__";
    const prevAmount = prevByCat.get(key) ?? 0;
    if (prevAmount <= 0 || cat.amount - prevAmount < threshold) continue;
    const pct = Math.round(((cat.amount - prevAmount) / prevAmount) * 100);
    if (pct >= 25) {
      observations.push({
        id: `cat-inc-${key}`,
        kind: "category_increase",
        title: `${cat.name} spending is up ${pct}%`,
        description: `You spent ${formatCurrency(cat.amount, currency)} vs ${formatCurrency(prevAmount, currency)} in the same period last month.`,
        severity: pct >= 50 ? "attention" : "info",
        metric: `+${pct}%`,
      });
      break; // Keep top standout increase
    }
  }

  // 2. Unusual single spending (outlier >= 2.2x median when >= 5 transactions)
  if (currentTx.length >= 5) {
    const median = computeMedian(currentTx.map((t) => t.amountMinor));
    const largest = [...currentTx].sort(
      (a, b) => b.amountMinor - a.amountMinor,
    )[0];
    if (
      largest &&
      median > 0 &&
      largest.amountMinor >= median * 2.2 &&
      largest.amountMinor >= threshold * 2
    ) {
      const catName = largest.categoryId
        ? (categoryMap[largest.categoryId]?.name ?? "Uncategorized")
        : "Uncategorized";
      const label = largest.note.trim() || catName;
      observations.push({
        id: `unusual-${largest.id}`,
        kind: "unusual_spend",
        title: `Unusually large expense: ${label}`,
        description: `${formatCurrency(largest.amountMinor, currency)} on ${formatShortDate(largest.date)} is more than double your typical transaction.`,
        severity: "attention",
        metric: formatCurrency(largest.amountMinor, currency),
      });
    }
  }

  // 3. Frequent purchases (4+ transactions in same category this month)
  const frequentCat = topCategories.find((c) => c.count >= 4);
  if (frequentCat) {
    observations.push({
      id: `freq-${frequentCat.categoryId ?? "none"}`,
      kind: "frequent_purchase",
      title: `Frequent ${frequentCat.name} purchases`,
      description: `${frequentCat.count} separate transactions totaling ${formatCurrency(frequentCat.amount, currency)} so far this month.`,
      severity: "info",
      metric: `${frequentCat.count}x`,
    });
  }

  // 4. Spending behavior change (weekday vs weekend or transaction cadence)
  if (
    weekdayVsWeekend.higherOn &&
    weekdayVsWeekend.higherOn !== "equal" &&
    weekdayVsWeekend.percentDifference !== null &&
    weekdayVsWeekend.percentDifference >= 30
  ) {
    const side =
      weekdayVsWeekend.higherOn === "weekend" ? "weekends" : "weekdays";
    observations.push({
      id: "behavior-day-split",
      kind: "behavior_change",
      title: `Higher spending on ${side}`,
      description: `Your daily average on ${side} is ${weekdayVsWeekend.percentDifference}% higher over the past 30 days.`,
      severity: "info",
      metric: `+${weekdayVsWeekend.percentDifference}%`,
    });
  } else if (prevTx.length >= 3 && currentTx.length >= 3) {
    const countDiff = currentTx.length - prevTx.length;
    const countPct = Math.round((countDiff / prevTx.length) * 100);
    if (Math.abs(countPct) >= 30) {
      observations.push({
        id: "behavior-cadence",
        kind: "behavior_change",
        title:
          countPct > 0
            ? "More frequent transactions"
            : "Fewer transactions than last month",
        description: `${currentTx.length} expenses so far compared to ${prevTx.length} in the same days last month.`,
        severity: "info",
        metric: `${countPct > 0 ? "+" : ""}${countPct}%`,
      });
    }
  }

  return observations;
}

function detectRecurringExpenses(
  expenses: Transaction[],
  categoryMap: Record<string, Category>,
  currency: CurrencyCode,
): RecurringExpense[] {
  const minAmt = currency === "KHR" ? 4_000 : 100;
  const groups = new Map<string, Transaction[]>();

  for (const tx of expenses) {
    if (tx.amountMinor < minAmt) continue;
    const normalizedNote = tx.note.trim().toLowerCase().replace(/\s+/g, " ");
    if (!normalizedNote) continue;
    const key = `${normalizedNote}::${tx.categoryId ?? "none"}`;
    const list = groups.get(key) ?? [];
    list.push(tx);
    groups.set(key, list);
  }

  const results: RecurringExpense[] = [];

  for (const [key, items] of groups.entries()) {
    if (items.length < 2) continue;
    const sorted = [...items].sort((a, b) => a.date.localeCompare(b.date));

    // Must span across distinct days (at least 5 days apart)
    const firstMs = parseIsoDate(sorted[0].date).getTime();
    const lastMs = parseIsoDate(sorted[sorted.length - 1].date).getTime();
    const spanDays = (lastMs - firstMs) / (1000 * 60 * 60 * 24);
    if (spanDays < 5) continue;

    // Check amount consistency (within 25% of average)
    const avgAmount =
      sorted.reduce((s, t) => s + t.amountMinor, 0) / sorted.length;
    const consistentAmount = sorted.every(
      (t) => Math.abs(t.amountMinor - avgAmount) <= avgAmount * 0.25,
    );
    if (!consistentAmount) continue;

    // Average interval between occurrences
    const avgGapDays = spanDays / (sorted.length - 1);
    let frequencyLabel = "Repeated";
    if (avgGapDays >= 24 && avgGapDays <= 35) {
      frequencyLabel = "Monthly";
    } else if (avgGapDays >= 12 && avgGapDays <= 17) {
      frequencyLabel = "Bi-weekly";
    } else if (avgGapDays >= 5 && avgGapDays <= 9) {
      frequencyLabel = "Weekly";
    }

    const rawNote = sorted[sorted.length - 1].note.trim();
    const lowerNote = rawNote.toLowerCase();
    const catName = sorted[0].categoryId
      ? (categoryMap[sorted[0].categoryId]?.name ?? "Uncategorized")
      : "Uncategorized";

    let kind: RecurringExpense["kind"] = "repeated";
    if (SUBSCRIPTION_KEYWORDS.some((kw) => lowerNote.includes(kw))) {
      kind = "subscription";
    } else if (
      BILL_KEYWORDS.some((kw) => lowerNote.includes(kw)) ||
      frequencyLabel === "Monthly"
    ) {
      kind = "bill";
    }

    results.push({
      id: key,
      label: rawNote,
      categoryName: catName,
      averageAmount: roundAmountForCurrency(avgAmount, currency),
      frequencyLabel,
      occurrences: sorted.length,
      lastDate: sorted[sorted.length - 1].date,
      kind,
    });
  }

  return results
    .sort((a, b) => b.averageAmount - a.averageAmount)
    .slice(0, 6);
}

function buildSavingOpportunities(params: {
  overview: MonthlyOverview;
  topCategories: CategoryHabit[];
  recurringExpenses: RecurringExpense[];
  currency: CurrencyCode;
}): SavingOpportunity[] {
  const { overview, topCategories, recurringExpenses, currency } = params;
  const opportunities: SavingOpportunity[] = [];
  const disclaimer =
    "Estimate based on your recent spending history — actual savings depend on your choices.";

  // 1. Top spending category soft reduction suggestion
  const topCat = topCategories[0];
  if (topCat && topCat.percentage >= 30 && overview.transactionCount >= 3) {
    const potential = roundAmountForCurrency(topCat.amount * 0.15, currency);
    const suggestedCap = roundAmountForCurrency(topCat.amount * 0.85, currency);
    if (potential > 0) {
      opportunities.push({
        id: `save-top-${topCat.categoryId ?? "none"}`,
        title: `Set a soft cap for ${topCat.name}`,
        description: `${topCat.name} makes up ${topCat.percentage}% of your spending this month. Aiming for a 15% trim could free up roughly ${formatCurrency(potential, currency)}.`,
        suggestedMonthlyCap: suggestedCap,
        estimatedPotentialReduction: potential,
        disclaimer,
        source: "rule",
      });
    }
  }

  // 2. Frequent small-ticket category
  const highFreqCat = topCategories.find(
    (c) => c.count >= 5 && c.categoryId !== topCat?.categoryId,
  );
  if (highFreqCat) {
    const potential = roundAmountForCurrency(
      highFreqCat.amount * 0.2,
      currency,
    );
    if (potential > 0) {
      opportunities.push({
        id: `save-freq-${highFreqCat.categoryId ?? "none"}`,
        title: `Space out ${highFreqCat.name} purchases`,
        description: `With ${highFreqCat.count} entries this month, skipping 1 in 5 purchases could potentially reduce spending by ~${formatCurrency(potential, currency)}.`,
        estimatedPotentialReduction: potential,
        disclaimer,
        source: "rule",
      });
    }
  }

  // 3. Subscriptions review
  const subscriptions = recurringExpenses.filter(
    (r) => r.kind === "subscription",
  );
  if (subscriptions.length > 0) {
    const subTotal = subscriptions.reduce((s, r) => s + r.averageAmount, 0);
    opportunities.push({
      id: "save-subscriptions",
      title: `Review ${subscriptions.length} recurring subscription${subscriptions.length > 1 ? "s" : ""}`,
      description: `Detected ~${formatCurrency(subTotal, currency)} across recurring subscriptions. Auditing unused plans is a simple way to lower fixed costs.`,
      estimatedPotentialReduction: subTotal,
      disclaimer,
      source: "rule",
    });
  }

  // 4. Overall monthly pacing target if spending is up vs last month
  if (
    overview.deltaPercent !== null &&
    overview.deltaPercent >= 15 &&
    overview.previousMonthSpending > 0
  ) {
    opportunities.push({
      id: "save-pacing",
      title: "Match last month's spending pace",
      description: `Your spending is ${overview.deltaPercent}% higher than the same period last month (${formatCurrency(overview.previousMonthSpending, currency)}). Returning to last month's pace could save ~${formatCurrency(overview.deltaAmount, currency)}.`,
      suggestedMonthlyCap: overview.previousMonthSpending,
      estimatedPotentialReduction: overview.deltaAmount,
      disclaimer,
      source: "rule",
    });
  }

  return opportunities;
}

export function buildInsightsReport(params: {
  transactions: Transaction[];
  categories: Category[];
  paymentMethods: PaymentMethod[];
  currency: CurrencyCode;
  referenceDate?: Date;
}): InsightsReport {
  const {
    transactions,
    categories,
    paymentMethods,
    currency,
    referenceDate = new Date(),
  } = params;

  const windows = getInsightsDateWindows(referenceDate);

  const expenses = transactions.filter(
    (t) =>
      t.kind === "expense" &&
      t.currency === currency &&
      t.date >= windows.lookbackStart &&
      t.date <= windows.today,
  );

  const currentTx = expenses.filter(
    (t) =>
      t.date >= windows.currentMonthStart && t.date <= windows.currentMonthEnd,
  );
  const prevTx = expenses.filter(
    (t) =>
      t.date >= windows.prevMonthStart &&
      t.date <= windows.prevMonthEquivalentEnd,
  );

  const categoryMap = Object.fromEntries(categories.map((c) => [c.id, c]));
  const paymentMap = Object.fromEntries(paymentMethods.map((p) => [p.id, p]));

  const overview = buildOverview(currentTx, prevTx, windows, currency);
  const topCategories = buildCategoryHabits(
    currentTx,
    categoryMap,
    overview.totalSpending,
  );
  const paymentBreakdown = buildPaymentMethodHabits(
    currentTx,
    paymentMap,
    overview.totalSpending,
  );
  const weeklyTrends = buildWeeklyTrends(expenses, windows.today);
  const { dailyPatterns, weekdayVsWeekend } = buildDailyPatternsAndComparison(
    expenses,
    windows.today,
    currency,
  );
  const observations = buildSmartObservations({
    currentTx,
    prevTx,
    topCategories,
    categoryMap,
    weekdayVsWeekend,
    currency,
  });
  const recurringExpenses = detectRecurringExpenses(
    expenses,
    categoryMap,
    currency,
  );
  const savingOpportunities = buildSavingOpportunities({
    overview,
    topCategories,
    recurringExpenses,
    currency,
  });

  return {
    currency,
    periodLabel: windows.periodLabel,
    comparisonPeriodLabel: windows.comparisonPeriodLabel,
    hasEnoughData: expenses.length > 0,
    overview,
    topCategories,
    paymentBreakdown,
    weeklyTrends,
    dailyPatterns,
    weekdayVsWeekend,
    observations,
    recurringExpenses,
    savingOpportunities,
  };
}
