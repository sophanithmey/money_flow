'use client';

import { Pencil, Trash2 } from 'lucide-react';
import { cn } from '@/lib/cn';
import { formatCurrency } from '@/lib/format-currency';
import { iconMap } from '@/lib/icon-map';
import { SyncBadge } from './sync-badge';
import type { Transaction, Category, PaymentMethod, CurrencyCode } from '@/types/transaction';

type Props = {
  transaction: Transaction;
  category: Category | null;
  paymentMethod: PaymentMethod | null;
  onEdit: (tx: Transaction) => void;
  onDelete: (id: string) => void;
};

export function TransactionItem({
  transaction: tx,
  category: cat,
  paymentMethod: pm,
  onEdit,
  onDelete,
}: Props) {
  const Icon = cat ? (iconMap[cat.icon] ?? iconMap['shapes']) : iconMap['shapes'];
  const isExpense = tx.kind === 'expense';

  return (
    <li className='flex items-center gap-3 rounded-card bg-surface px-4 py-3'>
      <span
        className={cn(
          'flex size-10 shrink-0 items-center justify-center rounded-full',
          cat?.color ?? 'bg-pastel-stone',
        )}
      >
        <Icon className='size-5' />
      </span>

      <div className='min-w-0 flex-1'>
        <div className='flex items-center gap-1.5'>
          <p className='truncate text-sm font-semibold text-ink'>
            {cat?.name ?? 'Uncategorized'}
          </p>
          <SyncBadge syncStatus={tx.syncStatus} />
        </div>
        <p className='truncate text-xs text-ink-soft'>
          {tx.note || pm?.name || tx.date}
        </p>
      </div>

      <div className='flex shrink-0 flex-col items-end gap-1'>
        <span
          className={cn(
            'text-sm font-bold',
            isExpense ? 'text-red-500' : 'text-green-600',
          )}
        >
          {isExpense ? '-' : '+'}
          {formatCurrency(tx.amountMinor, tx.currency as CurrencyCode)}
        </span>
        <span className='text-xs text-ink-faint'>{tx.date}</span>
      </div>

      <div className='flex shrink-0 gap-1'>
        <button
          type='button'
          aria-label='Edit'
          onClick={() => onEdit(tx)}
          className='flex size-8 items-center justify-center rounded-full text-ink-soft hover:bg-surface active:scale-90'
        >
          <Pencil className='size-4' />
        </button>
        <button
          type='button'
          aria-label='Delete'
          onClick={() => onDelete(tx.id)}
          className='flex size-8 items-center justify-center rounded-full text-ink-soft hover:text-red-500 active:scale-90'
        >
          <Trash2 className='size-4' />
        </button>
      </div>
    </li>
  );
}
