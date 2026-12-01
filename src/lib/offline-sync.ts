import type { QueryClient } from '@tanstack/react-query';
import { getDb, type LocalTransaction } from '@/lib/db/dexie-db';
import { getActiveUserId } from '@/lib/supabase/active-user';
import { transactionRepository } from '@/repositories/client-repositories';
import type { CreateTransactionInput } from '@/lib/schemas';
import type { Category, PaymentMethod } from '@/types/transaction';

export type SyncCounts = {
  pending: number;
  syncing: number;
  failed: number;
};

const listeners = new Set<() => void>();

export function subscribeOfflineSync(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function emitOfflineSyncChange() {
  listeners.forEach((fn) => fn());
}

function isNetworkError(error: unknown): boolean {
  if (typeof navigator !== 'undefined' && !navigator.onLine) return true;
  if (error instanceof TypeError) return true;
  if (error instanceof Error) {
    const msg = error.message.toLowerCase();
    return (
      msg.includes('failed to fetch') ||
      msg.includes('network') ||
      msg.includes('load failed')
    );
  }
  return false;
}

/** Persists a new transaction locally in Dexie and enqueues it in the outbox. */
export async function queueCreateTransaction(
  input: CreateTransactionInput,
): Promise<LocalTransaction> {
  const userId = await getActiveUserId();
  if (!userId) {
    throw new Error('Authentication required');
  }

  const db = getDb();
  const clientId = input.clientId ?? crypto.randomUUID();
  const now = new Date().toISOString();

  const localTx: LocalTransaction = {
    id: clientId,
    userId,
    clientId,
    kind: input.kind,
    currency: input.currency,
    amountMinor: input.amountMinor,
    categoryId: input.categoryId ?? null,
    paymentMethodId: input.paymentMethodId ?? null,
    note: input.note ?? '',
    date: input.date,
    createdAt: now,
    updatedAt: now,
    syncStatus: 'pending',
  };

  await db.transaction('rw', db.transactions, db.outbox, async () => {
    await db.transactions.put(localTx);
    await db.outbox.add({
      userId,
      clientMutationId: clientId,
      entity: 'transaction',
      entityId: clientId,
      operation: 'create',
      payload: { ...input, clientId },
      status: 'pending',
      retryCount: 0,
      createdAt: Date.now(),
    });
  });

  emitOfflineSyncChange();
  return localTx;
}

let syncPromise: Promise<{ synced: number; failed: number }> | null = null;

/**
 * Replays queued outbox mutations sequentially for the active user
 * with a concurrency lock and server-side clientId idempotency.
 */
export async function syncOutbox(
  queryClient?: QueryClient,
  options: { includeFailed?: boolean } = {},
): Promise<{ synced: number; failed: number }> {
  if (typeof window === 'undefined') return { synced: 0, failed: 0 };
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return { synced: 0, failed: 0 };
  }
  if (syncPromise) return syncPromise;

  syncPromise = (async () => {
    const userId = await getActiveUserId();
    if (!userId) return { synced: 0, failed: 0 };

    const db = getDb();
    const statuses = options.includeFailed
      ? ['pending', 'failed']
      : ['pending'];
    const items = await db.outbox
      .where('[userId+status]')
      .anyOf(statuses.map((status) => [userId, status]))
      .sortBy('createdAt');

    let synced = 0;
    let failed = 0;

    for (const item of items) {
      if (typeof navigator !== 'undefined' && !navigator.onLine) break;
      if (item.id === undefined) continue;

      await db.transaction('rw', db.outbox, db.transactions, async () => {
        await db.outbox.update(item.id!, {
          status: 'syncing',
          error: undefined,
        });
        await db.transactions.update(item.entityId, {
          syncStatus: 'syncing',
          syncError: undefined,
        });
      });
      emitOfflineSyncChange();

      try {
        if (item.entity === 'transaction' && item.operation === 'create') {
          const payload = item.payload as CreateTransactionInput;
          const serverTx = await transactionRepository.create(payload);

          await db.transaction('rw', db.outbox, db.transactions, async () => {
            await db.outbox.delete(item.id!);
            if (serverTx.id !== item.entityId) {
              await db.transactions.delete(item.entityId);
            }
            await db.transactions.put({
              ...serverTx,
              userId,
              syncStatus: 'synced',
            });
          });
          synced++;
          emitOfflineSyncChange();
        }
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Sync failed';
        if (isNetworkError(err)) {
          await db.transaction('rw', db.outbox, db.transactions, async () => {
            await db.outbox.update(item.id!, { status: 'pending' });
            await db.transactions.update(item.entityId, {
              syncStatus: 'pending',
            });
          });
          emitOfflineSyncChange();
          break;
        }

        await db.transaction('rw', db.outbox, db.transactions, async () => {
          await db.outbox.update(item.id!, {
            status: 'failed',
            error: message,
            retryCount: item.retryCount + 1,
          });
          await db.transactions.update(item.entityId, {
            syncStatus: 'failed',
            syncError: message,
          });
        });
        failed++;
        emitOfflineSyncChange();
      }
    }

    if (synced > 0 && queryClient) {
      await queryClient.invalidateQueries({ queryKey: ['transactions'] });
      await queryClient.invalidateQueries({ queryKey: ['budgets'] });
    }

    return { synced, failed };
  })().finally(() => {
    syncPromise = null;
  });

  return syncPromise;
}

