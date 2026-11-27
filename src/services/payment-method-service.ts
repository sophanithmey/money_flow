import "server-only";
import { createSupabaseServerClient } from "@/lib/supabase/server-client";
import { createPaymentMethodRepository } from "@/repositories/payment-method-repository";
import type { PaymentMethod } from "@/types/transaction";
import type { CreatePaymentMethodInput, UpdatePaymentMethodInput } from "@/lib/schemas";

async function getRepo() {
  const supabase = await createSupabaseServerClient();
  return { repo: createPaymentMethodRepository(supabase), supabase };
}

async function requireUser(supabase: Awaited<ReturnType<typeof createSupabaseServerClient>>) {
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();
  if (error || !user) throw new Error("UNAUTHORIZED");
  return user;
}

export const paymentMethodService = {
  async list(): Promise<PaymentMethod[]> {
    const { repo, supabase } = await getRepo();
    const user = await requireUser(supabase);
    return repo.findAll(user.id);
  },

  async getById(id: string): Promise<PaymentMethod> {
    const { repo, supabase } = await getRepo();
    const user = await requireUser(supabase);
    const pm = await repo.findById(id, user.id);
    if (!pm) throw new Error("NOT_FOUND");
    return pm;
  },

  async create(input: CreatePaymentMethodInput): Promise<PaymentMethod> {
    const { repo, supabase } = await getRepo();
    const user = await requireUser(supabase);
    return repo.create(user.id, input);
  },

  async update(id: string, input: UpdatePaymentMethodInput): Promise<PaymentMethod> {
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
