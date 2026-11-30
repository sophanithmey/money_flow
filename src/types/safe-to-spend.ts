import type { CurrencyCode } from "@/types/transaction";

export type WalletType =
  | "cash"
  | "bank"
  | "card"
  | "ewallet"
  | "savings"
  | "credit"
  | "other";

export type SafeToSpendWallet = {
  id: string;
  name: string;
  type: WalletType;
  currency: CurrencyCode;
  balanceMinor: number;
  isArchived?: boolean;
  /** Credit limit / credit line accounts are excluded from liquid cash. */
  isCreditLimit?: boolean;
};

export type SafeToSpendCommitment = {
  id: string;
  name: string;
  currency: CurrencyCode;
  amountMinor: number;
  nextBillingDate: string; // YYYY-MM-DD
  status: "active" | "paused" | "cancelled";
};

export type SafeToSpendCommitmentPayment = {
  subscriptionId: string;
  paidAt: string; // YYYY-MM-DD
  status: "paid" | "skipped" | "failed";
  transactionId?: string | null;
};

export type SafeToSpendDebt = {
  id: string;
  direction: "owed_to_me" | "i_owe";
  counterpartyName: string;
  currency: CurrencyCode;
  remainingMinor: number;
  dueDate: string | null;
  status: "open" | "partial" | "settled" | "forgiven";
};

export type SavingsReserveConfig = {
  currency: CurrencyCode;
  plannedSavingsMinor: number;
  emergencyBufferMinor: number;
};

export type SafeToSpendBreakdownStep = {
  id: string;
  label: string;
  amountMinor: number;
  operation: "start" | "subtract" | "result";
  detail: string;
};

export type SafeToSpendResult = {
  currency: CurrencyCode;
  hasSufficientData: boolean;
  liquidBalanceMinor: number;
  excludedCreditWalletsCount: number;
  upcomingCommitmentsMinor: number;
  upcomingCommitmentsCount: number;
  skippedPaidCommitmentsCount: number;
  reservedDebtMinor: number;
  reservedDebtCount: number;
  plannedSavingsMinor: number;
  emergencyBufferMinor: number;
  totalReservationsMinor: number;
  safeToSpendMinor: number;
  remainingDaysInCycle: number;
  dailySuggestionMinor: number;
  cycleStart: string;
  cycleEnd: string;
  breakdown: SafeToSpendBreakdownStep[];
  explanation: string;
  warnings: string[];
};
