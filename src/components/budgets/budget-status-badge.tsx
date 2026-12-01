import { getBudgetStatusClasses, getBudgetStatusLabel } from "@/lib/budgets/budget-format";
import type { BudgetStatusLabel } from "@/types/budget";

export function BudgetStatusBadge({ status }: { status: BudgetStatusLabel }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center rounded-chip px-2.5 py-1 text-[11px] font-semibold ${getBudgetStatusClasses(status)}`}
    >
      {getBudgetStatusLabel(status)}
    </span>
  );
}
