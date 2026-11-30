import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  advanceBillingDate,
  calculateSubscriptionCostSummaries,
} from "../subscription-utils";
import type { Subscription } from "../../../types/subscription";

describe("subscription-utils", () => {
  it("advances monthly, yearly, and custom billing dates with month-end clamping", () => {
    assert.equal(advanceBillingDate("2026-01-31", "monthly"), "2026-02-28");
    assert.equal(advanceBillingDate("2026-03-15", "yearly"), "2027-03-15");
    assert.equal(advanceBillingDate("2026-11-01", "custom", 14), "2026-11-15");
  });

  it("calculates monthly and yearly cost summaries only for active non-archived subscriptions", () => {
    const subs: Subscription[] = [
      {
        id: "1",
        name: "iCloud",
        currency: "USD",
        amountMinor: 1000, // $10/mo
        billingCycle: "monthly",
        customIntervalDays: null,
        nextBillingDate: "2026-12-01",
        categoryId: null,
        walletId: null,
        paymentMethodId: null,
        status: "active",
        isArchived: false,
        autoRemind: true,
        note: "",
        createdAt: "",
        updatedAt: "",
      },
      {
        id: "2",
        name: "Domain",
        currency: "USD",
        amountMinor: 12000, // $120/yr -> $10/mo
        billingCycle: "yearly",
        customIntervalDays: null,
        nextBillingDate: "2027-01-01",
        categoryId: null,
        walletId: null,
        paymentMethodId: null,
        status: "active",
        isArchived: false,
        autoRemind: true,
        note: "",
        createdAt: "",
        updatedAt: "",
      },
      {
        id: "3",
        name: "Paused",
        currency: "USD",
        amountMinor: 5000,
        billingCycle: "monthly",
        customIntervalDays: null,
        nextBillingDate: "2026-12-01",
        categoryId: null,
        walletId: null,
        paymentMethodId: null,
        status: "paused",
        isArchived: false,
        autoRemind: true,
        note: "",
        createdAt: "",
        updatedAt: "",
      },
      {
        id: "4",
        name: "Archived",
        currency: "USD",
        amountMinor: 5000,
        billingCycle: "monthly",
        customIntervalDays: null,
        nextBillingDate: "2026-12-01",
        categoryId: null,
        walletId: null,
        paymentMethodId: null,
        status: "active",
        isArchived: true,
        autoRemind: true,
        note: "",
        createdAt: "",
        updatedAt: "",
      },
    ];

    const summaries = calculateSubscriptionCostSummaries(subs);
    const usd = summaries.find((s) => s.currency === "USD")!;
    assert.equal(usd.activeCount, 2);
    assert.equal(usd.monthlyEquivalentMinor, 2000); // $20/mo
    assert.equal(usd.yearlyEquivalentMinor, 24000); // $240/yr
  });
});
