'use client';

import { cn } from '@/lib/cn';
import type {
  TransactionFilters,
  TransactionKind,
  CurrencyCode,
} from '@/types/transaction';
import type { Category } from '@/types/transaction';
import type { PaymentMethod } from '@/types/transaction';

type Props = {
  filters: TransactionFilters;
  onChange: (f: TransactionFilters) => void;
  categories: Category[];
  paymentMethods: PaymentMethod[];
};

export function FilterPanel({
  filters,
  onChange,
  categories,
  paymentMethods,
}: Props) {
  return (
    <div className='flex flex-col gap-3 rounded-card bg-surface p-4'>
      {/* Kind */}
      <div>
        <p className='mb-1 text-xs font-semibold uppercase tracking-wide text-ink-soft'>
          Type
        </p>
        <div className='flex gap-2'>
          {(['expense', 'income'] as TransactionKind[]).map((k) => (
            <button
              key={k}
              type='button'
              onClick={() =>
                onChange({
                  ...filters,
                  kind: filters.kind === k ? undefined : k,
                })
              }
              className={cn(
                'rounded-chip px-4 py-1.5 text-sm font-medium transition-colors',
                filters.kind === k
                  ? 'bg-ink text-white'
                  : 'bg-white text-ink-soft',
              )}
            >
              {k.charAt(0).toUpperCase() + k.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Currency */}
      <div>
        <p className='mb-1 text-xs font-semibold uppercase tracking-wide text-ink-soft'>
          Currency
        </p>
        <div className='flex gap-2'>
          {(['USD', 'KHR'] as CurrencyCode[]).map((c) => (
            <button
              key={c}
              type='button'
              onClick={() =>
                onChange({
                  ...filters,
                  currency: filters.currency === c ? undefined : c,
                })
              }
              className={cn(
                'rounded-chip px-4 py-1.5 text-sm font-medium transition-colors',
                filters.currency === c
                  ? 'bg-ink text-white'
                  : 'bg-white text-ink-soft',
              )}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {/* Date range */}
      <div className='grid grid-cols-2 gap-2'>
        <div>
          <label className='mb-1 block text-xs font-semibold uppercase tracking-wide text-ink-soft'>
            From
          </label>
          <input
            type='date'
            value={filters.dateFrom ?? ''}
            onChange={(e) =>
              onChange({ ...filters, dateFrom: e.target.value || undefined })
            }
            className='h-9 w-full rounded-chip bg-white px-3 text-sm outline-none focus:ring-2 focus:ring-ink'
          />
        </div>
        <div>
          <label className='mb-1 block text-xs font-semibold uppercase tracking-wide text-ink-soft'>
            To
          </label>
          <input
            type='date'
            value={filters.dateTo ?? ''}
            onChange={(e) =>
              onChange({ ...filters, dateTo: e.target.value || undefined })
            }
            className='h-9 w-full rounded-chip bg-white px-3 text-sm outline-none focus:ring-2 focus:ring-ink'
          />
        </div>
      </div>

      {/* Category */}
      <div>
        <label className='mb-1 block text-xs font-semibold uppercase tracking-wide text-ink-soft'>
          Category
        </label>
        <select
          value={filters.categoryId ?? ''}
          onChange={(e) =>
            onChange({ ...filters, categoryId: e.target.value || undefined })
          }
          className='h-9 w-full rounded-chip bg-white px-3 text-sm outline-none focus:ring-2 focus:ring-ink'
        >
          <option value=''>All categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      {/* Payment method */}
      <div>
        <label className='mb-1 block text-xs font-semibold uppercase tracking-wide text-ink-soft'>
          Payment method
        </label>
        <select
          value={filters.paymentMethodId ?? ''}
          onChange={(e) =>
            onChange({
              ...filters,
              paymentMethodId: e.target.value || undefined,
            })
          }
          className='h-9 w-full rounded-chip bg-white px-3 text-sm outline-none focus:ring-2 focus:ring-ink'
        >
          <option value=''>All methods</option>
          {paymentMethods.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
      </div>

      <button
        type='button'
        onClick={() => onChange({})}
        className='mt-1 self-start text-xs text-ink-soft underline'
      >
        Clear all filters
      </button>
    </div>
  );
}
