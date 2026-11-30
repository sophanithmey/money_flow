import Dexie, { type EntityTable } from "dexie";
import type {
  Category,
  PaymentMethod,
  SyncStatus,
  Transaction,
} from "@/types/transaction";

/** Queued writes made while offline, replayed when the connection returns. */
export interface OutboxItem {
  id?: number;
  userId: string;
  clientMutationId: string;
  entity: "transaction";
  entityId: string;
  operation: "create" | "update" | "delete";
  payload: unknown;
  status: "pending" | "syncing" | "failed";
  error?: string;
  retryCount: number;
  createdAt: number;
}

export interface LocalTransaction extends Transaction {
  userId: string;
  syncStatus: SyncStatus;
  syncError?: string;
}

export interface LocalCategory extends Category {
  userId: string;
}

export interface LocalPaymentMethod extends PaymentMethod {
  userId: string;
}

class MoneyFlowDb extends Dexie {
  outbox!: EntityTable<OutboxItem, "id">;
  transactions!: EntityTable<LocalTransaction, "id">;
  categories!: EntityTable<LocalCategory, "id">;
  paymentMethods!: EntityTable<LocalPaymentMethod, "id">;

  constructor() {
    super("moneyflow");
    this.version(1).stores({
      outbox: "++id, entity, createdAt",
    });
    this.version(2).stores({
      outbox: "++id, clientMutationId, entity, entityId, status, createdAt",
      transactions: "id, clientId, date, kind, syncStatus, createdAt",
      categories: "id, kind, sortOrder",
      paymentMethods: "id, sortOrder",
    });
    this.version(3)
      .stores({
        outbox:
          "++id, userId, clientMutationId, entity, entityId, status, createdAt, [userId+status]",
        transactions:
          "id, userId, clientId, date, kind, syncStatus, createdAt, [userId+syncStatus]",
        categories: "id, userId, kind, sortOrder, [userId+kind]",
        paymentMethods: "id, userId, sortOrder",
      })
      .upgrade(async (tx) => {
        // Remove unowned legacy rows so they can never leak across accounts.
        await Promise.all([
          tx.table("outbox").filter((row) => !row.userId).delete(),
          tx.table("transactions").filter((row) => !row.userId).delete(),
          tx.table("categories").clear(),
          tx.table("paymentMethods").clear(),
        ]);
      });
  }
}

let instance: MoneyFlowDb | null = null;

/** Lazy so Dexie never touches IndexedDB during server rendering. */
export function getDb() {
  if (typeof window === "undefined") {
    throw new Error("Dexie is browser-only.");
  }
  instance ??= new MoneyFlowDb();
  return instance;
}

/** Clears synced local caches on sign-out while preserving user-scoped unsynchronized data. */
export async function clearSyncedLocalData(userId?: string | null) {
  if (typeof window === "undefined") return;
  const db = getDb();
  if (userId) {
    await Promise.all([
      db.categories.where("userId").equals(userId).delete(),
      db.paymentMethods.where("userId").equals(userId).delete(),
      db.transactions.where("[userId+syncStatus]").equals([userId, "synced"]).delete(),
    ]);
    return;
  }

  await Promise.all([
    db.categories.clear(),
    db.paymentMethods.clear(),
    db.transactions.where("syncStatus").equals("synced").delete(),
  ]);
}
