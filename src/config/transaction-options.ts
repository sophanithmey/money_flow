import {
  Briefcase, Bus, Clapperboard, Coffee, Gift, HeartPulse, Laptop, Receipt,
  Shapes, ShoppingBag, ShoppingBasket, Utensils, type LucideIcon,
} from "lucide-react";
import type { TransactionKind } from "@/types/transaction";

export type CategoryOption = {
  id: string;
  label: string;
  icon: LucideIcon;
  /** Tailwind background class for the soft pastel tone. */
  tone: string;
};

export const EXPENSE_CATEGORIES: CategoryOption[] = [
  { id: "meal", label: "Meal", icon: Utensils, tone: "bg-pastel-peach" },
  { id: "coffee", label: "Coffee", icon: Coffee, tone: "bg-pastel-sand" },
  { id: "groceries", label: "Groceries", icon: ShoppingBasket, tone: "bg-pastel-mint" },
  { id: "transportation", label: "Transportation", icon: Bus, tone: "bg-pastel-sky" },
  { id: "shopping", label: "Shopping", icon: ShoppingBag, tone: "bg-pastel-rose" },
  { id: "entertainment", label: "Entertainment", icon: Clapperboard, tone: "bg-pastel-lavender" },
  { id: "bills", label: "Bills", icon: Receipt, tone: "bg-pastel-butter" },
  { id: "healthcare", label: "Healthcare", icon: HeartPulse, tone: "bg-pastel-sage" },
  { id: "other", label: "Other", icon: Shapes, tone: "bg-pastel-stone" },
];

export const INCOME_CATEGORIES: CategoryOption[] = [
  { id: "salary", label: "Salary", icon: Briefcase, tone: "bg-pastel-mint" },
  { id: "freelance", label: "Freelance", icon: Laptop, tone: "bg-pastel-sky" },
  { id: "gift", label: "Gift", icon: Gift, tone: "bg-pastel-rose" },
  { id: "other-income", label: "Other", icon: Shapes, tone: "bg-pastel-stone" },
];

export function categoriesFor(kind: TransactionKind) {
  return kind === "expense" ? EXPENSE_CATEGORIES : INCOME_CATEGORIES;
}

export function findCategory(kind: TransactionKind, id: string) {
  const list = categoriesFor(kind);
  return list.find((c) => c.id === id) ?? list[0];
}

export const PAYMENT_METHODS = [
  { id: "cash", label: "Cash" },
  { id: "credit-card", label: "Credit Card" },
  { id: "debit-card", label: "Debit Card" },
  { id: "aba", label: "ABA" },
  { id: "acleda", label: "ACLEDA" },
  { id: "wing", label: "Wing" },
  { id: "digital-wallet", label: "Digital Wallet" },
] as const;

export const DEFAULT_PAYMENT_ID = PAYMENT_METHODS[0].id;
