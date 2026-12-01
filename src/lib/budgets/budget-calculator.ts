import type {
  Budget,
  BudgetCategoryOption,
  BudgetExpense,
  BudgetOverview,
  BudgetStatus,
} from "@/types/budget";
import type { CurrencyCode } from "@/types/transaction";

export function getBudgetStatus(
  actualMinor: number,
  limitMinor: number,
): BudgetStatus {
  if (
    !Number.isSafeInteger(actualMinor) ||
    actualMinor < 0 ||
    !Number.isSafeInteger(limitMinor) ||
    limitMinor <= 0
  ) {
    throw new Error("Budget calculations require safe integer minor units.");
  }

  const actual = BigInt(actualMinor);
  const limit = BigInt(limitMinor);
  if (actual >= limit) return "exceeded";
  if (actual * 100n >= limit * 80n) return "near_limit";
  if (actual * 100n >= limit * 50n) return "normal";
  return "healthy";
}

function percentage(actualMinor: number, limitMinor: number): number {
  if (!limitMinor) return 0;
  const basisPoints = (BigInt(actualMinor) * 10_000n) / BigInt(limitMinor);
  return Number(basisPoints) / 100;
}

function sumSafe(values: number[]): number {
  const total = values.reduce((sum, value) => {
    if (!Number.isSafeInteger(value) || value < 0) {
      throw new Error("Budget calculations require safe integer minor units.");
    }
    return sum + BigInt(value);
  }, 0n);
  if (total > BigInt(Number.MAX_SAFE_INTEGER)) {
    throw new Error("Budget total exceeds the supported safe integer range.");
  }
  return Number(total);
}

export function calculateBudgetOverview(input: {
  month: string;
  currency: CurrencyCode;
  budgets: Budget[];
  expenses: BudgetExpense[];
  categories: BudgetCategoryOption[];
}): BudgetOverview {
  const [year, monthNumber] = input.month.split("-").map(Number);
  const periodStart = `${input.month}-01`;
  const periodEnd = new Date(Date.UTC(year, monthNumber, 0))
    .toISOString()
    .slice(0, 10);
  const eligibleExpenses = input.expenses.filter(
    (expense) =>
      expense.kind === "expense" &&
      expense.currency === input.currency &&
      expense.date >= periodStart &&
      expense.date <= periodEnd,
  );
  const totalSpentMinor = sumSafe(
    eligibleExpenses.map((expense) => expense.amountMinor),
  );

  const budgets = input.budgets.filter(
    (budget) =>
      budget.currency === input.currency && budget.periodStart === periodStart,
  );
  const totalBudget =
    budgets.find((budget) => budget.categoryId === null) ?? null;
  const totalRemainingMinor = totalBudget
    ? totalBudget.amountMinor - totalSpentMinor
    : null;
  const categorySpending = new Map<string | null, number>();

  for (const category of input.categories) {
    categorySpending.set(category.id, 0);
  }
  categorySpending.set(null, 0);

  for (const expense of eligibleExpenses) {
    const categoryId =
      expense.categoryId && categorySpending.has(expense.categoryId)
        ? expense.categoryId
        : null;
    categorySpending.set(
      categoryId,
      sumSafe([
        categorySpending.get(categoryId) ?? 0,
        expense.amountMinor,
      ]),
    );
  }

  const categorySummaries = Array.from(categorySpending, ([categoryId, actualMinor]) => {
    const categoryBudget =
      categoryId === null
        ? null
        : budgets.find((budget) => budget.categoryId === categoryId) ?? null;
    if (actualMinor === 0 && !categoryBudget) return null;

    return {
      categoryId,
      categoryName:
        categoryId === null
          ? "Uncategorized"
          : input.categories.find((category) => category.id === categoryId)
              ?.name ?? "Category",
      budget: categoryBudget,
      actualMinor,
      remainingMinor: categoryBudget
        ? categoryBudget.amountMinor - actualMinor
        : null,
      percentUsed: categoryBudget
        ? percentage(actualMinor, categoryBudget.amountMinor)
        : null,
      status: categoryBudget
        ? getBudgetStatus(actualMinor, categoryBudget.amountMinor)
        : "unbudgeted" as const,
    };
  })
    .filter((summary): summary is NonNullable<typeof summary> => summary !== null)
    .sort((a, b) => {
      const priority = (status: typeof a.status) =>
        status === "exceeded"
          ? 0
          : status === "near_limit"
            ? 1
            : status === "normal"
              ? 2
              : status === "healthy"
                ? 3
                : 4;
      return priority(a.status) - priority(b.status) || b.actualMinor - a.actualMinor;
    });

  return {
    month: input.month,
    currency: input.currency,
    totalBudget,
    totalSpentMinor,
    totalRemainingMinor,
    totalPercentUsed: totalBudget
      ? percentage(totalSpentMinor, totalBudget.amountMinor)
      : null,
    status: totalBudget
      ? getBudgetStatus(totalSpentMinor, totalBudget.amountMinor)
      : "unbudgeted",
    categorySummaries,
  };
}
