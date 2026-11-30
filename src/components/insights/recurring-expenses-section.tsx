'use client';

import Link from 'next/link';
import { Repeat } from 'lucide-react';
import { formatCurrency } from '@/lib/format-currency';
import { formatShortDate } from '@/lib/insights/date-utils';
import type { RecurringExpense } from '@/types/insights';
import type { CurrencyCode } from '@/types/transaction';

type Props = {
  recurringExpenses: RecurringExpense[];
  currency: CurrencyCode;
};

const KIND_LABELS: Record<RecurringExpense['kind'], string> = {
  subscription: 'Subscription',
  bill: 'Bill',
  repeated: 'Repeated',
};

export function RecurringExpensesSection({
  recurringExpenses,
  currency,
}: Props) {
  return (
    <section
      aria-labelledby='insights-recurring-heading'
      className='flex flex-col gap-3'
    >
      <div className='flex items-baseline justify-between'>
        <h2
          id='insights-recurring-heading'
          className='text-xs font-semibold uppercase tracking-wide text-ink-soft'
        >
          Recurring Expenses
        </h2>
        <Link href='/subscriptions' className='text-xs font-semibold text-brand'>
          Manage subscriptions →
        </Link>
      </div>

      {recurringExpenses.length === 0 ? (
        <div className='rounded-card bg-surface p-4 text-center text-xs text-ink-soft'>
          No recurring bills, subscriptions, or repeated expenses detected yet.
        </div>
      ) : (
        <ul className='flex flex-col gap-2'>
          {recurringExpenses.map((item) => (
            <li
              key={item.id}
              className='flex items-center gap-3 rounded-card bg-surface px-4 py-3'
            >
              <span className='flex size-9 shrink-0 items-center justify-center rounded-full bg-pastel-mint text-ink'>
                <Repeat className='size-4' />
              </span>
              <div className='min-w-0 flex-1'>
                <div className='flex items-center gap-1.5'>
                  <p className='truncate text-sm font-semibold text-ink'>
                    {item.label}
                  </p>
                  <span className='shrink-0 rounded-chip bg-white px-2 py-0.5 text-[10px] font-semibold text-ink-soft'>
                    {KIND_LABELS[item.kind]}
                  </span>
                </div>
                <p className='truncate text-xs text-ink-soft'>
                  {item.frequencyLabel} · {item.occurrences}x · Last{' '}
                  {formatShortDate(item.lastDate)}
                </p>
              </div>
              <p className='shrink-0 text-sm font-bold text-ink'>
                ~{formatCurrency(item.averageAmount, currency)}
              </p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
