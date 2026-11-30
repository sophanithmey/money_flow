'use client';

import { useCallback, useEffect, useState, useSyncExternalStore } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import {
  getSyncCounts,
  getUnsyncedTransactions,
  subscribeOfflineSync,
  syncOutbox,
  type SyncCounts,
} from '@/lib/offline-sync';
import type { LocalTransaction } from '@/lib/db/dexie-db';

function subscribe(callback: () => void) {
  window.addEventListener('online', callback);
  window.addEventListener('offline', callback);
  return () => {
    window.removeEventListener('online', callback);
    window.removeEventListener('offline', callback);
  };
}

export function useOnlineStatus(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => navigator.onLine, // client snapshot — always live
    () => true, // server snapshot — assume online for SSR
  );
}

export function useSyncCounts(): SyncCounts {
  const [counts, setCounts] = useState<SyncCounts>({
    pending: 0,
    syncing: 0,
    failed: 0,
  });

  useEffect(() => {
    let active = true;
    const refresh = () => {
      getSyncCounts()
        .then((next) => {
          if (active) setCounts(next);
        })
        .catch(() => {});
    };

    refresh();
    const unsub = subscribeOfflineSync(refresh);
    return () => {
      active = false;
      unsub();
    };
  }, []);

  return counts;
}

export function useUnsyncedTransactions(): LocalTransaction[] {
  const [items, setItems] = useState<LocalTransaction[]>([]);

  useEffect(() => {
    let active = true;
    const refresh = () => {
      getUnsyncedTransactions()
        .then((next) => {
          if (active) setItems(next);
        })
        .catch(() => {});
    };

    refresh();
    const unsub = subscribeOfflineSync(refresh);
    return () => {
      active = false;
      unsub();
    };
  }, []);

  return items;
}

/**
 * Automatically syncs queued offline transactions on mount, when returning online,
 * and when the app resumes visibility/focus.
 */
export function useAutoOfflineSync() {
  const queryClient = useQueryClient();

  const triggerSync = useCallback(
    (includeFailed = false) => {
      if (typeof navigator !== 'undefined' && !navigator.onLine) return;
      void syncOutbox(queryClient, { includeFailed });
    },
    [queryClient],
  );

  useEffect(() => {
    triggerSync(false);

    const onOnline = () => triggerSync(true);
    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        triggerSync(false);
      }
    };
    const onFocus = () => triggerSync(false);

    window.addEventListener('online', onOnline);
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('focus', onFocus);

    return () => {
      window.removeEventListener('online', onOnline);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('focus', onFocus);
    };
  }, [triggerSync]);

  return {
    syncNow: () => triggerSync(true),
  };
}
