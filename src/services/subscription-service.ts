import "server-only";
import { createSupabaseServerClient } from "@/lib/supabase/server-client";
import { createSubscriptionRepository } from "@/repositories/subscription-repository";
import { calculateSubscriptionCostSummaries } from "@/lib/subscriptions/subscription-utils";
import type {
  ConfirmSubscriptionPaymentInput,
  CreateSubscriptionInput,
  UpdateSubscriptionInput,
} from "@/lib/schemas/subscription";

async function getRepo() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();
  if (error || !user) throw new Error("UNAUTHORIZED");
  return { repo: createSubscriptionRepository(supabase), user };
}

export const subscriptionService = {
  async list() {
    const { repo, user } = await getRepo();
    const [items, wallets] = await Promise.all([
      repo.findAll(user.id),
      repo.findWallets(user.id),
    ]);
    const costSummary = calculateSubscriptionCostSummaries(items);
    return { items, wallets, costSummary };
  },

  async create(input: CreateSubscriptionInput) {
    const { repo, user } = await getRepo();
    return repo.create(user.id, input);
  },

  async update(id: string, input: UpdateSubscriptionInput) {
    const { repo, user } = await getRepo();
    const existing = await repo.findById(id, user.id);
    if (!existing) throw new Error("NOT_FOUND");
    return repo.update(id, user.id, input);
  },

  async remove(id: string) {
    const { repo, user } = await getRepo();
    const existing = await repo.findById(id, user.id);
    if (!existing) throw new Error("NOT_FOUND");
    await repo.remove(id, user.id);
  },

  async confirmPayment(id: string, input: ConfirmSubscriptionPaymentInput) {
    const { repo, user } = await getRepo();
    return repo.confirmPayment(id, user.id, input);
  },
};
