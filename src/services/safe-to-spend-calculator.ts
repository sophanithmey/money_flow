import { formatCurrency } from "../lib/format-currency";
import { toIsoDate, parseIsoDate } from "../lib/insights/date-utils";
import type { CurrencyCode } from "../types/transaction";
import type {
  SafeToSpendBreakdownStep,
  SafeToSpendCommitment,
  SafeToSpendCommitmentPayment,
  SafeToSpendDebt,
  SafeToSpendResult,
  SafeToSpendWallet,
  SavingsReserveConfig,
} from "../types/safe-to-spend";

export type SafeToSpendInput = {
  currency: CurrencyCode;
  wallets: SafeToSpendWallet[];
  commitments: SafeToSpendCommitment[];
  commitmentPayments?: SafeToSpendCommitmentPayment[];
  debts: SafeToSpendDebt[];
  reserves?: Partial<SavingsReserveConfig> | null;
  /** Reference date in local time (defaults to today). */
  referenceDate?: Date;
  /** Optional custom cycle end date (YYYY-MM-DD). Defaults to end of current month. */
  cycleEndDate?: string;
};

function isCreditWallet(wallet: SafeToSpendWallet): boolean {
  return Boolean(wallet.isCreditLimit) || wallet.type === "credit";
}

function getCycleWindow(referenceDate: Date, customEnd?: string) {
  const y = referenceDate.getFullYear();
  const m = referenceDate.getMonth();
  const todayIso = toIsoDate(referenceDate);
  const monthStartIso = toIsoDate(new Date(y, m, 1));
  const defaultEndIso = toIsoDate(new Date(y, m + 1, 0));
  const cycleEnd =
    customEnd && customEnd >= todayIso ? customEnd : defaultEndIso;

  const todayMs = parseIsoDate(todayIso).getTime();
  const endMs = parseIsoDate(cycleEnd).getTime();
  const remainingDaysInCycle = Math.max(
    1,
    Math.floor((endMs - todayMs) / (1000 * 60 * 60 * 24)) + 1,
  );

  return {
    todayIso,
    cycleStart: monthStartIso,
    cycleEnd,
    remainingDaysInCycle,
  };
}

/**
 * Pure Safe-to-Spend calculation service.
 *
 * Formula:
 *   Safe-to-Spend = Liquid Wallet Balances
 *                 - Unpaid Upcoming Commitments (in current cycle)
 *                 - Reserved Debt Repayments (open borrowed debts)
 *                 - Planned Savings & Emergency Buffer
 *
 * Guards:
 * - Excludes credit limits / credit wallets from liquid balance.
 * - Avoids double-counting commitments that already have a paid payment in the current cycle.
 * - Ignores lent receivables so uncollected money is never treated as spendable.
 * - Floors daily suggestion to integer minor units and clamps to 0 when in deficit.
 */
