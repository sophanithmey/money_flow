import "server-only";
import { createSupabaseServerClient } from "@/lib/supabase/server-client";
import { createTransactionRepository } from "@/repositories/transaction-repository";
import type {
  Transaction,
  DailySummary,
  MonthlySummary,
  TransactionFilters,
} from "@/types/transaction";
import type { CreateTransactionInput, UpdateTransactionInput } from "@/lib/schemas";
import type { PaginatedTransactions } from "@/repositories/transaction-repository";

async function getRepo() {
  const supabase = await createSupabaseServerClient();
  return { repo: createTransactionRepository(supabase), supabase };
}

async function requireUser(supabase: Awaited<ReturnType<typeof createSupabaseServerClient>>) {
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();
  if (error || !user) throw new Error("UNAUTHORIZED");
  return user;
}

export const transactionService = {
  async list(filters: TransactionFilters): Promise<PaginatedTransactions> {
    const { repo, supabase } = await getRepo();
    const user = await requireUser(supabase);
    return repo.findMany(user.id, filters);
  },

  async getById(id: string): Promise<Transaction> {
    const { repo, supabase } = await getRepo();
    const user = await requireUser(supabase);
    const tx = await repo.findById(id, user.id);
    if (!tx) throw new Error("NOT_FOUND");
    return tx;
  },

  async create(input: CreateTransactionInput): Promise<Transaction> {
    const { repo, supabase } = await getRepo();
    const user = await requireUser(supabase);
    return repo.create(user.id, input);
  },

  async update(id: string, input: UpdateTransactionInput): Promise<Transaction> {
    const { repo, supabase } = await getRepo();
    const user = await requireUser(supabase);
    const existing = await repo.findById(id, user.id);
    if (!existing) throw new Error("NOT_FOUND");
    return repo.update(id, user.id, input);
  },

  async delete(id: string): Promise<void> {
    const { repo, supabase } = await getRepo();
    const user = await requireUser(supabase);
    const existing = await repo.findById(id, user.id);
    if (!existing) throw new Error("NOT_FOUND");
    await repo.delete(id, user.id);
  },

  async getDailySummaries(
    dateFrom: string,
    dateTo: string,
  ): Promise<DailySummary[]> {
    const { repo, supabase } = await getRepo();
    const user = await requireUser(supabase);
    return repo.getDailySummaries(user.id, dateFrom, dateTo);
  },

  async getMonthlySummaries(year?: number): Promise<MonthlySummary[]> {
    const { repo, supabase } = await getRepo();
    const user = await requireUser(supabase);
    return repo.getMonthlySummaries(user.id, year);
  },

  async getTodaySummary(today: string): Promise<DailySummary[]> {
    const { repo, supabase } = await getRepo();
    const user = await requireUser(supabase);
    return repo.getTodaySummary(user.id, today);
  },
};
