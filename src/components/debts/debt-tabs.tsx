'use client';

export type DebtTab = 'borrowed' | 'lent';

export function DebtTabs({
  value,
  onChange,
}: {
  value: DebtTab;
  onChange: (value: DebtTab) => void;
}) {
  const tabs: {
    value: DebtTab;
    label: string;
    description: string;
  }[] = [
    {
      value: 'borrowed',
      label: 'I Owe',
      description: 'Borrowed',
    },
    {
      value: 'lent',
      label: 'Owed to Me',
      description: 'Lent',
    },
  ];

  return (
    <div
      role='tablist'
      aria-label='Filter debts'
      className='grid grid-cols-2 gap-1 rounded-xl bg-gray-100/80 p-1'
    >
      {tabs.map((tab) => {
        const isActive = value === tab.value;

        return (
          <button
            key={tab.value}
            type='button'
            role='tab'
            aria-selected={isActive}
            onClick={() => onChange(tab.value)}
            className={`flex min-h-12 items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold transition-all duration-200 active:scale-[0.98] ${
              isActive
                ? 'bg-white text-gray-950 shadow-sm ring-1 ring-black/3'
                : 'text-gray-500 hover:bg-white/50 hover:text-gray-700'
            }`}
          >
            <span
              className={`flex size-7 items-center justify-center rounded-lg text-sm ${
                isActive
                  ? tab.value === 'borrowed'
                    ? 'bg-blue-50 text-blue-600'
                    : 'bg-emerald-50 text-emerald-600'
                  : 'text-gray-400'
              }`}
              aria-hidden='true'
            >
              {tab.value === 'borrowed' ? '↗' : '↙'}
            </span>

            <span>{tab.label}</span>
          </button>
        );
      })}
    </div>
  );
}
