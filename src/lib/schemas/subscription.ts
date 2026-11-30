import { z } from "zod";
import { CurrencyCodeSchema } from "@/lib/schemas";

export const BillingCycleSchema = z.enum([
  "weekly",
  "monthly",
  "quarterly",
  "yearly",
  "custom",
]);

export const SubscriptionStatusSchema = z.enum([
  "active",
  "paused",
  "cancelled",
]);

const IsoDateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be YYYY-MM-DD");

export const CreateSubscriptionSchema = z
  .object({
    name: z.string().trim().min(1, "Name is required").max(100),
    currency: CurrencyCodeSchema,
    amountMinor: z.number().int().positive("Amount must be positive"),
    billingCycle: BillingCycleSchema,
    customIntervalDays: z.number().int().positive().max(3650).nullable().optional(),
    nextBillingDate: IsoDateSchema,
    categoryId: z.string().uuid().nullable().optional(),
    walletId: z.string().uuid().nullable().optional(),
    paymentMethodId: z.string().uuid().nullable().optional(),
    status: SubscriptionStatusSchema.default("active"),
    autoRemind: z.boolean().default(true),
    note: z.string().max(500).default(""),
  })
  .refine(
    (data) =>
      data.billingCycle !== "custom" ||
      (typeof data.customIntervalDays === "number" && data.customIntervalDays > 0),
    {
      message: "Custom billing cycle requires interval days",
      path: ["customIntervalDays"],
    },
  );

export const UpdateSubscriptionSchema = z.object({
  name: z.string().trim().min(1).max(100).optional(),
  currency: CurrencyCodeSchema.optional(),
  amountMinor: z.number().int().positive().optional(),
  billingCycle: BillingCycleSchema.optional(),
  customIntervalDays: z.number().int().positive().max(3650).nullable().optional(),
  nextBillingDate: IsoDateSchema.optional(),
  categoryId: z.string().uuid().nullable().optional(),
  walletId: z.string().uuid().nullable().optional(),
  paymentMethodId: z.string().uuid().nullable().optional(),
  status: SubscriptionStatusSchema.optional(),
  isArchived: z.boolean().optional(),
  autoRemind: z.boolean().optional(),
  note: z.string().max(500).optional(),
});

export const ConfirmSubscriptionPaymentSchema = z.object({
  paidAt: IsoDateSchema.optional(),
  walletId: z.string().uuid().nullable().optional(),
  note: z.string().max(500).optional(),
});

export type CreateSubscriptionInput = z.infer<typeof CreateSubscriptionSchema>;
export type UpdateSubscriptionInput = z.infer<typeof UpdateSubscriptionSchema>;
export type ConfirmSubscriptionPaymentInput = z.infer<
  typeof ConfirmSubscriptionPaymentSchema
>;
