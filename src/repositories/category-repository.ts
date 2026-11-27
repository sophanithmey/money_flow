import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { CategoryRow } from "@/types/database";
import type { Category } from "@/types/transaction";
import type { CreateCategoryInput, UpdateCategoryInput } from "@/lib/schemas";

function toCategory(row: CategoryRow): Category {
  return {
    id: row.id,
    name: row.name,
    kind: row.kind,
    icon: row.icon,
    color: row.color,
    isDefault: row.is_default,
    sortOrder: row.sort_order,
  };
}

export function createCategoryRepository(supabase: SupabaseClient) {
  return {
    async findAll(userId: string, kind?: "expense" | "income"): Promise<Category[]> {
      let query = supabase
        .from("categories")
        .select("*")
        .eq("user_id", userId)
        .order("sort_order", { ascending: true });
      if (kind) query = query.eq("kind", kind);
      const { data, error } = await query;
      if (error) throw error;
      return (data as CategoryRow[]).map(toCategory);
    },

    async findById(id: string, userId: string): Promise<Category | null> {
      const { data, error } = await supabase
        .from("categories")
        .select("*")
        .eq("id", id)
        .eq("user_id", userId)
        .single();
      if (error) {
        if (error.code === "PGRST116") return null;
        throw error;
      }
      return toCategory(data as CategoryRow);
    },

    async create(userId: string, input: CreateCategoryInput): Promise<Category> {
      const { data, error } = await supabase
        .from("categories")
        .insert({
          user_id: userId,
          name: input.name,
          kind: input.kind,
          icon: input.icon,
          color: input.color,
          sort_order: input.sortOrder,
        })
        .select("*")
        .single();
      if (error) throw error;
      return toCategory(data as CategoryRow);
    },

    async update(id: string, userId: string, input: UpdateCategoryInput): Promise<Category> {
      const patch: Record<string, unknown> = {};
      if (input.name !== undefined) patch.name = input.name;
      if (input.kind !== undefined) patch.kind = input.kind;
      if (input.icon !== undefined) patch.icon = input.icon;
      if (input.color !== undefined) patch.color = input.color;
      if (input.sortOrder !== undefined) patch.sort_order = input.sortOrder;

      const { data, error } = await supabase
        .from("categories")
        .update(patch)
        .eq("id", id)
        .eq("user_id", userId)
        .select("*")
        .single();
      if (error) throw error;
      return toCategory(data as CategoryRow);
    },

    async delete(id: string, userId: string): Promise<void> {
      const { error } = await supabase
        .from("categories")
        .delete()
        .eq("id", id)
        .eq("user_id", userId);
      if (error) throw error;
    },
  };
}

export type CategoryRepository = ReturnType<typeof createCategoryRepository>;
