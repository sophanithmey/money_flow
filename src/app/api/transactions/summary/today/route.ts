import { ok, fail, handleError } from "@/lib/api-response";
import { transactionService } from "@/services/transaction-service";
import { todayISO } from "@/lib/date";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const today = todayISO();
    const summaries = await transactionService.getTodaySummary(today);
    return ok(summaries);
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return fail("unauthorized", "Authentication required", 401);
    }
    return handleError(error);
  }
}
