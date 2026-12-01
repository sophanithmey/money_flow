'use client';

import { ArrowDownLeft, ArrowUpRight } from 'lucide-react';

export type DebtTab = 'borrowed' | 'lent';

export function DebtTabs({
  value,
  onChange,
}: {
  readonly value: DebtTab;
  readonly onChange: (value: DebtTab) => void;
}) {
  const tabs: {
    value: DebtTab;
    label: string;
  }[] = [
    {
      value: 'borrowed',
      label: 'I Owe',
    },
    {
      value: 'lent',
      label: 'Owed to Me',
    },
  ];

  return (
    <div role='tablist' aria-label='Filter debts' className='flex gap-1.5'>
      {tabs.map((tab) => {
        const isActive = value === tab.value;

        return (
          <button
            key={tab.value}
            type='button'
            role='tab'
            aria-selected={isActive}
            onClick={() => onChange(tab.value)}
            className={`inline-flex min-h-9 items-center gap-1.5 rounded-chip px-3.5 text-xs font-semibold transition-colors active:scale-[0.98] ${
              isActive ? 'bg-ink text-white' : 'bg-surface text-ink-soft'
            }`}
          >
            {tab.value === 'borrowed' ? (
              <ArrowUpRight className='size-3.5' aria-hidden='true' />
            ) : (
              <ArrowDownLeft className='size-3.5' aria-hidden='true' />
            )}
            <span>{tab.label}</span>
          </button>
        );
      })}
    </div>
  );
}
