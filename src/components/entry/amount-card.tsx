import { AmountText } from "./amount-text";
import { CategoryPill } from "./category-pill";
import { DatePill } from "./date-pill";
import { NotePill } from "./note-pill";
import { PaymentChips } from "./payment-chips";
import type { useTransactionDraft } from "@/hooks/use-transaction-draft";
import type { Category, PaymentMethod } from "@/types/transaction";

type Props = {
  draft: ReturnType<typeof useTransactionDraft>;
  categories: Category[];
  paymentMethods: PaymentMethod[];
};

/** The main card: amount, category, date, note and payment method. */
export function AmountCard({ draft, categories, paymentMethods }: Props) {
  const selectedCategory = categories.find((c) => c.id === draft.categoryId) ?? null;

  return (
    <section className="mt-4 rounded-card bg-surface p-4">
      <AmountText amount={draft.amount} currency={draft.currency} onToggleCurrency={draft.toggleCurrency} />
      <CategoryPill category={selectedCategory} />
      <div className="mt-5 grid grid-cols-2 gap-3">
        <DatePill date={draft.date} onChange={draft.setDate} />
        <NotePill value={draft.note} onChange={draft.setNote} />
      </div>
      <div className="mt-3">
        <PaymentChips
          value={draft.paymentMethodId}
          onChange={draft.setPaymentMethodId}
          paymentMethods={paymentMethods}
        />
      </div>
    </section>
  );
}
