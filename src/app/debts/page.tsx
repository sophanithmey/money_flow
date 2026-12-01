import Link from 'next/link';
import { Plus } from 'lucide-react';

import { DebtList } from '@/components/debts/debt-list';
import { formatMoney } from '@/lib/debts/debt-format';
import { getDebts } from '@/lib/debts/debt-service';
import { createSupabaseServerClient } from '@/lib/supabase/server-client';

type Currency = 'USD' | 'KHR';

export default async function DebtsPage() {
  const supabase = await createSupabaseServerClient();
  const debts = await getDebts(supabase);

  const borrowed = debts.filter((debt) => debt.direction === 'borrowed');
  const lent = debts.filter((debt) => debt.direction === 'lent');

  const sum = (items: typeof debts, currency: Currency) =>
    items
      .filter((item) => item.currency === currency)
      .reduce((total, item) => total + item.outstanding_minor, 0);

  const borrowedUsd = sum(borrowed, 'USD');
  const borrowedKhr = sum(borrowed, 'KHR');
  const lentUsd = sum(lent, 'USD');
  const lentKhr = sum(lent, 'KHR');

  return (
    <div className='flex flex-col gap-4 pt-4 pb-6'>
      <header className='flex items-center justify-between gap-3'>
        <div>
          <h1 className='text-xl font-bold text-ink'>Debts</h1>
          <p className='text-xs text-ink-soft'>Borrowed and lent money</p>
        </div>

        <Link
          href='/debts/new'
          className='inline-flex min-h-9 items-center gap-1 rounded-chip bg-ink px-3.5 text-xs font-semibold text-white transition-transform active:scale-95'
        >
          <Plus className='size-3.5' />
          Add
        </Link>
      </header>

      <section aria-label='Debt overview' className='grid grid-cols-2 gap-3'>
        <SummaryCard
          title='I owe'
          usd={borrowedUsd}
          khr={borrowedKhr}
          theme='rose'
        />

        <SummaryCard
          title='Owed to me'
          usd={lentUsd}
          khr={lentKhr}
          theme='mint'
        />

        <SummaryCard
          title='Net balance'
          usd={lentUsd - borrowedUsd}
          khr={lentKhr - borrowedKhr}
          theme='lavender'
          wide
        />
      </section>

      <DebtList initialDebts={debts} />
    </div>
  );
}

function SummaryCard({
  title,
  usd,
  khr,
  theme,
  wide = false,
}: {
  readonly title: string;
  readonly usd: number;
  readonly khr: number;
  readonly theme: 'rose' | 'mint' | 'lavender';
  readonly wide?: boolean;
}) {
  const styles = {
    rose: 'bg-pastel-rose',
    mint: 'bg-pastel-mint',
    lavender: 'bg-pastel-lavender',
  }[theme];

  return (
    <article
      className={`rounded-card p-4 ${styles} ${wide ? 'col-span-2' : ''}`}
    >
      <p className='text-xs text-ink-soft'>{title}</p>
      <div
        className={wide ? 'mt-1 flex items-end justify-between gap-3' : 'mt-1'}
      >
        <p className='break-words text-lg font-bold text-ink'>
          {formatMoney(usd, 'USD')}
        </p>
        <p
          className={`text-xs font-medium text-ink-soft ${wide ? '' : 'mt-0.5'}`}
        >
          {formatMoney(khr, 'KHR')}
        </p>
      </div>
    </article>
  );
}
