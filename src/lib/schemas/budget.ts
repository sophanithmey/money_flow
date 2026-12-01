import { z } from "zod";
import { CurrencyCodeSchema } from "@/lib/schemas";

const MonthSchema = z
  .string()
  .regex(/^\d{4}-(0[1-9]|1[0-2])$/, "Month must use YYYY-MM format");

export const BudgetMonthQuerySchema = z.object({
  month: MonthSchema,
  currency: CurrencyCodeSchema,
});

export const CreateBudgetSchema = z.object({
  categoryId: z.string().uuid().nullable().default(null),
  name: z.string().trim().min(1).max(80).optional(),
  amountMinor: z.number().int().positive().max(Number.MAX_SAFE_INTEGER),
  currency: CurrencyCodeSchema,
  month: MonthSchema,
});

export const UpdateBudgetSchema = z
  .object({
    categoryId: z.string().uuid().nullable().optional(),
    name: z.string().trim().min(1).max(80).optional(),
    amountMinor: z.number().int().positive().max(Number.MAX_SAFE_INTEGER).optional(),
    currency: CurrencyCodeSchema.optional(),
    month: MonthSchema.optional(),
  })
  .refine((value) => Object.keys(value).length > 0, {
    message: "At least one field must be provided",
  });

export type CreateBudgetInput = z.infer<typeof CreateBudgetSchema>;
export type UpdateBudgetInput = z.infer<typeof UpdateBudgetSchema>;
