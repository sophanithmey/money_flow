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
    className: 'bg-pastel-sky text-ink',
    dotClassName: 'bg-brand',
  },
  paid: {
    label: 'Paid',
    className: 'bg-pastel-mint text-ink',
    dotClassName: 'bg-green-600',
  },
  overdue: {
    label: 'Overdue',
    className: 'bg-pastel-rose text-red-700',
    dotClassName: 'bg-red-500',
  },
  cancelled: {
    label: 'Cancelled',
    className: 'bg-surface text-ink-soft',
    dotClassName: 'bg-ink-faint',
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
