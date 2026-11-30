'use client';

import { useQueryClient } from '@tanstack/react-query';
import { syncOutbox } from '@/lib/offline-sync';
import type { SyncStatus } from '@/types/transaction';

type Props = {
  syncStatus: SyncStatus | undefined;
};

export function SyncBadge({ syncStatus }: Props) {
  const queryClient = useQueryClient();

  if (syncStatus === 'pending') {
    return (
      <span className='rounded-chip bg-pastel-butter px-1.5 py-0.5 text-[10px] font-semibold text-ink'>
        Pending
      </span>
    );
  }

  if (syncStatus === 'syncing') {
    return (
      <span className='rounded-chip bg-pastel-sky px-1.5 py-0.5 text-[10px] font-semibold text-ink'>
        Syncing
      </span>
    );
  }

  if (syncStatus === 'failed') {
    return (
      <button
        type='button'
        onClick={() => void syncOutbox(queryClient, { includeFailed: true })}
        className='rounded-chip bg-pastel-rose px-1.5 py-0.5 text-[10px] font-semibold text-red-600 underline'
      >
        Failed · Retry
      </button>
    );
  }

  return null;
}
