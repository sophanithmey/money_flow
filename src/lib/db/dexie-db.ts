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
  syncStatus: SyncStatus;
  syncError?: string;
}

class MoneyFlowDb extends Dexie {
  outbox!: EntityTable<OutboxItem, "id">;
  transactions!: EntityTable<LocalTransaction, "id">;
  categories!: EntityTable<Category, "id">;
  paymentMethods!: EntityTable<PaymentMethod, "id">;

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

/** Clears synced local caches on sign-out while preserving any unsynchronized data. */
export async function clearSyncedLocalData() {
  if (typeof window === "undefined") return;
  const db = getDb();
  await Promise.all([
    db.categories.clear(),
    db.paymentMethods.clear(),
    db.transactions.where("syncStatus").equals("synced").delete(),
  ]);
}
