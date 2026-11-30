'use client';

import { TransactionItem } from './transaction-item';
import type { Transaction, Category, PaymentMethod } from '@/types/transaction';

type Props = {
  transactions: Transaction[];
  isLoading: boolean;
  categoryMap: Record<string, Category>;
  paymentMap: Record<string, PaymentMethod>;
  onEdit: (tx: Transaction) => void;
  onDelete: (id: string) => void;
};

export function TransactionList({
  transactions,
  isLoading,
  categoryMap,
  paymentMap,
  onEdit,
  onDelete,
}: Props) {
  if (isLoading) {
    return (
      <p className='py-12 text-center text-sm text-ink-soft'>Loading…</p>
    );
  }

  if (transactions.length === 0) {
    return (
      <p className='py-12 text-center text-sm text-ink-soft'>
        No transactions found.
      </p>
    );
  }

  return (
    <ul className='flex flex-col gap-2'>
      {transactions.map((tx) => (
        <TransactionItem
          key={tx.id}
          transaction={tx}
          category={tx.categoryId ? (categoryMap[tx.categoryId] ?? null) : null}
          paymentMethod={tx.paymentMethodId ? (paymentMap[tx.paymentMethodId] ?? null) : null}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </ul>
  );
}
