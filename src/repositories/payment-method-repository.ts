import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { PaymentMethodRow } from "@/types/database";
import type { PaymentMethod } from "@/types/transaction";
import type { CreatePaymentMethodInput, UpdatePaymentMethodInput } from "@/lib/schemas";

function toPaymentMethod(row: PaymentMethodRow): PaymentMethod {
  return {
    id: row.id,
    name: row.name,
    icon: row.icon,
    color: row.color,
    isDefault: row.is_default,
    sortOrder: row.sort_order,
  };
}

export function createPaymentMethodRepository(supabase: SupabaseClient) {
  return {
    async findAll(userId: string): Promise<PaymentMethod[]> {
      const { data, error } = await supabase
        .from("payment_methods")
        .select("*")
        .eq("user_id", userId)
        .order("sort_order", { ascending: true });
      if (error) throw error;
      return (data as PaymentMethodRow[]).map(toPaymentMethod);
    },

    async findById(id: string, userId: string): Promise<PaymentMethod | null> {
      const { data, error } = await supabase
        .from("payment_methods")
        .select("*")
        .eq("id", id)
        .eq("user_id", userId)
        .single();
      if (error) {
        if (error.code === "PGRST116") return null;
        throw error;
      }
      return toPaymentMethod(data as PaymentMethodRow);
    },

    async create(userId: string, input: CreatePaymentMethodInput): Promise<PaymentMethod> {
      const { data, error } = await supabase
        .from("payment_methods")
        .insert({
          user_id: userId,
          name: input.name,
          icon: input.icon,
          color: input.color,
          sort_order: input.sortOrder,
        })
        .select("*")
        .single();
      if (error) throw error;
      return toPaymentMethod(data as PaymentMethodRow);
    },

    async update(
      id: string,
      userId: string,
      input: UpdatePaymentMethodInput,
    ): Promise<PaymentMethod> {
      const patch: Record<string, unknown> = {};
      if (input.name !== undefined) patch.name = input.name;
      if (input.icon !== undefined) patch.icon = input.icon;
      if (input.color !== undefined) patch.color = input.color;
      if (input.sortOrder !== undefined) patch.sort_order = input.sortOrder;

      const { data, error } = await supabase
        .from("payment_methods")
        .update(patch)
        .eq("id", id)
        .eq("user_id", userId)
        .select("*")
        .single();
      if (error) throw error;
      return toPaymentMethod(data as PaymentMethodRow);
    },

    async delete(id: string, userId: string): Promise<void> {
      const { error } = await supabase
        .from("payment_methods")
        .delete()
        .eq("id", id)
        .eq("user_id", userId);
      if (error) throw error;
    },
  };
}

export type PaymentMethodRepository = ReturnType<typeof createPaymentMethodRepository>;
