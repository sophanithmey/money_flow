# MoneyFlow Supabase Database Setup

## Migration Order

Run the SQL files in `supabase/migrations/` in numeric order:

1. `0001_transaction_management.sql` — `categories`, `payment_methods`, `transactions`, summary views, `set_updated_at()`, and `seed_default_data()`
2. `0002_offline_idempotency.sql` — `transactions.client_id` and unique `(user_id, client_id)` index
3. `0003_view_security_invoker.sql` — sets `security_invoker = true` on summary views
4. `0004_profiles_and_wallets.sql` — `profiles`, `wallets`, `transactions.wallet_id`, and `on_auth_user_created_profile` trigger
5. `0005_subscriptions_and_debts.sql` — `subscriptions`, `subscription_payments`, `debts`, `debt_payments`
6. `0006_splits_receipts_reviews.sql` — `split_expenses`, `split_participants`, `split_settlements`, `receipts`, `financial_reviews`
7. `0007_savings_reserves.sql` — `savings_reserves`
8. `0008_subscription_manager_enhancements.sql` — subscription archive and custom billing-cycle support
9. `0009_debt_repayment_support.sql` — debt balance view and atomic repayment RPC
10. `0010_budget_planner.sql` — personal monthly/category budgets, RLS, and expense lookup index

## Option A: Supabase SQL Editor (Manual)

1. Open your Supabase project → **SQL Editor**.
2. Paste and run each migration file in order (`0001` through `0010`).
3. Verify under **Table Editor** and **Authentication → Policies** that RLS is enabled on every table.

## Option B: Supabase CLI

```bash
supabase link --project-ref <your-project-ref>
supabase db push
```

## Design Notes

- **No Duplicate Tables**: `categories`, `payment_methods`, and `transactions` from `0001` are preserved and extended (`transactions.wallet_id` added non-destructively).
- **Monetary Values**: Stored as `bigint` in integer minor units (`USD` in cents, `KHR` in whole riel).
- **Multi-Tenant Isolation**: Every table enforces `auth.uid() = user_id` (or `auth.uid() = id` on `profiles`), and child tables (`subscription_payments`, `debt_payments`, `split_participants`, `split_settlements`) also verify parent row ownership in their `with check` RLS policies.
- **Budgets**: `budgets` stores monthly total and optional category limits in minor units. Migration `0010` applies user-scoped RLS; household budgets are not enabled.
