import "server-only";
import { createSupabaseServerClient } from "@/lib/supabase/server-client";
import { createCategoryRepository } from "@/repositories/category-repository";
import type { Category } from "@/types/transaction";
import type { CreateCategoryInput, UpdateCategoryInput } from "@/lib/schemas";

async function getRepo() {
  const supabase = await createSupabaseServerClient();
  return { repo: createCategoryRepository(supabase), supabase };
}

async function requireUser(supabase: Awaited<ReturnType<typeof createSupabaseServerClient>>) {
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();
  if (error || !user) throw new Error("UNAUTHORIZED");
  return user;
}

export const categoryService = {
  async list(kind?: "expense" | "income"): Promise<Category[]> {
    const { repo, supabase } = await getRepo();
    const user = await requireUser(supabase);
    return repo.findAll(user.id, kind);
  },

  async getById(id: string): Promise<Category> {
    const { repo, supabase } = await getRepo();
    const user = await requireUser(supabase);
    const cat = await repo.findById(id, user.id);
    if (!cat) throw new Error("NOT_FOUND");
    return cat;
  },

  async create(input: CreateCategoryInput): Promise<Category> {
    const { repo, supabase } = await getRepo();
    const user = await requireUser(supabase);
    return repo.create(user.id, input);
  },

  async update(id: string, input: UpdateCategoryInput): Promise<Category> {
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
};
