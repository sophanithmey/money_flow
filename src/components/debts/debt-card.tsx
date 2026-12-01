import Link from 'next/link';
import { CalendarDays, ChevronRight } from 'lucide-react';

import type { Debt } from '@/lib/debts/debt-types';
import { formatMoney } from '@/lib/debts/debt-format';
import { DebtStatusBadge } from './debt-status';

export function DebtCard({ debt }: { readonly debt: Debt }) {
  const originalAmount = Number(debt.original_amount_minor);
  const totalPaid = Number(debt.total_paid_minor);
  const outstanding = Number(debt.outstanding_minor);

  const progress =
    originalAmount > 0
      ? Math.min(100, Math.max(0, (totalPaid / originalAmount) * 100))
      : 0;

  const isBorrowed = debt.direction === 'borrowed';

  const dueDate = debt.due_date
    ? new Intl.DateTimeFormat('en-GB', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        timeZone: 'UTC',
      }).format(new Date(`${debt.due_date}T00:00:00Z`))
    : null;

  return (
    <Link
      href={`/debts/${debt.id}`}
      className='group block rounded-card bg-surface p-4 transition-transform active:scale-[0.99]'
    >
      {/* Person and status */}
      <div className='flex items-start justify-between gap-3'>
        <div className='flex min-w-0 items-center gap-3'>
          <div
            className={`flex size-10 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
              isBorrowed ? 'bg-pastel-rose text-ink' : 'bg-pastel-mint text-ink'
            }`}
          >
            {debt.person_name.trim().charAt(0).toUpperCase() || '?'}
          </div>

          <div className='min-w-0'>
            <h3 className='truncate text-sm font-semibold text-ink'>
              {debt.person_name}
            </h3>
            <p className='mt-0.5 text-xs text-ink-soft'>
              {isBorrowed ? 'You borrowed' : 'You lent'}
            </p>
          </div>
        </div>

        <div className='shrink-0'>
          <DebtStatusBadge status={debt.computed_status} />
        </div>
      </div>

      {/* Outstanding balance */}
      <div className='mt-4 rounded-2xl bg-white px-3.5 py-3'>
        <p className='text-xs text-ink-soft'>Outstanding balance</p>

        <p className='mt-1 wrap-words text-xl font-bold text-ink'>
          {formatMoney(outstanding, debt.currency)}
        </p>

        <div className='mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-ink-soft'>
          <span>Original: {formatMoney(originalAmount, debt.currency)}</span>
          <span className='text-ink-faint'>•</span>
          <span className='text-green-700'>
            Paid: {formatMoney(totalPaid, debt.currency)}
          </span>
        </div>
      </div>

      {/* Repayment progress */}
      <div className='mt-4'>
        <div className='mb-2 flex items-center justify-between gap-2'>
          <span className='text-xs font-medium text-ink-soft'>
            Repayment progress
          </span>
          <span className='text-xs font-semibold tabular-nums text-ink'>
            {Math.round(progress)}%
          </span>
        </div>

        <div
          className='h-2 overflow-hidden rounded-full bg-white'
          role='progress'
          aria-label='Repayment progress'
          aria-valuenow={Math.round(progress)}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div
            className={`h-full rounded-full transition-all duration-500 ${
              isBorrowed ? 'bg-brand' : 'bg-green-600'
            }`}
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Footer */}
      <div className='mt-3 flex items-center justify-between gap-3 border-t border-line pt-3'>
        <div className='flex min-w-0 items-center gap-2 text-xs text-ink-soft'>
          <CalendarDays className='size-3.5 shrink-0' />

          <span className='truncate'>
            {dueDate ? `Due ${dueDate}` : 'No due date'}
          </span>
        </div>

        <span className='inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-ink'>
          Details
          <ChevronRight className='size-3.5' />
        </span>
      </div>
    </Link>
  );
}