export async function getSyncCounts(): Promise<SyncCounts> {
  if (typeof window === 'undefined')
    return { pending: 0, syncing: 0, failed: 0 };
  const userId = await getActiveUserId();
  if (!userId) return { pending: 0, syncing: 0, failed: 0 };

  const db = getDb();
  const [pending, syncing, failed] = await Promise.all([
    db.outbox.where('[userId+status]').equals([userId, 'pending']).count(),
    db.outbox.where('[userId+status]').equals([userId, 'syncing']).count(),
    db.outbox.where('[userId+status]').equals([userId, 'failed']).count(),
  ]);
  return { pending, syncing, failed };
}

export async function getUnsyncedTransactions(): Promise<LocalTransaction[]> {
  if (typeof window === 'undefined') return [];
  const userId = await getActiveUserId();
  if (!userId) return [];

  const db = getDb();
  return db.transactions
    .where('[userId+syncStatus]')
    .anyOf([
      [userId, 'pending'],
      [userId, 'syncing'],
      [userId, 'failed'],
    ])
    .reverse()
    .sortBy('createdAt');
}

export async function cacheCategoriesLocally(categories: Category[]) {
  if (typeof window === 'undefined') return;
  const userId = await getActiveUserId();
  if (!userId) return;

  const db = getDb();
  await db.categories.bulkPut(categories.map((c) => ({ ...c, userId })));
}

export async function getCachedCategoriesLocally(
  kind?: 'expense' | 'income',
): Promise<Category[]> {
  if (typeof window === 'undefined') return [];
  const userId = await getActiveUserId();
  if (!userId) return [];

  const db = getDb();
  if (kind) {
    return db.categories
      .where('[userId+kind]')
      .equals([userId, kind])
      .sortBy('sortOrder');
  }
  return db.categories.where('userId').equals(userId).sortBy('sortOrder');
}

export async function cachePaymentMethodsLocally(methods: PaymentMethod[]) {
  if (typeof window === 'undefined') return;
  const userId = await getActiveUserId();
  if (!userId) return;

  const db = getDb();
  await db.paymentMethods.bulkPut(methods.map((m) => ({ ...m, userId })));
}

export async function getCachedPaymentMethodsLocally(): Promise<
  PaymentMethod[]
> {
  if (typeof window === 'undefined') return [];
  const userId = await getActiveUserId();
  if (!userId) return [];

  const db = getDb();
  return db.paymentMethods.where('userId').equals(userId).sortBy('sortOrder');
}
