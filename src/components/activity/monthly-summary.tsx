'use client';

import { formatCurrency } from '@/lib/format-currency';

type Props = {
  income: number;
  expense: number;
};

export function MonthlySummary({ income, expense }: Props) {
  const balance = income - expense;
  const isPositive = balance >= 0;

  return (
    <div className='mt-4 flex flex-col gap-3'>
      <div className='grid grid-cols-2 gap-3'>
        <div className='rounded-card bg-pastel-mint p-4'>
          <p className='text-xs text-ink-soft'>Income</p>
          <p className='mt-1 text-lg font-bold text-ink'>
            {formatCurrency(income, 'USD')}
          </p>
        </div>
        <div className='rounded-card bg-pastel-rose p-4'>
          <p className='text-xs text-ink-soft'>Expenses</p>
          <p className='mt-1 text-lg font-bold text-ink'>
            {formatCurrency(expense, 'USD')}
          </p>
        </div>
      </div>
      <div className='rounded-card bg-surface px-4 py-3 flex items-center justify-between'>
        <p className='text-sm text-ink-soft'>Remaining balance</p>
        <p className={`text-base font-bold ${isPositive ? 'text-green-600' : 'text-red-500'}`}>
          {isPositive ? '+' : ''}{formatCurrency(balance, 'USD')}
        </p>
      </div>
    </div>
  );
}
