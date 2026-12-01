import "server-only";
import { createSupabaseServerClient } from "@/lib/supabase/server-client";
import { calculateBudgetOverview } from "@/lib/budgets/budget-calculator";
import type { CreateBudgetInput, UpdateBudgetInput } from "@/lib/schemas/budget";
import type { CurrencyCode } from "@/types/transaction";
import { createBudgetRepository } from "@/repositories/budget-repository";

async function getRepo() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();
  if (error || !user) throw new Error("UNAUTHORIZED");
  return { repo: createBudgetRepository(supabase), user };
}

async function assertCategoryExists(
  repo: ReturnType<typeof createBudgetRepository>,
  userId: string,
  categoryId: string | null,
) {
  if (!categoryId) return null;
  const categories = await repo.getCategories(userId);
  const category = categories.find((item) => item.id === categoryId);
  if (!category) throw new Error("CATEGORY_NOT_FOUND");
  return category;
}

export const budgetService = {
  async getOverview(month: string, currency: CurrencyCode) {
    const { repo, user } = await getRepo();
    const periodStart = `${month}-01`;
    const [budgets, categories] = await Promise.all([
      repo.list(user.id, month, currency),
      repo.getCategories(user.id),
    ]);
    const monthEnd = new Date(
      Date.UTC(Number(month.slice(0, 4)), Number(month.slice(5, 7)), 0),
    )
      .toISOString()
      .slice(0, 10);
    const expenses = await repo.getExpenses(
      user.id,
      currency,
      periodStart,
      monthEnd,
    );
    return calculateBudgetOverview({
      month,
      currency,
      budgets,
      expenses,
      categories,
    });
  },

  async getById(id: string) {
    const { repo, user } = await getRepo();
    const budget = await repo.getById(user.id, id);
    if (!budget) throw new Error("NOT_FOUND");
    return budget;
  },

  async create(input: CreateBudgetInput) {
    const { repo, user } = await getRepo();
    const category = await assertCategoryExists(
      repo,
      user.id,
      input.categoryId,
    );
    return repo.create(user.id, {
      ...input,
      name: input.name ?? category?.name ?? "Monthly budget",
    });
  },

  async update(id: string, input: UpdateBudgetInput) {
    const { repo, user } = await getRepo();
    const current = await repo.getById(user.id, id);
    if (!current) throw new Error("NOT_FOUND");
    if (input.categoryId !== undefined) {
      await assertCategoryExists(repo, user.id, input.categoryId);
    }
    return repo.update(user.id, id, input, current);
  },

  async remove(id: string) {
    const { repo, user } = await getRepo();
    const current = await repo.getById(user.id, id);
    if (!current) throw new Error("NOT_FOUND");
    await repo.remove(user.id, id);
  },
};
