'use client';

import { Search, SlidersHorizontal } from 'lucide-react';
import { cn } from '@/lib/cn';

type Props = {
  search: string;
  onSearchChange: (value: string) => void;
  showFilters: boolean;
  onToggleFilters: () => void;
};

export function SearchBar({
  search,
  onSearchChange,
  showFilters,
  onToggleFilters,
}: Props) {
  return (
    <div className='flex gap-2'>
      <div className='relative flex-1'>
        <Search className='absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-soft' />
        <input
          type='search'
          placeholder='Search notes…'
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          className='h-10 w-full rounded-chip bg-surface pl-9 pr-3 text-sm outline-none focus:ring-2 focus:ring-ink'
        />
      </div>
      <button
        type='button'
        onClick={onToggleFilters}
        className={cn(
          'flex size-10 shrink-0 items-center justify-center rounded-chip bg-surface',
          showFilters && 'bg-ink text-white',
        )}
        aria-pressed={showFilters}
        aria-label='Toggle filters'
      >
        <SlidersHorizontal className='size-4' />
      </button>
    </div>
  );
}