export function calculateSafeToSpend(
  input: SafeToSpendInput,
): SafeToSpendResult {
  const {
    currency,
    wallets,
    commitments,
    commitmentPayments = [],
    debts,
    reserves,
    referenceDate = new Date(),
    cycleEndDate,
  } = input;

  const { todayIso, cycleStart, cycleEnd, remainingDaysInCycle } =
    getCycleWindow(referenceDate, cycleEndDate);

  // 1. Liquid wallet balances (exclude archived and credit-limit wallets)
  const currencyWallets = wallets.filter(
    (w) => w.currency === currency && !w.isArchived,
  );
  const creditWallets = currencyWallets.filter(isCreditWallet);
  const liquidWallets = currencyWallets.filter((w) => !isCreditWallet(w));

  const liquidBalanceMinor = liquidWallets.reduce(
    (sum, w) => sum + Math.trunc(w.balanceMinor),
    0,
  );

  const hasSufficientData = liquidWallets.length > 0;

  // 2. Unpaid upcoming commitments within [todayIso, cycleEnd]
  // Build set of subscriptions already paid in the current cycle to prevent double-counting.
  const paidSubIdsInCycle = new Set<string>();
  for (const payment of commitmentPayments) {
    if (
      payment.status === "paid" &&
      payment.paidAt >= cycleStart &&
      payment.paidAt <= cycleEnd
    ) {
      paidSubIdsInCycle.add(payment.subscriptionId);
    }
  }

  let skippedPaidCommitmentsCount = 0;
  const unpaidCommitments: SafeToSpendCommitment[] = [];

  for (const item of commitments) {
    if (item.currency !== currency || item.status !== "active") continue;
    if (item.nextBillingDate < todayIso || item.nextBillingDate > cycleEnd) {
      continue;
    }
    if (paidSubIdsInCycle.has(item.id)) {
      skippedPaidCommitmentsCount += 1;
      continue;
    }
    unpaidCommitments.push(item);
  }

  const upcomingCommitmentsMinor = unpaidCommitments.reduce(
    (sum, c) => sum + Math.max(0, Math.trunc(c.amountMinor)),
    0,
  );

  // 3. Reserved debt repayments (only open/partial debts the user owes)
  const activeDebts = debts.filter(
    (d) =>
      d.currency === currency &&
      d.direction === "borrowed" &&
      (d.status === "open" || d.status === "partial") &&
      d.remainingMinor > 0 &&
      (!d.dueDate || d.dueDate <= cycleEnd),
  );

  const reservedDebtMinor = activeDebts.reduce(
    (sum, d) => sum + Math.max(0, Math.trunc(d.remainingMinor)),
    0,
  );

  // 4. User-configured savings & emergency reserves
  const plannedSavingsMinor = Math.max(
    0,
    Math.trunc(reserves?.plannedSavingsMinor ?? 0),
  );
  const emergencyBufferMinor = Math.max(
    0,
    Math.trunc(reserves?.emergencyBufferMinor ?? 0),
  );

  const totalReservationsMinor =
    upcomingCommitmentsMinor +
    reservedDebtMinor +
    plannedSavingsMinor +
    emergencyBufferMinor;

  const safeToSpendMinor = liquidBalanceMinor - totalReservationsMinor;
  const dailySuggestionMinor =
    safeToSpendMinor > 0
      ? Math.floor(safeToSpendMinor / remainingDaysInCycle)
      : 0;

  // 5. Warnings & human-readable explanation
  const warnings: string[] = [];
  if (!hasSufficientData) {
    warnings.push(
      `No active ${currency} liquid wallets found. Add a cash, bank, or e-wallet balance to calculate Safe-to-Spend.`,
    );
  }
  if (creditWallets.length > 0) {
    warnings.push(
      `Excluded ${creditWallets.length} credit limit wallet${creditWallets.length === 1 ? "" : "s"} from available cash.`,
    );
  }
  if (hasSufficientData && safeToSpendMinor < 0) {
    warnings.push(
      `Your upcoming obligations and reserves exceed your liquid ${currency} balance by ${formatCurrency(Math.abs(safeToSpendMinor), currency)}.`,
    );
  }

  const breakdown: SafeToSpendBreakdownStep[] = [
    {
      id: "liquid-balance",
      label: "Liquid wallet balances",
      amountMinor: liquidBalanceMinor,
      operation: "start",
      detail:
        liquidWallets.length > 0
          ? `${liquidWallets.length} active wallet${liquidWallets.length === 1 ? "" : "s"} (credit limits excluded)`
          : "No active liquid wallets",
    },
    {
      id: "commitments",
      label: "Upcoming commitments",
      amountMinor: upcomingCommitmentsMinor,
      operation: "subtract",
      detail:
        unpaidCommitments.length > 0
          ? `${unpaidCommitments.length} unpaid bill${unpaidCommitments.length === 1 ? "" : "s"} due by ${cycleEnd}`
          : skippedPaidCommitmentsCount > 0
            ? `${skippedPaidCommitmentsCount} already paid this cycle (excluded)`
            : "No unpaid commitments due this cycle",
    },
    {
      id: "debts",
      label: "Reserved debt repayments",
      amountMinor: reservedDebtMinor,
      operation: "subtract",
      detail:
        activeDebts.length > 0
          ? `${activeDebts.length} active debt${activeDebts.length === 1 ? "" : "s"} owed`
          : "No debt repayments reserved",
    },
    {
      id: "savings",
      label: "Planned savings & buffer",
      amountMinor: plannedSavingsMinor + emergencyBufferMinor,
      operation: "subtract",
      detail:
        emergencyBufferMinor > 0
          ? `${formatCurrency(plannedSavingsMinor, currency)} savings + ${formatCurrency(emergencyBufferMinor, currency)} buffer`
          : "User-configured savings reserve",
    },
    {
      id: "safe-to-spend",
      label: "Safe-to-Spend",
      amountMinor: safeToSpendMinor,
      operation: "result",
      detail:
        safeToSpendMinor > 0
          ? `${formatCurrency(dailySuggestionMinor, currency)}/day over ${remainingDaysInCycle} remaining day${remainingDaysInCycle === 1 ? "" : "s"}`
          : "No discretionary buffer remaining this cycle",
    },
  ];

  const explanation = hasSufficientData
    ? `Started with ${formatCurrency(liquidBalanceMinor, currency)} across ${liquidWallets.length} liquid wallet${liquidWallets.length === 1 ? "" : "s"}, then reserved ${formatCurrency(upcomingCommitmentsMinor, currency)} for unpaid commitments, ${formatCurrency(reservedDebtMinor, currency)} for debts, and ${formatCurrency(plannedSavingsMinor + emergencyBufferMinor, currency)} for planned savings—leaving ${formatCurrency(safeToSpendMinor, currency)} (${formatCurrency(dailySuggestionMinor, currency)}/day for ${remainingDaysInCycle} day${remainingDaysInCycle === 1 ? "" : "s"}).`
    : `Add at least one active ${currency} wallet to compute your Safe-to-Spend balance.`;

  return {
    currency,
    hasSufficientData,
    liquidBalanceMinor,
    excludedCreditWalletsCount: creditWallets.length,
    upcomingCommitmentsMinor,
    upcomingCommitmentsCount: unpaidCommitments.length,
    skippedPaidCommitmentsCount,
    reservedDebtMinor,
    reservedDebtCount: activeDebts.length,
    plannedSavingsMinor,
    emergencyBufferMinor,
    totalReservationsMinor,
    safeToSpendMinor,
    remainingDaysInCycle,
    dailySuggestionMinor,
    cycleStart,
    cycleEnd,
    breakdown,
    explanation,
    warnings,
  };
}
