import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { calculateSafeToSpend } from "../safe-to-spend-calculator";

describe("calculateSafeToSpend", () => {
  const refDate = new Date(2026, 10, 20); // 2026-11-20 (11 days left in Nov: 20..30)

  it("computes USD safe-to-spend and daily suggestion accurately", () => {
    const result = calculateSafeToSpend({
      currency: "USD",
      referenceDate: refDate,
      wallets: [
        { id: "w1", name: "Cash", type: "cash", currency: "USD", balanceMinor: 50_000 }, // $500
        { id: "w2", name: "ABA", type: "bank", currency: "USD", balanceMinor: 100_000 }, // $1,000
      ],
      commitments: [
        {
          id: "s1",
          name: "Internet",
          currency: "USD",
          amountMinor: 3_000, // $30
          nextBillingDate: "2026-11-25",
          status: "active",
        },
      ],
      debts: [
        {
          id: "d1",
          direction: "i_owe",
          counterpartyName: "Alex",
          currency: "USD",
          remainingMinor: 10_000, // $100
          dueDate: "2026-11-28",
          status: "open",
        },
      ],
      reserves: {
        currency: "USD",
        plannedSavingsMinor: 20_000, // $200
        emergencyBufferMinor: 7_000, // $70
      },
    });

    assert.equal(result.hasSufficientData, true);
    assert.equal(result.liquidBalanceMinor, 150_000);
    assert.equal(result.upcomingCommitmentsMinor, 3_000);
    assert.equal(result.reservedDebtMinor, 10_000);
    assert.equal(result.plannedSavingsMinor, 20_000);
    assert.equal(result.emergencyBufferMinor, 7_000);
    assert.equal(result.safeToSpendMinor, 110_000); // $1,100
    assert.equal(result.remainingDaysInCycle, 11);
    assert.equal(result.dailySuggestionMinor, 10_000); // $100/day
  });

  it("excludes credit limits and archived wallets from liquid balance", () => {
    const result = calculateSafeToSpend({
      currency: "USD",
      referenceDate: refDate,
      wallets: [
        { id: "w1", name: "Checking", type: "bank", currency: "USD", balanceMinor: 40_000 },
        { id: "w2", name: "Visa Credit", type: "credit", currency: "USD", balanceMinor: 200_000, isCreditLimit: true },
        { id: "w3", name: "Card Limit", type: "card", currency: "USD", balanceMinor: 150_000, isCreditLimit: true },
        { id: "w4", name: "Old Wallet", type: "cash", currency: "USD", balanceMinor: 99_999, isArchived: true },
      ],
      commitments: [],
      debts: [],
    });

    assert.equal(result.liquidBalanceMinor, 40_000);
    assert.equal(result.excludedCreditWalletsCount, 2);
    assert.equal(result.safeToSpendMinor, 40_000);
  });

  it("avoids double-counting commitments already paid in the current cycle", () => {
    const result = calculateSafeToSpend({
      currency: "USD",
      referenceDate: refDate,
      wallets: [
        { id: "w1", name: "Bank", type: "bank", currency: "USD", balanceMinor: 50_000 },
      ],
      commitments: [
        {
          id: "sub-paid",
          name: "Netflix",
          currency: "USD",
          amountMinor: 1_500,
          nextBillingDate: "2026-11-22",
          status: "active",
        },
        {
          id: "sub-unpaid",
          name: "Gym",
          currency: "USD",
          amountMinor: 2_500,
          nextBillingDate: "2026-11-26",
          status: "active",
        },
        {
          id: "sub-next-month",
          name: "Rent",
          currency: "USD",
          amountMinor: 40_000,
          nextBillingDate: "2026-12-01",
          status: "active",
        },
      ],
      commitmentPayments: [
        {
          subscriptionId: "sub-paid",
          paidAt: "2026-11-18",
          status: "paid",
          transactionId: "tx-1",
        },
      ],
      debts: [],
    });

    assert.equal(result.upcomingCommitmentsMinor, 2_500);
    assert.equal(result.upcomingCommitmentsCount, 1);
    assert.equal(result.skippedPaidCommitmentsCount, 1);
    assert.equal(result.safeToSpendMinor, 47_500);
  });

  it("ignores owed_to_me receivables and settled debts", () => {
    const result = calculateSafeToSpend({
      currency: "USD",
      referenceDate: refDate,
      wallets: [
        { id: "w1", name: "Cash", type: "cash", currency: "USD", balanceMinor: 30_000 },
      ],
      commitments: [],
      debts: [
        {
          id: "d-receivable",
          direction: "owed_to_me",
          counterpartyName: "Sam",
          currency: "USD",
          remainingMinor: 50_000,
          dueDate: "2026-11-22",
          status: "open",
        },
        {
          id: "d-settled",
          direction: "i_owe",
          counterpartyName: "Pat",
          currency: "USD",
          remainingMinor: 0,
          dueDate: "2026-11-22",
          status: "settled",
        },
        {
          id: "d-owe",
          direction: "i_owe",
          counterpartyName: "Lee",
          currency: "USD",
          remainingMinor: 5_000,
          dueDate: null,
          status: "partial",
        },
      ],
    });

    assert.equal(result.reservedDebtMinor, 5_000);
    assert.equal(result.reservedDebtCount, 1);
    assert.equal(result.safeToSpendMinor, 25_000);
  });

  it("clamps daily suggestion to 0 when obligations exceed liquid balance", () => {
    const result = calculateSafeToSpend({
      currency: "USD",
      referenceDate: refDate,
      wallets: [
        { id: "w1", name: "Cash", type: "cash", currency: "USD", balanceMinor: 10_000 },
      ],
      commitments: [
        {
          id: "s1",
          name: "Rent",
          currency: "USD",
          amountMinor: 25_000,
          nextBillingDate: "2026-11-25",
          status: "active",
        },
      ],
      debts: [],
    });

    assert.equal(result.safeToSpendMinor, -15_000);
    assert.equal(result.dailySuggestionMinor, 0);
    assert.ok(result.warnings.some((w) => w.includes("exceed")));
  });

  it("handles insufficient data when only credit or zero wallets exist", () => {
    const result = calculateSafeToSpend({
      currency: "USD",
      referenceDate: refDate,
      wallets: [
        { id: "w1", name: "Credit", type: "credit", currency: "USD", balanceMinor: 100_000 },
      ],
      commitments: [],
      debts: [],
    });

    assert.equal(result.hasSufficientData, false);
    assert.equal(result.liquidBalanceMinor, 0);
    assert.equal(result.dailySuggestionMinor, 0);
    assert.ok(result.warnings.length >= 1);
  });

  it("isolates KHR and USD calculations cleanly", () => {
    const result = calculateSafeToSpend({
      currency: "KHR",
      referenceDate: new Date(2026, 10, 30), // Last day of Nov -> remainingDays = 1
      wallets: [
        { id: "w1", name: "USD Bank", type: "bank", currency: "USD", balanceMinor: 100_000 },
        { id: "w2", name: "Wing KHR", type: "ewallet", currency: "KHR", balanceMinor: 400_000 },
      ],
      commitments: [
        {
          id: "s1",
          name: "Phone KHR",
          currency: "KHR",
          amountMinor: 20_000,
          nextBillingDate: "2026-11-30",
          status: "active",
        },
      ],
      debts: [],
      reserves: {
        currency: "KHR",
        plannedSavingsMinor: 80_000,
      },
    });

    assert.equal(result.currency, "KHR");
    assert.equal(result.remainingDaysInCycle, 1);
    assert.equal(result.liquidBalanceMinor, 400_000);
    assert.equal(result.safeToSpendMinor, 300_000);
    assert.equal(result.dailySuggestionMinor, 300_000);
  });
});
