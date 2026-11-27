/** Auto-generated Supabase row types (keep in sync with migration). */

export interface CategoryRow {
  id: string;
  user_id: string;
  name: string;
  kind: "expense" | "income";
  icon: string;
  color: string;
  is_default: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface PaymentMethodRow {
  id: string;
  user_id: string;
  name: string;
  icon: string;
  color: string;
  is_default: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface TransactionRow {
  id: string;
  user_id: string;
  client_id: string | null;
  kind: "expense" | "income";
  currency: "USD" | "KHR";
  amount_minor: number;
  category_id: string | null;
  payment_method_id: string | null;
  note: string;
  date: string;
  created_at: string;
  updated_at: string;
}

export interface DailySummaryRow {
  user_id: string;
  date: string;
  currency: string;
  total_expense: number | null;
  total_income: number | null;
  transaction_count: number;
}

export interface MonthlySummaryRow {
  user_id: string;
  month: string;
  currency: string;
  total_expense: number | null;
  total_income: number | null;
  transaction_count: number;
}
