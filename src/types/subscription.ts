import type { CurrencyCode } from "@/types/transaction";

export type BillingCycle =
  | "weekly"
  | "monthly"
  | "quarterly"
  | "yearly"
  | "custom";

export type SubscriptionStatus = "active" | "paused" | "cancelled";

export type Subscription = {
  id: string;
  name: string;
  currency: CurrencyCode;
  amountMinor: number;
  billingCycle: BillingCycle;
  customIntervalDays: number | null;
  nextBillingDate: string; // YYYY-MM-DD
  categoryId: string | null;
  walletId: string | null;
  paymentMethodId: string | null;
  status: SubscriptionStatus;
  isArchived: boolean;
  autoRemind: boolean;
  note: string;
  createdAt: string;
  updatedAt: string;
};

export type SubscriptionPayment = {
  id: string;
  subscriptionId: string;
  transactionId: string | null;
  currency: CurrencyCode;
  amountMinor: number;
  paidAt: string;
  billingPeriodDate: string | null;
  status: "paid" | "skipped" | "failed";
  note: string;
  createdAt: string;
};

export type SubscriptionCostSummary = {
  currency: CurrencyCode;
  monthlyEquivalentMinor: number;
  yearlyEquivalentMinor: number;
  activeCount: number;
};

export type SubscriptionWalletOption = {
  id: string;
  name: string;
  currency: CurrencyCode;
  type: string;
};
