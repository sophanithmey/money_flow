import { z } from 'zod';

// ─── Shared primitives ────────────────────────────────────────────────────────

export const TransactionKindSchema = z.enum(['expense', 'income']);
export const CurrencyCodeSchema = z.enum(['USD', 'KHR']);

// ─── Category ─────────────────────────────────────────────────────────────────

export const CreateCategorySchema = z.object({
  name: z.string().min(1, 'Name is required').max(50),
  kind: TransactionKindSchema,
  icon: z.string().min(1).max(50).default('shapes'),
  color: z.string().min(1).max(60).default('bg-pastel-stone'),
  sortOrder: z.number().int().min(0).default(0),
});

export const UpdateCategorySchema = CreateCategorySchema.partial().extend({
  sortOrder: z.number().int().min(0).optional(),
});

export type CreateCategoryInput = z.infer<typeof CreateCategorySchema>;
export type UpdateCategoryInput = z.infer<typeof UpdateCategorySchema>;

// ─── Payment Method ───────────────────────────────────────────────────────────

export const CreatePaymentMethodSchema = z.object({
  name: z.string().min(1, 'Name is required').max(50),
  icon: z.string().min(1).max(50).default('wallet'),
  color: z.string().min(1).max(60).default('bg-pastel-sky'),
  sortOrder: z.number().int().min(0).default(0),
});

export const UpdatePaymentMethodSchema =
  CreatePaymentMethodSchema.partial().extend({
    sortOrder: z.number().int().min(0).optional(),
  });

export type CreatePaymentMethodInput = z.infer<
  typeof CreatePaymentMethodSchema
>;
export type UpdatePaymentMethodInput = z.infer<
  typeof UpdatePaymentMethodSchema
>;

// ─── Transaction ──────────────────────────────────────────────────────────────

export const CreateTransactionSchema = z.object({
  clientId: z.string().uuid('Invalid clientId').optional(),
  kind: TransactionKindSchema,
  currency: CurrencyCodeSchema,
  amountMinor: z.number().int().positive('Amount must be positive'),
  categoryId: z.string().uuid('Invalid category').nullable().default(null),
  paymentMethodId: z
    .string()
    .uuid('Invalid payment method')
    .nullable()
    .default(null),
  note: z.string().max(500).default(''),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be YYYY-MM-DD'),
});

export const UpdateTransactionSchema = CreateTransactionSchema.partial();

export const TransactionFiltersSchema = z.object({
  kind: TransactionKindSchema.optional(),
  categoryId: z.string().uuid().optional(),
  paymentMethodId: z.string().uuid().optional(),
  dateFrom: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional(),
  dateTo: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional(),
  currency: CurrencyCodeSchema.optional(),
  search: z.string().max(200).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(30),
});

export type CreateTransactionInput = z.infer<typeof CreateTransactionSchema>;
export type UpdateTransactionInput = z.infer<typeof UpdateTransactionSchema>;
export type TransactionFiltersInput = z.infer<typeof TransactionFiltersSchema>;
