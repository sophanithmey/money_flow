import type { DebtStatus } from '@/lib/debts/debt-types';

const statusConfig: Record<
  DebtStatus,
  {
    label: string;
    className: string;
    dotClassName: string;
  }
> = {
  active: {
    label: 'Active',
    className: 'bg-blue-50 text-blue-700 ring-blue-600/10',
    dotClassName: 'bg-blue-500',
  },
  paid: {
    label: 'Paid',
    className: 'bg-emerald-50 text-emerald-700 ring-emerald-600/10',
    dotClassName: 'bg-emerald-500',
  },
  overdue: {
    label: 'Overdue',
    className: 'bg-rose-50 text-rose-700 ring-rose-600/10',
    dotClassName: 'bg-rose-500',
  },
  cancelled: {
    label: 'Cancelled',
    className: 'bg-gray-100 text-gray-600 ring-gray-500/10',
    dotClassName: 'bg-gray-400',
  },
};

export function DebtStatusBadge({ status }: { status: DebtStatus }) {
  const config = statusConfig[status];

  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ring-inset sm:text-xs ${config.className}`}
    >
      <span
        className={`size-1.5 rounded-full ${config.dotClassName}`}
        aria-hidden='true'
      />
      {config.label}
    </span>
  );
}
