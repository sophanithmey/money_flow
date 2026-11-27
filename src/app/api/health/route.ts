import { ok, handleError } from "@/lib/api-response";
import { APP_NAME } from "@/config/app";
import type { HealthStatus } from "@/types/health";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const body: HealthStatus = {
      status: "ok",
      service: APP_NAME,
      timestamp: new Date().toISOString(),
    };
    return ok(body);
  } catch (error) {
    return handleError(error);
  }
}
