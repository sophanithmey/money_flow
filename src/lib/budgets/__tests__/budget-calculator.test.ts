import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { calculateBudgetOverview, getBudgetStatus } from "../budget-calculator";
import { parseBudgetAmount } from "../budget-format";
import type { Budget } from "@/types/budget";

const budget: Budget = {
  id: "total-budget",
  categoryId: null,
  name: "Monthly budget",
  amountMinor: 10_000,
  currency: "USD",
  periodStart: "2026-11-01",
  periodEnd: "2026-11-30",
  createdAt: "2026-11-01T00:00:00Z",
  updatedAt: "2026-11-01T00:00:00Z",
};

describe("budget calculator", () => {
  it("parses USD and KHR amounts into exact integer minor units", () => {
    assert.equal(parseBudgetAmount("12.34", "USD"), 1_234);
    assert.equal(parseBudgetAmount("12", "USD"), 1_200);
    assert.equal(parseBudgetAmount("12000", "KHR"), 12_000);
    assert.equal(parseBudgetAmount("12.345", "USD"), null);
    assert.equal(parseBudgetAmount("12.5", "KHR"), null);
    assert.equal(parseBudgetAmount("90071992547409.92", "USD"), null);
  });

  it("classifies spend at exact status thresholds using integer comparisons", () => {
    assert.equal(getBudgetStatus(4_999, 10_000), "healthy");
    assert.equal(getBudgetStatus(5_000, 10_000), "normal");
    assert.equal(getBudgetStatus(7_999, 10_000), "normal");
    assert.equal(getBudgetStatus(8_000, 10_000), "near_limit");
    assert.equal(getBudgetStatus(9_999, 10_000), "near_limit");
    assert.equal(getBudgetStatus(10_000, 10_000), "exceeded");
    assert.equal(getBudgetStatus(10_001, 10_000), "exceeded");
  });

  it("counts only in-period expenses in the selected currency", () => {
    const result = calculateBudgetOverview({
      month: "2026-11",
      currency: "USD",
      budgets: [budget],
      categories: [{ id: "food", name: "Food", sortOrder: 1 }],
      expenses: [
        {
          kind: "expense",
          currency: "USD",
          amountMinor: 4_000,
          categoryId: "food",
          date: "2026-11-10",
        },
        {
          kind: "income",
          currency: "USD",
          amountMinor: 9_000,
          categoryId: "food",
          date: "2026-11-12",
        },
        {
          kind: "expense",
          currency: "KHR",
          amountMinor: 20_000,
          categoryId: "food",
          date: "2026-11-12",
        },
        {
          kind: "expense",
          currency: "USD",
          amountMinor: 3_000,
          categoryId: "food",
          date: "2026-12-01",
        },
      ],
    });

    assert.equal(result.totalSpentMinor, 4_000);
    assert.equal(result.totalRemainingMinor, 6_000);
    assert.equal(result.status, "healthy");
    assert.equal(result.categorySummaries.length, 1);
    assert.equal(result.categorySummaries[0].categoryId, "food");
    assert.equal(result.categorySummaries[0].actualMinor, 4_000);
  });

  it("sums each expense row once and reports category overages", () => {
    const categoryBudget: Budget = {
      ...budget,
      id: "food-budget",
      categoryId: "food",
      amountMinor: 5_000,
    };
    const result = calculateBudgetOverview({
      month: "2026-11",
      currency: "USD",
      budgets: [budget, categoryBudget],
      categories: [{ id: "food", name: "Food", sortOrder: 1 }],
      expenses: [
        {
          kind: "expense",
          currency: "USD",
          amountMinor: 3_000,
          categoryId: "food",
          date: "2026-11-04",
        },
        {
          kind: "expense",
          currency: "USD",
          amountMinor: 3_000,
          categoryId: "food",
          date: "2026-11-05",
        },
      ],
    });

    assert.equal(result.totalSpentMinor, 6_000);
    assert.equal(result.categorySummaries[0].actualMinor, 6_000);
    assert.equal(result.categorySummaries[0].status, "exceeded");
    assert.equal(result.categorySummaries[0].remainingMinor, -1_000);
  });
});
