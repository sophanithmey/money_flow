import type { ApiResponse } from "@/types/api";
import type { HealthStatus } from "@/types/health";

/** Repositories talk to the network/storage. No UI or business rules here. */
export const healthRepository = {
  async fetch(): Promise<ApiResponse<HealthStatus>> {
    const res = await fetch("/api/health", { cache: "no-store" });
    return res.json();
  },
};
