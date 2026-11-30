
import { z } from "zod";

export const debtSchema = z.object({
  personName: z.string().trim().min(1).max(120),
  direction: z.enum(["borrowed", "lent"]),
  amountMinor: z.number().int().positive(),
  currency: z.enum(["USD", "KHR"]),
  dueDate: z.string().date().nullable().optional(),
  interestRate: z.number().min(0).max(100).nullable().optional(),
  note: z.string().max(1000).default(""),
});

export const repaymentSchema = z.object({
  amountMinor: z.number().int().positive(),
  currency: z.enum(["USD", "KHR"]),
  paymentDate: z.string().date(),
  paymentMethodId: z.string().uuid().nullable().optional(),
  categoryId: z.string().uuid().nullable().optional(),
  note: z.string().max(1000).default(""),
  idempotencyKey: z.string().uuid(),
});

export const reservationSchema = z.object({
  amountMinor: z.number().int().positive(),
  currency: z.enum(["USD", "KHR"]),
  dueDate: z.string().date(),
});
