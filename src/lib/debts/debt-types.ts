
export type DebtDirection = "borrowed" | "lent";

export type DebtStatus =
  | "active"
  | "paid"
  | "overdue"
  | "cancelled";

export type Currency = "USD" | "KHR";

export interface Debt {
  id: string;
  person_name: string;
  direction: DebtDirection;
  original_amount_minor: number;
  total_paid_minor: number;
  outstanding_minor: number;
  currency: Currency;
  due_date: string | null;
  interest_rate: number | null;
  note: string;
  computed_status: DebtStatus;
  created_at: string;
}

export interface DebtPayment {
  id: string;
  debt_id: string;
  transaction_id: string;
  amount_minor: number;
  currency: Currency;
  payment_date: string;
  note: string;
  created_at: string;
}
