import { healthRepository } from "@/repositories/health-repository";
import type { HealthStatus } from "@/types/health";

/** Services hold business logic and unwrap API envelopes. */
export const healthService = {
  async getStatus(): Promise<HealthStatus> {
    const result = await healthRepository.fetch();
    if (!result.ok) throw new Error(result.error.message);
    return result.data;
  },
};
